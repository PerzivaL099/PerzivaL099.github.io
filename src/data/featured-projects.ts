export interface FeaturedProjectMeta {
  repoName: string;
  tagline: string;
  architectureHighlight: string;
  focus: string;
  stack: string[];
  writingSlug?: string;
}

export const FEATURED_PROJECTS: FeaturedProjectMeta[] = [
  {
    repoName: 'Nexus-Learner',
    tagline: 'Privacy-first edge-AI academic counselor powered by Gemma 4 and Neo4j GraphRAG.',
    architectureHighlight:
      'Clean Architecture isolating multimodal syllabus parsing, graph retrieval, and local multi-agent orchestration.',
    focus: 'AI Systems & GraphRAG',
    stack: ['Python', 'Gemma 4', 'Neo4j', 'FastAPI', 'PyTorch'],
  },
  {
    repoName: 'NeuralMap',
    tagline: 'Self-hosted knowledge graph with semantic zoom and AI-driven connection discovery.',
    architectureHighlight:
      'Hybrid desktop/backend stack pairing a FastAPI + Neo4j/PostgreSQL graph store with a React + Tauri UI.',
    focus: 'Full-Stack & Knowledge Graphs',
    stack: ['Python', 'FastAPI', 'Neo4j', 'React', 'Tauri'],
  },
  {
    repoName: 'UltraTrack',
    tagline: 'Real-time telemetry, analysis, and race management platform for ultramarathon runners.',
    architectureHighlight:
      'Modular Java architecture built around real-time runner state tracking, checkpoint events, and pacing analytics.',
    focus: 'Backend & Systems Architecture',
    stack: ['Java', 'Architecture Design'],
  },
  {
    repoName: 'DSA-Visualizer',
    tagline: 'Interactive visualizer for stepping through core data structures and algorithms.',
    architectureHighlight:
      'Typed state-transition pipeline rendering deterministic algorithm traces for visual intuition.',
    focus: 'Developer & Learning Tools',
    stack: ['TypeScript', 'Algorithms', 'Visualization'],
  },
  {
    repoName: 'chess_engine',
    tagline: 'Custom C++ chess engine exploring efficient board state and search.',
    architectureHighlight:
      'Low-level C++ focus on memory layout, legal move generation, and adversarial search.',
    focus: 'Systems & Algorithms',
    stack: ['C++', 'Search', 'Performance'],
  },
  {
    repoName: 'Route-Master',
    tagline: 'Route optimization and graph pathfinding engine implemented in C++.',
    architectureHighlight:
      'Graph modeling and shortest-path solver designed for predictable latency and clear abstractions.',
    focus: 'Algorithms & Systems',
    stack: ['C++', 'Graphs', 'Pathfinding'],
  },
];

export const FEATURED_PROJECT_MAP = new Map<string, FeaturedProjectMeta>(
  FEATURED_PROJECTS.map((item) => [item.repoName, item]),
);

export const REPO_WRITING_LINKS: Record<string, string> = {
  'PerzivaL099.github.io': 'building-a-public-engineering-notebook',
};

export const EXCLUDED_REPOS = new Set<string>([
  'skills-introduction-to-github',
]);
