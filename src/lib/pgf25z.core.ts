import type { PGF25ZInput, PGF25ZOutput } from "./pgf25z.types";

/* helper for 'a' vs 'an' in basic builder */
function articleFor(word?: string | null) {
  const w = (word ?? "").trim().toLowerCase();
  if (!w) return "a";
  return /^[aeiou]/.test(w) ? "an" : "a";
}

export function assemblePrompt25Z(input: PGF25ZInput): PGF25ZOutput {
  /* ================================================================
     LAYER 2: PRIMED (runs first if present)
     ================================================================ */
  const primedMode = (input as any).primedMode as
    | null
    | {
        type: "variations" | "simulation" | "analysis" | "audit";
        [k: string]: any;
      };

  if (primedMode && primedMode.type) {
    const lines: string[] = [];

    /* -------- VARIATIONS -------- */
    if (primedMode.type === "variations") {
      const {
        variationMode,          // "simple" | "detailed"
        variationTask,          // optional task
        variationCount,
        variationTemperature,
        variationTone,          // used as [Style]
        variationLength         // [Word Limit]
      } = primedMode;

      const n = variationCount ? String(variationCount) : "multiple";
      const temp = (typeof variationTemperature === "number") ? String(variationTemperature) : "0.5";
      const stylePart = variationTone ? ` in ${variationTone} style` : "";
      const wlPart = variationLength ? ` and a max word limit of ${variationLength} words` : "";

      if (variationMode === "simple") {
        if (!variationTask?.trim()) {
          lines.push(
            `Using previous task context and goal generate ${n} alternate angles or variations of the same report with a temperature of ${temp}`
          );
        } else {
          lines.push(
            `${variationTask} and generate ${n} alternate angles or variations of the same report with a temperature of ${temp}`
          );
        }
      }

      if (variationMode === "detailed") {
        if (!variationTask?.trim()) {
          lines.push(
            `Using previous task context and goal generate ${n} alternate angles or variations of the same report with a temperature of ${temp}${stylePart}${wlPart}`
          );
        } else {
          lines.push(
            `${variationTask} and generate ${n} alternate angles or variations of the same report with a temperature of ${temp}${stylePart}${wlPart}`
          );
        }
      }
    }

    /* -------- SIMULATION -------- */
    if (primedMode.type === "simulation") {
      const { systemInput, modules } = primedMode as { systemInput?: string; modules?: string[] };
      const mods = (modules && modules.length) ? modules.join(", ") : "None specified";
      if (!systemInput?.trim()) {
        lines.push(`Simulate the previous system with Modules: ${mods}`);
      } else {
        lines.push(`Simulate ${systemInput} with Modules: ${mods}`);
      }
    }

    /* -------- ANALYSIS -------- */
    if (primedMode.type === "analysis") {
      const {
        analysisMode,            // "generation" | "integration"
        analysisContext,
        analysisTarget,          // [what to generate]
        analysisPatterns,        // [patterns and methods]
        integrationFiles,        // sources array
        integrationModules,      // modules array
        numberOfInsights
      } = primedMode;

      if (analysisMode === "generation") {
        const what = analysisTarget?.trim() || "insights";
        const patterns = analysisPatterns?.trim() || "appropriate analytical methods";
        if (!analysisContext?.trim()) {
          lines.push(`Based on the previous context generate ${what} with ${patterns}`);
        } else {
          lines.push(`Based on ${analysisContext} generate ${what} with ${patterns}`);
        }
      }

      if (analysisMode === "integration") {
        const files = (integrationFiles && integrationFiles.length) ? integrationFiles.join(", ") : "the provided sources";
        const mods = (integrationModules && integrationModules.length) ? integrationModules.join(", ") : "key topics";
        const n = numberOfInsights ? `${numberOfInsights} implications` : "several implications";
        lines.push(`Using ${files} produce a unified summary of topic. Highlight ${mods} and give ${n}`);
      }
    }

    /* -------- AUDIT -------- */
    if (primedMode.type === "audit") {
      const {
        selectedAuditOptions,
        critiqueOutput, critiqueType, critiqueGoal,
        refineInitial, refineType, refineOutput
      } = primedMode;

      if (selectedAuditOptions?.includes("Auto-Critique")) {
        lines.push(`Auto Critque\n ${critiqueOutput || "[on which output]"} -> ${critiqueType || "[type]"}->${critiqueGoal || "[output]"}`);
      }
      if (selectedAuditOptions?.includes("Auto-Refine")) {
        lines.push(`Auto Refine\n ${refineInitial || "[initial output]"} -> ${refineType || "[type]"}->${refineOutput || "[refined output]"}`);
      }
      if (selectedAuditOptions?.includes("Confidence")) {
        // toggle only – no extra text unless you want to surface it
        // lines.push(`Confidence: enabled`);
      }
    }

    return {
      prompt: lines.join("\n"),
      audit: {
        lessons_included: [1, 7, 16],
        sections_included: ["primed", primedMode.type]
      }
    };
  }

  /* ================================================================
     LAYER 1: PRIMING
     ================================================================ */

  // --- Advanced (More Options): unified task & contextual lines ---
  if (input.task && input.task.trim()) {
    const context = input.context?.trim();
    const role = input.role?.trim();
    const domain = input.domain?.trim();
    const task = input.task.trim();
    const format = input.format?.trim();
    const style = input.style?.trim();
    const tone = input.tone?.trim();
    const temperature = (input.temperature !== null && input.temperature !== undefined) ? `${input.temperature}` : "";
    const focus = input.directional_focus?.trim();
    const goal = input.goal?.trim();
    const audience = input.audience?.trim();
    const length = input.length?.trim();

    const lines: string[] = [];

    // [Context]
    if (context) lines.push(context);

    // Act as a [Role] operating in [Domain].
    if (role && domain) {
      lines.push(`Act as a ${role} operating in ${domain}.`);
    } else if (role && !domain) {
      lines.push(`Act as a ${role}.`);
    } else if (!role && domain) {
      lines.push(`Operating in ${domain}.`);
    }

    // [Task] in [Output format] with [Style] style and [Tone] tone using temperature [Temperature] emphasize and focus on [Directional Focus]
    let main = task;
    if (format) main += ` in ${format} output format`;
    if (style) main += ` with ${style} style`;
    if (tone) main += ` and ${tone} tone`;
    if (temperature) main += ` using temperature ${temperature}`;
    if (focus) main += ` emphasize and focus on ${focus}`;
    if (!main.endsWith(".")) main += ".";
    lines.push(main);

    // Our Goal [Goal]
    if (goal) lines.push(`Our Goal ${goal}`);

    // Target Audience: [Audience]
    if (audience) lines.push(`Target Audience: ${audience}`);

    // Word Limit is [Length]
    if (length) lines.push(`Word Limit is ${length}`);

    /* ---------- Advanced Prompting Add-ons ---------- */
    const activeModes = ((input as any).activeReasoningModes as string[]) || [];
    const methods = ((input as any).methods as string[]) || [];
    const fewShotSelected = activeModes.includes("few-shot");
    const chainSelected   = activeModes.includes("chain-of-thought");
    const zeroSelected    = activeModes.includes("zero-shot");

    if (chainSelected) {
      lines.push("With the following Steps:");
      if (methods.length) {
        methods.forEach((m, i) => {
          if (m && m.trim()) lines.push(`${i + 1}. ${m.trim()}`);
        });
      }
    }

    if (fewShotSelected && input.examples_few_shot && input.examples_few_shot.length) {
      lines.push("Examples:");
      input.examples_few_shot.forEach((ex, i) => {
        if (ex?.input?.trim()) lines.push(`${i + 1}. ${ex.input.trim()}`);
      });
    }

    if (zeroSelected) {
      lines.push("Use steps which are best according to you.");
    }

    return {
      prompt: lines.join("\n"),
      audit: {
        lessons_included: [1, 3, 4, 5, 6, 9, 10, 12, 21],
        sections_included: ["priming", "unified_task", "advanced_prompting"]
      }
    };
  }

  // --- Basic: [Action] a/an [Content] about [Topic]. ---
  const action = input.action?.trim();
  const content = input.content_type?.trim();
  const topic = input.topic?.trim();

  if (action) {
    const parts: string[] = [];
    parts.push(action);
    if (content) parts.push(`${articleFor(content)} ${content}`);
    if (topic) parts.push(`about ${topic}`);
    const sentence = parts.join(" ").replace(/\s+/g, " ").trim();
    const prompt = sentence.endsWith(".") ? sentence : sentence + ".";

    return {
      prompt,
      audit: {
        lessons_included: [1],
        sections_included: ["priming_basic"]
      }
    };
  }

  // Nothing to build
  return {
    prompt: "",
    audit: { lessons_included: [], sections_included: [] }
  };
}
