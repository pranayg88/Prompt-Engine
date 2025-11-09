// PGF-25Z Prompt Assembly Core
// Deterministic, auditable prompt generator following the 25-Lesson specification

export interface PGF25ZInput {
  task: string;
  context?: string | null;
  goal?: string | null;
  audience?: string | null;
  format?: string | null;
  tone?: string | null;
  length?: string | null;
  role?: string | null;
  domain?: string | null;
  reasoning_mode?: 'chain-of-thought' | 'stepwise' | 'zero-shot' | 'few-shot' | 'simulation' | null;
  examples_few_shot?: { input: string; output: string; notes?: string | null }[];
  knowledge_inputs?: string[];
  directional_focus?: string | null;
  temperature?: 'low' | 'mid' | 'high' | null;
  variants?: number;
  reverse_prompt_target?: string | null;
  revision_constraints?: string | null;
  need_self_refine?: 'off' | 'on' | 'auto';
  language?: string | null;
  notes?: string | null;
    audit_features?: string;
  examples_text?: string;

}

export interface PGF25ZOutput {
  prompt: string;
  audit: {
    lessons_included: number[];
    sections_included: string[];
  };
}

export function assemblePrompt25Z(input: PGF25ZInput): PGF25ZOutput {
  const promptParts: string[] = [];
  const lessons: number[] = [];
  const sections: string[] = [];

  // === [1] CONTEXT (L2) ===
  if (input.context && input.context.trim() !== '') {
    promptParts.push(`Background: ${input.context}`);
    lessons.push(2);
    sections.push('context');
  }

  // === [2] INTENT + AUDIENCE (L1, L6) ===
  if (input.task && input.task.trim() !== '') {
    const role = input.role ? input.role : 'a capable assistant';
    const goal = input.goal ? ` Purpose: ${input.goal}.` : '';
    const audience = input.audience ? input.audience : 'a general audience';
    promptParts.push(
    );
    `You are ${role} working on: ${input.task}.${goal}\nWrite for ${audience}.`
    lessons.push(1, 6);
    sections.push('intent');
  }

  // === [3] OUTPUT CONTROL (L3–L5) ===
  const hasOutputControl = input.format || input.tone || input.length;
  if (hasOutputControl) {
    const format = input.format ? ` as a ${input.format}` : '';
    const tone = input.tone ? ` in a ${input.tone} tone` : '';
    const length = input.length ? ` limited to ${input.length}` : '';
    promptParts.push(`Produce the output${format}${tone}${length}.`);
    lessons.push(3, 4, 5);
    sections.push('output_control');
  }

  // === [4] REASONING MODE (L10–L13) ===
  let mode = input.reasoning_mode;
  if (!mode && input.task) {
    const t = input.task.toLowerCase();
    if (/(analyz|diagnos|plan|evaluat)/.test(t)) mode = 'stepwise';
    else if (/simulate/.test(t)) mode = 'simulation';
    else if (/(summari|synthesi)/.test(t)) mode = 'zero-shot';
    else mode = 'zero-shot';
  }

  if (mode) {
    let reasoningText = `Use ${mode} reasoning.`;
    switch (mode) {
      case 'stepwise':
        reasoningText += '\nList ordered steps then provide the final result.';
        lessons.push(10);
        break;
      case 'zero-shot':
        reasoningText += '\nBriefly state the steps you used, then give the result.';
        lessons.push(11);
        break;
      case 'few-shot':
        reasoningText += '\nMirror the patterns from the few-shot examples provided below.';
        lessons.push(12);
        break;
      case 'simulation':
        reasoningText += '\nExpose modules, run the simulated path, and report the outcome.';
        lessons.push(13);
        break;
    }
    promptParts.push(reasoningText);
    sections.push('reasoning');
  }

  // === [5] FEW-SHOT EXAMPLES (L12 / L15) ===
  if (input.examples_few_shot && input.examples_few_shot.length > 0) {
    const renderedExamples = input.examples_few_shot
      .map((ex, i) => {
        const notes = ex.notes ? ` | Notes: ${ex.notes}` : '';
        return `Example ${i + 1} → Input: ${ex.input} | Output: ${ex.output}${notes}`;
      })
      .join('\n');
    promptParts.push(`Example(s) to follow:\n${renderedExamples}`);
    lessons.push(12, 15);
    sections.push('few_shot');
  }

  // === [6] KNOWLEDGE INTEGRATION (L16–L17) ===
  if (input.knowledge_inputs && input.knowledge_inputs.length > 0) {
    const joined = input.knowledge_inputs.join(', ');
    promptParts.push(
      `Use these sources: ${joined}. Integrate them into one coherent analysis — reconcile conflicts and justify synthesized insights.`
    );
    lessons.push(16, 17);
    sections.push('knowledge');
  }

  // === [7] DIRECTIONAL FOCUS (L18) ===
  if (input.directional_focus && input.directional_focus.trim() !== '') {
    promptParts.push(
      `Focus explicitly on: ${input.directional_focus}. Compare relevant factors or periods and highlight the key drivers.`
    );
    lessons.push(18);
    sections.push('focus');
  }

  // === [8] VARIANTS (L7) ===
  const variants = typeof input.variants === 'number' ? input.variants : 1;
  if (variants && variants > 1) {
    promptParts.push(
      `Generate ${variants} distinct versions that meaningfully differ in framing or structure.`
    );
    lessons.push(7);
    sections.push('variants');
  }

  // === [9] TEMPERATURE HINT (L9) ===
  if (input.temperature) {
    const map: Record<NonNullable<PGF25ZInput['temperature']>, string> = {
      low: 'precise',
      mid: 'balanced',
      high: 'divergent'
    };
    const hint = map[input.temperature] ?? 'balanced';
    promptParts.push(`Bias your creativity as: ${hint}.`);
    lessons.push(9);
    sections.push('temperature');
  }

  // === [10] REVISION CONSTRAINTS (L22) ===
  if (input.revision_constraints && input.revision_constraints.trim() !== '') {
    promptParts.push(`Apply these constraints while drafting: ${input.revision_constraints}`);
    lessons.push(22);
    sections.push('revision');
  }

  // === [11] SELF-REFINEMENT LOOP (L19, L20) ===
  const autoComplex =
    (input.knowledge_inputs && input.knowledge_inputs.length > 0) ||
    (input.examples_few_shot && input.examples_few_shot.length > 0) ||
    (input.directional_focus && input.directional_focus.trim() !== '');

  const needRefine =
    input.need_self_refine === 'on' ||
    (input.need_self_refine === 'auto' && autoComplex);

  if (needRefine) {
    promptParts.push(
      `After the initial draft:\n` +
        `1) self-critique for clarity, depth, accuracy, completeness, and tone;\n` +
        `2) propose 2–3 concrete improvements;\n` +
        `3) output the refined version.`
    );
    lessons.push(19, 20);
    sections.push('self_refine');
  }

  // === [12] REVERSE PROMPT ENGINEERING (L21) ===
  if (input.reverse_prompt_target && input.reverse_prompt_target.trim() !== '') {
    promptParts.push(
      `If the desired output is: "${input.reverse_prompt_target}", ` +
        `infer the minimal prompt template that would reliably produce it, test it conceptually, ` +
        `and include it under "Inferred Prompt".`
    );
    lessons.push(21);
    sections.push('reverse');
  }

  // === [13] ROLE & DOMAIN (L23–L24) ===
  if ((input.role && input.role.trim() !== '') || (input.domain && input.domain.trim() !== '')) {
    const rolePart = input.role && input.role.trim() !== '' ? `as ${input.role}` : 'in your role';
    const domainPart = input.domain && input.domain.trim() !== '' ? ` in the ${input.domain} domain` : '';
    // Static placeholder clause (harmless if not used downstream)
    promptParts.push(`Act explicitly ${rolePart}${domainPart}. Parameters may be inserted as {placeholders} as needed.`);
    lessons.push(23, 24);
    sections.push('role');
  }

  // === [14] FINAL PACKAGING (L25) — always included ===
  promptParts.push(
    `Deliver in this structure:\n` +
      `- Context summary\n` +
      `- Reasoning steps (brief)\n` +
      `- Main deliverable\n` +
      `- Justified insights (if any)\n` +
      `- Self-refined final\n` +
      `- [If reverse mode] Inferred Prompt Template`
  );
  lessons.push(25);
  sections.push('packaging');

  // === Final Assembly ===
  const prompt = promptParts.join('\n\n').trim();

  return {
    prompt,
    audit: {
      lessons_included: Array.from(new Set(lessons)),
      sections_included: Array.from(new Set(sections))
    }
  };
}
