import type { PGF25ZInput, PGF25ZOutput } from "./pgf25z.types";

/* helper for default builder */
function articleFor(word?: string | null) {
  const w = (word ?? "").trim().toLowerCase();
  if (!w) return "a";
  return /^[aeiou]/.test(w) ? "an" : "a";
}

export function assemblePrompt25Z(input: PGF25ZInput): PGF25ZOutput {
  /* ================================================================
     3) PRIMED LOGIC LAYER (runs if primedMode is provided)
     ================================================================ */
  const primedMode = (input as any).primedMode as
    | null
    | {
        type: "variations" | "simulation" | "analysis" | "audit";
        [k: string]: any;
      };

  if (primedMode && primedMode.type) {
    const lines: string[] = [];

    /* ---------------- VARIATIONS ---------------- */
    if (primedMode.type === "variations") {
      const {
        variationMode,         // "simple" | "detailed"
        variationTask,         // string
        variationCount,        // number
        variationTemperature,  // number
        variationTone,         // style/tone label
        variationLength        // length (word limit)
      } = primedMode;

      const countText = variationCount ? String(variationCount) : "multiple";
      const tempText = typeof variationTemperature === "number" ? String(variationTemperature) : "0.5";
      const styleText = variationTone ? ` in ${variationTone} style` : "";
      const lengthText = variationLength ? ` and a max word limit of ${variationLength} words` : "";

      if (variationMode === "simple") {
        if (!variationTask?.trim()) {
          lines.push(
            `Using previous task context and goal generate ${countText} alternate angles or variations of the same report with a temperature of ${tempText}.`
          );
        } else {
          lines.push(
            `${variationTask} and generate ${countText} alternate angles or variations of the same report with a temperature of ${tempText}.`
          );
        }
      } else if (variationMode === "detailed") {
        if (!variationTask?.trim()) {
          lines.push(
            `Using previous task context and goal generate ${countText} alternate angles or variations of the same report with a temperature of ${tempText}${styleText}${lengthText}.`
          );
        } else {
          lines.push(
            `${variationTask} and generate ${countText} alternate angles or variations of the same report with a temperature of ${tempText}${styleText}${lengthText}.`
          );
        }
      }
    }

    /* ---------------- SIMULATION ---------------- */
    if (primedMode.type === "simulation") {
      const { systemInput, modules } = primedMode as { systemInput?: string; modules?: string[] };
      const mods = (modules && modules.length ? modules : ["None"]).join(", ");
      if (!systemInput?.trim()) {
        lines.push(`Simulate the previous system with Modules: ${mods}`);
      } else {
        lines.push(`Simulate ${systemInput} with Modules: ${mods}`);
      }
    }

    /* ---------------- ANALYSIS ---------------- */
    if (primedMode.type === "analysis") {
      const {
        analysisMode,          // "generation" | "integration"
        analysisContext,
        analysisTarget,
        analysisPatterns,
        integrationFiles,
        integrationModules,
        numberOfInsights
      } = primedMode;

      if (analysisMode === "generation") {
        const what = analysisTarget?.trim() || "insights";
        const how  = analysisPatterns?.trim() || "appropriate analytical methods";
        if (!analysisContext?.trim()) {
          lines.push(`Based on the previous context generate ${what} with ${how}`);
        } else {
          lines.push(`Based on ${analysisContext} generate ${what} with ${how}`);
        }
      }

      if (analysisMode === "integration") {
        const files = (integrationFiles && integrationFiles.length ? integrationFiles : ["the provided sources"]).join(", ");
        const mods  = (integrationModules && integrationModules.length ? integrationModules : ["key topics"]).join(", ");
        const n     = numberOfInsights ? `${numberOfInsights} implications` : "several implications";
        lines.push(`Using ${files} produce a unified summary of topic. Highlight ${mods} and give ${n}`);
      }
    }

    /* ---------------- AUDIT ---------------- */
    if (primedMode.type === "audit") {
      const {
        selectedAuditOptions,
        critiqueOutput, critiqueType, critiqueGoal,
        refineInitial, refineType, refineOutput
      } = primedMode;

      if (selectedAuditOptions?.includes("Auto-Critique")) {
        lines.push(`Auto Critque\n ${critiqueOutput || "[output]"} -> ${critiqueType || "[type]"}->${critiqueGoal || "[result]"}`);
      }
      if (selectedAuditOptions?.includes("Auto-Refine")) {
        lines.push(`Auto Refine\n ${refineInitial || "[initial]"} -> ${refineType || "[type]"}->${refineOutput || "[refined]"}`);
      }
      if (selectedAuditOptions?.includes("Confidence")) {
        // confidence is a toggle only; no extra text needed unless you want to note activation
        // lines.push("Confidence: enabled");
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
     1) PRIMING UNIFIED TASK (when input.task is provided)
     (keep your existing unified-task logic here, if present)
     ================================================================ */
  if (input.task && input.task.trim()) {
    // ... your unified task builder ...
    // (omitted here—leave your working code)
  }

  /* ================================================================
     2) PRIMING DEFAULT (Action / Content / Topic)
     (keep your existing ACT builder)
     ================================================================ */
  const action = input.action?.trim();
  const content = input.content_type?.trim();
  const topic = input.topic?.trim();

  if (!action) {
    return { prompt: "", audit: { lessons_included: [], sections_included: [] } };
  }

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
      sections_included: ["task_sentence", ...(content ? ["content_type"] : []), ...(topic ? ["topic"] : [])]
    }
  };
}
