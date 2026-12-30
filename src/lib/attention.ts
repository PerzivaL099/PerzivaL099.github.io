export interface AttentionHead {
  id: 'coreference' | 'syntactic' | 'positional';
  label: string;
  description: string;
  defaultTokenIndex: number;
  /** Query vectors (n_tokens x d_k) */
  queries: number[][];
  /** Key vectors (n_tokens x d_k) */
  keys: number[][];
  /** Dimension used to derive the canonical sqrt(d_k) divisor. */
  dk: number;
}

export const ATTENTION_TOKENS = [
  'The',
  'animal',
  "didn't",
  'cross',
  'the',
  'street',
  'because',
  'it',
  'was',
  'too',
  'tired',
] as const;

export function dotProduct(a: number[], b: number[]): number {
  let sum = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i += 1) {
    sum += a[i] * b[i];
  }
  return sum;
}

/**
 * Numerically stable softmax: subtracts max(logits) before exponentiating
 * to avoid floating-point overflow for large unscaled dot products.
 */
export function softmax(logits: number[]): number[] {
  if (logits.length === 0) return [];
  const maxLogit = Math.max(...logits);
  const exps = logits.map((val) => Math.exp(val - maxLogit));
  const total = exps.reduce((acc, v) => acc + v, 0);
  if (total === 0 || !Number.isFinite(total)) {
    const uniform = 1 / logits.length;
    return logits.map(() => uniform);
  }
  return exps.map((v) => v / total);
}

/**
 * Computes row-wise scaled dot-product attention weights:
 *   softmax((Q K^T) / divisor)
 * where divisor = sqrt(d_k) * scaleMultiplier.
 * Higher scaleMultiplier softens the distribution (higher entropy);
 * lower scaleMultiplier sharpens it (simulating unscaled large dot products).
 */
export function scaledDotProductAttention(
  queries: number[][],
  keys: number[][],
  dk: number,
  scaleMultiplier = 1,
): number[][] {
  const safeMultiplier = Math.max(0.1, scaleMultiplier);
  const divisor = Math.sqrt(Math.max(1, dk)) * safeMultiplier;
  return queries.map((q) => {
    const logits = keys.map((k) => dotProduct(q, k) / divisor);
    return softmax(logits);
  });
}

/**
 * Shannon entropy in bits: H(p) = -sum_i p_i log2(p_i).
 */
export function computeEntropy(probs: number[]): number {
  let entropy = 0;
  for (const p of probs) {
    if (p > 1e-12) {
      entropy -= p * Math.log2(p);
    }
  }
  return entropy;
}

// 4-D illustrative Q/K projections shaped so real scaled dot-product math yields
// interpretable linguistic patterns without shipping neural network weights.
export const ATTENTION_HEADS: AttentionHead[] = [
  {
    id: 'coreference',
    label: 'Coreference',
    description:
      'Resolves pronouns to candidate antecedents and descriptive predicates. Select "it" to watch it attend strongly to "animal" and "tired".',
    defaultTokenIndex: 7,
    dk: 4,
    // dims: [entity/animal, pronoun-query, predicate/state, spatial/street]
    queries: [
      [1.2, 0.0, 0.1, 0.2], // The
      [2.6, 0.2, 1.4, 0.1], // animal
      [0.4, 0.0, 1.2, 0.8], // didn't
      [1.5, 0.0, 0.3, 2.2], // cross
      [0.2, 0.0, 0.1, 1.4], // the
      [0.1, 0.0, 0.2, 2.8], // street
      [0.6, 0.2, 1.5, 0.8], // because
      [4.2, 2.4, 2.5, -0.5], // it -> animal + tired
      [1.8, 0.4, 2.4, 0.0], // was
      [0.8, 0.0, 2.8, 0.0], // too
      [3.1, 0.6, 2.1, -0.3], // tired -> animal
    ],
    keys: [
      [0.6, 0.0, 0.1, 0.2], // The
      [3.4, 2.2, 0.8, -0.2], // animal
      [0.2, 0.0, 0.5, 0.4], // didn't
      [0.6, 0.0, 0.2, 1.2], // cross
      [0.1, 0.0, 0.1, 0.8], // the
      [0.1, -0.3, 0.2, 3.0], // street
      [0.3, 0.0, 0.8, 0.2], // because
      [0.8, 0.4, 0.4, 0.0], // it
      [0.4, 0.2, 1.1, 0.0], // was
      [0.3, 0.0, 1.8, 0.0], // too
      [1.8, 1.2, 2.6, -0.2], // tired
    ],
  },
  {
    id: 'syntactic',
    label: 'Syntactic',
    description:
      'Captures verb-object, negation, and determiner-noun relationships. Select "cross" to see it focus on "street" and "didn\'t".',
    defaultTokenIndex: 3,
    dk: 4,
    // dims: [action-verb, object-noun, negation, determiner-link]
    queries: [
      [0.2, 2.8, 0.0, 2.0], // The -> animal
      [1.4, 0.4, 0.2, 2.4], // animal
      [3.2, 0.4, 2.2, 0.0], // didn't -> cross
      [0.4, 4.0, 2.6, 0.2], // cross -> street + didn't
      [0.1, 3.6, 0.0, 1.2], // the -> street
      [2.6, 0.5, 0.2, 1.8], // street
      [2.2, 0.6, 1.4, 0.2], // because
      [0.6, 1.6, 0.2, 0.4], // it
      [0.6, 0.8, 0.4, 2.6], // was
      [0.3, 0.2, 0.2, 3.0], // too
      [0.8, 0.8, 0.4, 2.2], // tired
    ],
    keys: [
      [0.2, 0.1, 0.0, 2.2], // The
      [0.6, 2.8, 0.1, 1.2], // animal
      [0.6, 0.2, 3.2, 0.1], // didn't
      [3.4, 0.4, 1.0, 0.2], // cross
      [0.1, 0.2, 0.0, 1.6], // the
      [0.3, 3.8, 0.2, 0.4], // street
      [0.8, 0.2, 1.2, 0.2], // because
      [0.6, 1.2, 0.2, 0.4], // it
      [0.4, 0.3, 0.3, 1.8], // was
      [0.2, 0.1, 0.2, 2.4], // too
      [0.5, 0.6, 0.2, 2.8], // tired
    ],
  },
  {
    id: 'positional',
    label: 'Positional',
    description:
      'Attends smoothly to nearby tokens in sequence order, echoing how lower transformer layers gather local phrase context.',
    defaultTokenIndex: 5,
    dk: 4,
    // Encoded along a circular 2D/4D wave so neighboring tokens share high dot products.
    queries: ATTENTION_TOKENS.map((_, i) => {
      const a = (i / ATTENTION_TOKENS.length) * Math.PI * 2;
      const b = (i / ATTENTION_TOKENS.length) * Math.PI;
      return [Math.cos(a) * 2.2, Math.sin(a) * 2.2, Math.cos(b) * 1.4, Math.sin(b) * 1.4];
    }),
    keys: ATTENTION_TOKENS.map((_, i) => {
      const a = (i / ATTENTION_TOKENS.length) * Math.PI * 2;
      const b = (i / ATTENTION_TOKENS.length) * Math.PI;
      return [Math.cos(a) * 2.2, Math.sin(a) * 2.2, Math.cos(b) * 1.4, Math.sin(b) * 1.4];
    }),
  },
];
