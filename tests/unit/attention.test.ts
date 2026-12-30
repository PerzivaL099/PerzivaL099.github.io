import { describe, expect, it } from 'vitest';
import {
  ATTENTION_HEADS,
  ATTENTION_TOKENS,
  computeEntropy,
  dotProduct,
  scaledDotProductAttention,
  softmax,
} from '../../src/lib/attention';

describe('attention math utilities', () => {
  it('computes dot product accurately', () => {
    expect(dotProduct([1, 2, 3], [4, 5, 6])).toBe(32);
    expect(dotProduct([2, -1], [3, 6])).toBe(0);
  });

  it('computes numerically stable softmax summing to 1', () => {
    expect(softmax([])).toEqual([]);

    const weights = softmax([1000, 1001, 1002]);
    const sum = weights.reduce((acc, w) => acc + w, 0);
    expect(sum).toBeCloseTo(1, 10);
    expect(weights[2]).toBeGreaterThan(weights[1]);
    expect(weights[1]).toBeGreaterThan(weights[0]);
    expect(weights.every(Number.isFinite)).toBe(true);
  });

  it('computes Shannon entropy accurately for extreme distributions', () => {
    const uniform4 = [0.25, 0.25, 0.25, 0.25];
    expect(computeEntropy(uniform4)).toBeCloseTo(2, 10);

    const oneHot = [1, 0, 0, 0];
    expect(computeEntropy(oneHot)).toBeCloseTo(0, 10);
  });

  it('returns row-normalized scaled dot-product attention matrices', () => {
    const head = ATTENTION_HEADS[0];
    const matrix = scaledDotProductAttention(head.queries, head.keys, head.dk, 1);

    expect(matrix).toHaveLength(ATTENTION_TOKENS.length);
    for (const row of matrix) {
      expect(row).toHaveLength(ATTENTION_TOKENS.length);
      const rowSum = row.reduce((acc, w) => acc + w, 0);
      expect(rowSum).toBeCloseTo(1, 10);
    }
  });

  it('increases entropy when scale multiplier increases (softer distribution)', () => {
    const head = ATTENTION_HEADS[0];
    const tokenIdx = head.defaultTokenIndex;
    const sharp = scaledDotProductAttention(head.queries, head.keys, head.dk, 0.35)[tokenIdx];
    const normal = scaledDotProductAttention(head.queries, head.keys, head.dk, 1.0)[tokenIdx];
    const soft = scaledDotProductAttention(head.queries, head.keys, head.dk, 2.5)[tokenIdx];

    expect(computeEntropy(sharp)).toBeLessThan(computeEntropy(normal));
    expect(computeEntropy(normal)).toBeLessThan(computeEntropy(soft));
  });

  it('resolves "it" strongly to "animal" and "tired" in the coreference head', () => {
    const coref = ATTENTION_HEADS.find((h) => h.id === 'coreference');
    expect(coref).toBeDefined();
    if (!coref) return;

    const weights = scaledDotProductAttention(coref.queries, coref.keys, coref.dk, 1);
    const itRow = weights[ATTENTION_TOKENS.indexOf('it')];
    const animalIdx = ATTENTION_TOKENS.indexOf('animal');
    const tiredIdx = ATTENTION_TOKENS.indexOf('tired');
    const streetIdx = ATTENTION_TOKENS.indexOf('street');

    expect(itRow[animalIdx]).toBeGreaterThan(itRow[streetIdx]);
    expect(itRow[tiredIdx]).toBeGreaterThan(itRow[streetIdx]);
  });
});
