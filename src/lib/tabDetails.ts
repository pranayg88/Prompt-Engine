// src/lib/appFieldDetails.ts
// Central configuration for all tabs, headers, and entry field descriptions.
// Each entry includes a short, plain-language default behaviour explanation.

export interface FieldDetail {
  id: string;
  label: string;
  description: string;
}

// ---------- Tabs ----------
export const tabs: FieldDetail[] = [
  {
    id: "priming",
    label: "Priming",
    description:
      "Used when starting a new chat — primes the model with structure, context, and reasoning logic. Default: all entry fields start blank so you can build a fresh prompt."
  },
  {
    id: "primed",
    label: "Primed",
    description:
      "Used in an active chat — refines, expands, or analyzes responses with advanced tools. Default: inherits the active chat context; other fields are optional."
  },
  {
    id: "extras",
    label: "Extras",
    description:
      "Reserved for future utilities such as exports, presets, or integration tools. Default: currently inactive placeholder."
  }
];

// ---------- Priming Tab ----------
export const primingFields: FieldDetail[] = [
  {
    id: "task",
    label: "Task",
    description:
      "Main instruction for the AI — what to do. Default: empty field; must be filled before prompt generation."
  },
  {
    id: "context",
    label: "Context",
    description:
      "Background information or situation for the task. Default: blank; model uses general context if left empty."
  },
  {
    id: "goal",
    label: "Goal",
    description:
      "Desired outcome or end result. Default: blank; model infers intent from Task."
  },
  {
    id: "audience",
    label: "Audience",
    description:
      "Who the output is meant for — affects tone and complexity. Default: general audience."
  },
  {
    id: "style",
    label: "Style",
    description:
      "Writing or structural style (Formal, Narrative, Analytical, etc.). Default: Narrative style if not chosen."
  },
  {
    id: "tone",
    label: "Tone",
    description:
      "Emotional or interpersonal feel (Friendly, Serious, Empathetic, etc.). Default: Neutral tone."
  },
  {
    id: "length",
    label: "Length",
    description:
      "Expected output size (e.g., 150 words, 3 bullets). Default: medium length paragraph."
  },
  {
    id: "variants",
    label: "Variants",
    description:
      "How many different versions of the output to generate. Default: 1 variation."
  },
  {
    id: "temperature",
    label: "Temperature",
    description:
      "Creativity level slider — 0.1 = precise, 0.9 = imaginative. Default: 0.5 (balanced)."
  },
  {
    id: "role",
    label: "Role",
    description:
      "Perspective or persona the AI should use (e.g., Analyst, Teacher). Default: generic assistant role."
  },
  {
    id: "domain",
    label: "Domain",
    description:
      "Subject area or expertise focus (Finance, Medicine, Design, etc.). Default: open/general domain."
  },
  {
    id: "directional_focus",
    label: "Directional Focus",
    description:
      "Aspect to emphasize (Efficiency, Creativity, Accuracy, etc.). Default: balanced emphasis."
  },
  {
    id: "reasoning_mode",
    label: "Reasoning Mode",
    description:
      "How the AI reasons — Chain of Thought, Zero-Shot, or Few-Shot. Default: Chain of Thought."
  },
  {
    id: "methods",
    label: "Methods",
    description:
      "Add reasoning techniques for Chain of Thought (Stepwise, Hypothesis Testing). Default: none; AI generates its own steps."
  },
  {
    id: "examples",
    label: "Examples",
    description:
      "Sample inputs/outputs used for Few-Shot reasoning. Default: optional unless Few-Shot selected."
  },
  {
    id: "audit",
    label: "Audit",
    description:
      "Enables AI self-review (Auto-Critique and Auto-Refine). Default: both off."
  },
  {
    id: "reverse_prompt_target",
    label: "Reverse Prompt Target",
    description:
      "Describe desired final structure for reverse-engineering prompts. Default: none; AI builds standard output format."
  }
];

// ---------- Reasoning Options ----------
export const reasoningOptions: FieldDetail[] = [
  {
    id: "chain_of_thought",
    label: "Chain of Thought",
    description:
      "Step-based reasoning — AI breaks tasks into clear logical steps. Default: active reasoning mode."
  },
  {
    id: "zero_shot",
    label: "Zero-Shot",
    description:
      "Give only the main task — AI infers steps itself. Default: off until manually selected."
  },
  {
    id: "few_shot",
    label: "Few-Shot",
    description:
      "AI learns from provided examples — requires the Examples field. Default: off until selected."
  }
];

// ---------- Audit Options ----------
export const auditOptions: FieldDetail[] = [
  {
    id: "auto_critique",
    label: "Auto-Critique",
    description:
      "Ask AI to evaluate its own output for clarity, completeness, and logic. Default: disabled."
  },
  {
    id: "auto_refine",
    label: "Auto-Refine",
    description:
      "AI critiques and rewrites its own response to improve it. Default: disabled."
  }
];

// ---------- Primed Tab: Variations ----------
export const variationFields: FieldDetail[] = [
  {
    id: "variation_task",
    label: "Variation Task",
    description:
      "Describe what you want each variation to achieve. Default: blank (inherits context)."
  },
  {
    id: "simple_mode",
    label: "Simple Mode",
    description:
      "Generates multiple basic variations by count and temperature. Default: 1 variation, temp 0.5."
  },
  {
    id: "detailed_mode",
    label: "Detailed Mode",
    description:
      "Customize each variation’s tone, length, and creativity. Default: tone neutral, temp 0.5."
  },
  {
    id: "added_variations",
    label: "Added Variations List",
    description:
      "Shows all created variations with edit/delete options. Default: empty list."
  }
];

// ---------- Primed Tab: Simulation ----------
export const simulationFields: FieldDetail[] = [
  {
    id: "system",
    label: "System",
    description:
      "Name or description of the system to simulate. Default: blank (uses current context)."
  },
  {
    id: "modules",
    label: "Modules",
    description:
      "Add multiple components or steps to simulate — e.g., Parser, Evaluator. Default: none added."
  }
];

// ---------- Primed Tab: Analysis ----------
export const analysisFields: FieldDetail[] = [
  {
    id: "analysis_mode",
    label: "Analysis Type",
    description:
      "Select Knowledge Generation or Knowledge Integration. Default: none selected."
  },
  {
    id: "context",
    label: "Knowledge Generation – Context",
    description:
      "Background or topic for generation. Default: uses ongoing chat context."
  },
  {
    id: "what_to_generate",
    label: "Knowledge Generation – What to Generate",
    description:
      "Type of knowledge or insights to output. Default: undefined until specified."
  },
  {
    id: "patterns",
    label: "Knowledge Generation – Patterns",
    description:
      "Add patterns or analytical methods to apply. Default: none."
  },
  {
    id: "files",
    label: "Knowledge Integration – Add File Names",
    description:
      "List attached file names with extensions for integration. Default: none."
  },
  {
    id: "integration_modules",
    label: "Knowledge Integration – Modules",
    description:
      "Add specific modules/topics for insight extraction. Default: none."
  },
  {
    id: "insights",
    label: "Knowledge Integration – Number of Insights",
    description:
      "How many insights to produce from data integration. Default: 1."
  }
];

// ---------- Extras ----------
export const extrasFields: FieldDetail[] = [
  {
    id: "extras_placeholder",
    label: "Extras",
    description:
      "Reserved for upcoming utilities such as templates, presets, and export tools. Default: inactive placeholder."
  }
];
