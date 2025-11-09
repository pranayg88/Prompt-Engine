// src/lib/pgf25z.types.ts
export interface PGF25ZInput {
  task: string;
  context?: string | null;
  goal?: string | null;
  audience?: string | null;
  format?: string | null;          // “Style” in UI
  tone?: string | null;
  length?: string | null;
  role?: string | null;
  domain?: string | null;
  action: string;          // What to do  → e.g. “Write”, “Summarize”, “Explain”
  content_type: string;    // What kind of content → e.g. “report”, “article”, “analysis”
  topic: string;           // Subject or focus → e.g. “climate change”, “marketing strategy”
  style?: string | null;
  
  methods?: string[];              // optional: CoT methods (UI list)
  reasoning_mode?: 'chain-of-thought' | 'stepwise' | 'zero-shot' | 'few-shot' | 'simulation' | null;

  examples_few_shot?: { input: string; output: string; notes?: string | null }[];
  examples_text?: string;          // large free-text examples

  knowledge_inputs?: string[];
  directional_focus?: string | null;

  temperature?: number | null;     // slider 0.1–0.9
  variants?: number;

  reverse_prompt_target?: string | null;
  revision_constraints?: string | null;

  need_self_refine?: 'off' | 'on' | 'auto';
  audit_features?: string;         // “Auto-Critique, Auto-Refine”

  language?: string | null;
  notes?: string | null;
}

export interface PGF25ZOutput {
  prompt: string; // will remain empty until we implement
  audit: {
    lessons_included: number[];
    sections_included: string[];
  };
}
