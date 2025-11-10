<!--
  +page.svelte — PGF-25Z Prompt Generator (Full | All Features)
  ✔ Tooltips on all labels & section titles (desktop hover / mobile tap)
  ✔ Tab & Primed-subtab inline descriptions from descriptions.json
  ✔ No feature removal — same functionality
-->

<script lang="ts">
  import { assemblePrompt25Z } from "$lib/pgf25z.core";
  import type { PGF25ZInput, PGF25ZOutput } from "$lib/pgf25z.types";
  import { outputCategories } from "$lib/outputTypes";
  import { styleCategories, toneCategories } from "$lib/styleToneCategories";
  import Tooltip from "$lib/Tooltip.svelte";
  import descriptions from "$lib/descriptions.json";
  import { getDesc } from "$lib/getDesc";

  let activeTab: "priming" | "primed" | "extras" = "priming";
  let activePrimedSection: "variations" | "simulation" | "analysis" | "audit" | null = null;
  let activeReasoningModes: string[] = [];

  /* ----------------------------- Priming State ----------------------------- */
  let showAdvancedFields = false;
  let showDetails = false;
  let showAdvancedPrompting = false;
  let showExamples = false;
  let useGridSelector = false;
  let taskInput = "";

  /* Few-shot examples (simple list) */
  let exampleEntry = "";
  function addPlainExample() {
    const text = exampleEntry.trim();
    if (!text) return;
    input.examples_few_shot = [
      ...(input.examples_few_shot || []),
      { input: text, output: "", notes: "" }
    ];
    exampleEntry = "";
  }
  function removePlainExample(i: number) {
    input.examples_few_shot = (input.examples_few_shot || []).filter((_, idx) => idx !== i);
  }

  /* Output Format multi-select */
  let selectedOutputs: string[] = [];
  function toggleOutputType(type: string) {
    selectedOutputs = selectedOutputs.includes(type)
      ? selectedOutputs.filter((t) => t !== type)
      : [...selectedOutputs, type];
    input.format = selectedOutputs.join(", ");
  }

  /* --------------------------- Advanced Prompting -------------------------- */
  type ReasoningMode = Exclude<PGF25ZInput["reasoning_mode"], null>;
  const reasoningModes: { label: string; value: ReasoningMode }[] = [
    { label: "Chain of Thought", value: "chain-of-thought" },
    { label: "Zero-Shot", value: "zero-shot" },
    { label: "Few-Shot", value: "few-shot" }
  ];
  let methods: string[] = [];
  let methodInput = "";
  function addMethod() {
    const m = methodInput.trim();
    if (!m) return;
    methods = [...methods, m];
    methodInput = "";
  }
  function removeMethod(i: number) {
    methods = methods.filter((_, idx) => idx !== i);
  }
  $: if (input.reasoning_mode === "few-shot" && !showExamples) showExamples = true;

  /* ------------------------------ Primed: Vars ----------------------------- */
  let variations: any[] = [];
  let variationMode: "simple" | "detailed" | null = null;
  let variationTask = "";
  let variationCount = 1;
  let variationTone = "";
  let variationLength = "";
  let variationTemperature = 0.5;
  function addVariation() {
    const newVar = {
      task: variationTask,
      mode: variationMode,
      count: variationMode === "simple" ? variationCount : 1,
      tone: variationMode === "detailed" ? variationTone : null,
      length: variationMode === "detailed" ? variationLength : null,
      temperature: variationTemperature
    };
    variations = [...variations, newVar];
    variationTone = "";
    variationLength = "";
    variationTemperature = 0.5;
  }

  /* --------------------------- Primed: Simulation -------------------------- */
  let systemInput = "";
  let moduleName = "";
  let modules: string[] = [];
  function addModule() {
    const v = moduleName.trim();
    if (!v) return;
    modules = [...modules, v];
    moduleName = "";
  }
  function removeModule(i: number) {
    modules = modules.filter((_, idx) => idx !== i);
  }
  function clearSimulation() {
    systemInput = "";
    moduleName = "";
    modules = [];
  }

  /* ---------------------------- Primed: Analysis --------------------------- */
  let analysisMode: "generation" | "integration" | null = null;
  let analysisContext = "";
  let analysisTarget = "";
  let analysisPatterns = "";
  let integrationFiles: string[] = [];
  let integrationFileName = "";
  let integrationModules: string[] = [];
  let integrationModuleName = "";
  let numberOfInsights = 1;
  function addIntegrationFile() {
    const v = integrationFileName.trim();
    if (!v) return;
    integrationFiles = [...integrationFiles, v];
    integrationFileName = "";
  }
  function removeIntegrationFile(i: number) {
    integrationFiles = integrationFiles.filter((_, idx) => idx !== i);
  }
  function addIntegrationModule() {
    const v = integrationModuleName.trim();
    if (!v) return;
    integrationModules = [...integrationModules, v];
    integrationModuleName = "";
  }
  function removeIntegrationModule(i: number) {
    integrationModules = integrationModules.filter((_, idx) => idx !== i);
  }
  function clearAnalysis() {
    analysisMode = null;
    analysisContext = "";
    analysisTarget = "";
    analysisPatterns = "";
    integrationFiles = [];
    integrationModules = [];
    integrationFileName = "";
    numberOfInsights = 1;
  }

  /* ------------------------------ Primed: Audit ---------------------------- */
  let selectedAuditOptions: string[] = [];
  let critiqueOutput = "";
  let critiqueType = "";
  let critiqueGoal = "";
  let refineInitial = "";
  let refineType = "";
  let refineOutput = "";
  $: isAutoCritiqueActive =
    activeTab === "primed" &&
    activePrimedSection === "audit" &&
    selectedAuditOptions.includes("Auto-Critique");
  $: isAutoRefineActive =
    activeTab === "primed" &&
    activePrimedSection === "audit" &&
    selectedAuditOptions.includes("Auto-Refine");
  $: isConfidenceActive =
    activeTab === "primed" &&
    activePrimedSection === "audit" &&
    selectedAuditOptions.includes("Confidence");
  function toggleAuditOption(option: string) {
    selectedAuditOptions = selectedAuditOptions.includes(option)
      ? selectedAuditOptions.filter((o) => o !== option)
      : [...selectedAuditOptions, option];
    input.audit_features = selectedAuditOptions.join(", ");
  }
  $: if (activeTab !== "primed" || activePrimedSection !== "audit") {
    selectedAuditOptions = [];
    critiqueOutput = "";
    critiqueType = "";
    critiqueGoal = "";
    refineInitial = "";
    refineType = "";
    refineOutput = "";
  }

  /* ------------------------------- Input Model ----------------------------- */
  let input: PGF25ZInput = {
    action: "",
    content_type: "",
    topic: "",
    task: "",
    context: "",
    goal: "",
    audience: "",
    format: "",
    style: "",
    tone: "",
    length: "",
    role: "",
    domain: "",
    reasoning_mode: null,
    examples_few_shot: [],
    knowledge_inputs: [],
    directional_focus: "",
    temperature: null,
    variants: 1,
    reverse_prompt_target: "",
    revision_constraints: "",
    need_self_refine: "off",
    language: "",
    notes: "",
    audit_features: "",
    examples_text: ""
  };

  /* --------------------------- Reset / Generate ---------------------------- */
  function resetCurrentTab() {
    if (activeTab === "priming") {
      input = {
        ...input,
        action: "",
        content_type: "",
        topic: "",
        task: "",
        context: "",
        goal: "",
        audience: "",
        format: "",
        style: "",
        tone: "",
        length: "",
        role: "",
        domain: "",
        reasoning_mode: null,
        examples_few_shot: [],
        knowledge_inputs: [],
        directional_focus: "",
        temperature: null,
        variants: 1,
        reverse_prompt_target: "",
        revision_constraints: "",
        need_self_refine: "off",
        language: "",
        notes: "",
        audit_features: "",
        examples_text: ""
      };
      selectedOutputs = [];
      showAdvancedFields = false;
      showDetails = false;
      showAdvancedPrompting = false;
      showExamples = false;
      taskInput = "";
    } else if (activeTab === "primed") {
      activePrimedSection = null;
      variations = [];
      variationMode = null;
      variationTask = "";
      variationCount = 1;
      variationTone = "";
      variationLength = "";
      variationTemperature = 0.5;
      systemInput = "";
      moduleName = "";
      modules = [];
      analysisMode = null;
      analysisContext = "";
      analysisTarget = "";
      analysisPatterns = "";
      integrationFiles = [];
      integrationModules = [];
      integrationFileName = "";
      integrationModuleName = "";
      numberOfInsights = 1;
      selectedAuditOptions = [];
      critiqueOutput = "";
      critiqueType = "";
      critiqueGoal = "";
      refineInitial = "";
      refineType = "";
      refineOutput = "";
    }
    output = null;
    generated = false;
  }

  let output: PGF25ZOutput | null = null;
  let generated = false;
  let timer: any = null;

  function copyPrompt() {
    if (!output?.prompt) return;
    navigator.clipboard.writeText(output.prompt);
    alert("Prompt copied!");
  }
function generatePrompt() {
  // Priming-only Few-Shot requirement
  if (
    activeTab === "priming" &&
    activeReasoningModes.includes("few-shot") &&
    (!(input.examples_few_shot && input.examples_few_shot.length > 0))
  ) {
    alert("Examples are required for Few-Shot reasoning mode.");
    return;
  }

  // Build primed payload when inside Primed tab
  let primedMode: any = null;

  if (activeTab === "primed") {
    if (activePrimedSection === "variations") {
      primedMode = {
        type: "variations",
        variationMode,          // "simple" | "detailed"
        variationTask,          // string (optional task)
        variationCount,         // number
        variationTemperature,   // number
        variationTone,          // maps to [Style]
        variationLength         // maps to [Word Limit]
      };
    }

    if (activePrimedSection === "simulation") {
      primedMode = {
        type: "simulation",
        systemInput,            // string (optional)
        modules                 // string[]
      };
    }

    if (activePrimedSection === "analysis") {
      primedMode = {
        type: "analysis",
        analysisMode,           // "generation" | "integration"
        analysisContext,
        analysisTarget,         // [What to generate]
        analysisPatterns,       // [Patterns and Methods]
        integrationFiles,       // sources array
        integrationModules,     // modules array
        numberOfInsights        // number
      };
    }

    if (activePrimedSection === "audit") {
      primedMode = {
        type: "audit",
        selectedAuditOptions,   // ["Auto-Critique","Auto-Refine","Confidence"]
        critiqueOutput, critiqueType, critiqueGoal,
        refineInitial, refineType, refineOutput
      };
    }
  }

  // Sync Priming fields & pass add-ons
  input.task = showAdvancedFields ? taskInput.trim() : "";
  (input as any).methods = methods;                          // CoT steps
  (input as any).activeReasoningModes = activeReasoningModes; // CoT/FewShot/ZeroShot selection
  (input as any).primedMode = primedMode;                     // Primed payload

  // Generate
  output = assemblePrompt25Z(input);
  generated = true;

  clearTimeout(timer);
  timer = setTimeout(() => {
    generated = false;
    output = null;
  }, 20000);
}



</script>

<!-- ================================================================ -->
<!-- Header + Tabs (with inline tab description)                      -->
<!-- ================================================================ -->
<div class="p-6 max-w-4xl mx-auto space-y-6">
  <h1 class="text-2xl font-bold text-center">PGF-25Z Prompt Generator</h1>

  <!-- Tabs + inline description -->
  <div class="flex flex-col items-center border-b pb-2 border-gray-300 dark:border-gray-700 space-y-1">
    <div class="flex justify-center gap-4">
      {#each ["priming", "primed", "extras"] as tab}
        <button
          class="px-4 py-2 font-medium transition-colors border-b-2
            {activeTab === tab
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-gray-600 dark:text-gray-300 hover:text-blue-600'}"
          on:click={() => (activeTab = tab as typeof activeTab)}
        >
          {tab.charAt(0).toUpperCase() + tab.slice(1)}
        </button>
      {/each}
    </div>
    <p class="text-xs italic text-gray-500 text-center max-w-xl mt-1">
      {getDesc(descriptions, `tabs.${activeTab}`)}
    </p>
  </div>

  <!-- ================================================================ -->
  <!-- PRIMING TAB                                                      -->
  <!-- ================================================================ -->
  {#if activeTab === "priming"}
    <!-- Task mode -->
    {#if !showAdvancedFields}
      <div class="grid gap-3">
        <label class="block text-sm font-semibold mb-1">
          Action
          <Tooltip text={getDesc(descriptions, "priming.fields.action")} />
        </label>
        <input class="border p-2 rounded" placeholder="Action (e.g., Write, Summarize, Explain)" bind:value={input.action} />

        <label class="block text-sm font-semibold mb-1">
          Content Type
          <Tooltip text={getDesc(descriptions, "priming.fields.content_type")} />
        </label>
        <input class="border p-2 rounded" placeholder="Content Type (e.g., report, article, analysis)" bind:value={input.content_type} />

        <label class="block text-sm font-semibold mb-1">
          Topic
          <Tooltip text={getDesc(descriptions, "priming.fields.topic")} />
        </label>
        <input class="border p-2 rounded" placeholder="Topic (e.g., climate change, marketing strategy)" bind:value={input.topic} />
      </div>
    {:else}
      <div class="grid gap-3">
        <label class="block text-sm font-semibold mb-1">
          Task (Unified)
          <Tooltip text={getDesc(descriptions, "priming.fields.task")} />
        </label>
        <input class="border p-2 rounded" placeholder="Write [Action] a blog [Content] about [Topic]" bind:value={taskInput} />
      </div>
    {/if}

    <!-- More Options toggle -->
    <div class="flex justify-center mt-3">
      <button
        class="text-blue-600 dark:text-blue-400 text-sm font-semibold flex items-center gap-1 hover:text-blue-800"
        on:click={() => (showAdvancedFields = !showAdvancedFields)}
      >
        {#if showAdvancedFields}<span class="text-lg font-bold">−</span> Hide Additional Fields{:else}<span class="text-lg font-bold">+</span> More Options{/if}
      </button>
    </div>

    {#if showAdvancedFields}
      <div class="mt-4 space-y-4">
        <!-- Context / Goal / Audience -->
        <label class="block text-sm font-semibold mb-1">
          Context
          <Tooltip text={getDesc(descriptions, "priming.fields.context")} />
        </label>
        <input class="border p-2 rounded" placeholder="Context" bind:value={input.context} />

        <label class="block text-sm font-semibold mb-1">
          Goal
          <Tooltip text={getDesc(descriptions, "priming.fields.goal")} />
        </label>
        <input class="border p-2 rounded" placeholder="Goal" bind:value={input.goal} />

        <label class="block text-sm font-semibold mb-1">
          Audience
          <Tooltip text={getDesc(descriptions, "priming.fields.audience")} />
        </label>
        <input class="border p-2 rounded" placeholder="Audience" bind:value={input.audience} />

        <!-- Style / Tone / Length -->
        <div>
          <label class="block text-sm font-semibold mb-1">
            Style
            <Tooltip text={getDesc(descriptions, "priming.fields.style")} />
          </label>
          <select class="border p-2 rounded w-full" bind:value={input.style}>
            <option value="" disabled selected>Select style</option>
            {#each styleCategories as s}
              <option value={s.name}>{s.name} — {s.desc}</option>
            {/each}
          </select>
        </div>

        <div>
          <label class="block text-sm font-semibold mb-1">
            Tone
            <Tooltip text={getDesc(descriptions, "priming.fields.tone")} />
          </label>
          <select class="border p-2 rounded w-full" bind:value={input.tone}>
            <option value="" disabled selected>Select tone</option>
            {#each toneCategories as t}
              <option value={t.name}>{t.name} — {t.desc}</option>
            {/each}
          </select>
        </div>

        <label class="block text-sm font-semibold mb-1">
          Length
          <Tooltip text={getDesc(descriptions, "priming.fields.length")} />
        </label>
        <input class="border p-2 rounded" placeholder="Length (e.g., 150 words)" bind:value={input.length} />

        <!-- Output Format -->
        <div class="border rounded p-3">
          <div class="flex items-center justify-between mb-2">
            <h3 class="font-semibold">
              Output Format
              <Tooltip text={getDesc(descriptions, "priming.sections.output_format")} />
            </h3>
            <label class="flex items-center gap-3 text-sm cursor-pointer">
              <span>Use grid</span>
              <input type="checkbox" bind:checked={useGridSelector} class="sr-only peer" />
              <div class="w-10 h-5 bg-gray-300 rounded-full peer-checked:bg-blue-600"></div>
            </label>
          </div>

          {#if !useGridSelector}
            <input class="border p-2 rounded w-full" placeholder="Enter custom output format (e.g., Summary, Report, Plan...)" bind:value={input.format} />
          {:else}
            {#each Object.entries(outputCategories) as [category, items]}
              <details class="mb-2 border rounded overflow-hidden">
                <summary class="cursor-pointer font-semibold px-3 py-2 bg-gray-100 dark:bg-gray-700">{category}</summary>
                <div class="grid [grid-template-columns:repeat(auto-fill,minmax(180px,1fr))] gap-2 p-2 text-sm">
                  {#each items as item}
                    <label class="flex items-start gap-1 cursor-pointer">
                      <input type="checkbox" class="accent-blue-600 w-4 h-4" on:change={() => toggleOutputType(item)} checked={selectedOutputs.includes(item)} />
                      <span class="text-xs sm:text-sm">{item}</span>
                    </label>
                  {/each}
                </div>
              </details>
            {/each}
          {/if}
        </div>

        <!-- Additional Details -->
        <div class="border rounded p-3">
          <div class="flex items-center justify-between mb-2">
            <h3 class="font-semibold text-gray-800 dark:text-gray-100">
              Additional Details
              <Tooltip text={getDesc(descriptions, "priming.sections.additional_details")} />
            </h3>
            <button
              class="text-gray-700 dark:text-gray-100 hover:text-blue-600 flex items-center gap-1 text-sm font-medium"
              on:click={() => (showDetails = !showDetails)}
            >
              {#if showDetails}<span class="text-lg font-bold">−</span> Hide{:else}<span class="text-lg font-bold">+</span> Add Additional Details{/if}
            </button>
          </div>

          {#if showDetails}
            <div class="grid gap-3">
              <label class="block text-sm font-semibold mb-1">
                Role
                <Tooltip text={getDesc(descriptions, "priming.fields.role")} />
              </label>
              <input class="border p-2 rounded" placeholder="Role (e.g., analyst)" bind:value={input.role} />

              <label class="block text-sm font-semibold mb-1">
                Domain
                <Tooltip text={getDesc(descriptions, "priming.fields.domain")} />
              </label>
              <input class="border p-2 rounded" placeholder="Domain (e.g., finance)" bind:value={input.domain} />

              <label class="block text-sm font-semibold mb-1">
                Directional Focus
                <Tooltip text={getDesc(descriptions, "priming.fields.directional_focus")} />
              </label>
              <input class="border p-2 rounded" placeholder="Directional Focus (e.g., efficiency)" bind:value={input.directional_focus} />

              <label class="text-sm font-semibold mt-3 block">
                Temperature ({input.temperature})
                <Tooltip text={getDesc(descriptions, "priming.fields.temperature")} />
              </label>
              <input type="range" min="0.1" max="0.9" step="0.1" class="w-full accent-blue-600" bind:value={input.temperature} />
              <div class="flex justify-between text-xs text-gray-600 dark:text-gray-400 mt-1">
                <span>0.1 Precise</span><span>0.5 Balanced</span><span>0.9 Divergent</span>
              </div>
            </div>
          {/if}
        </div>

        <!-- Advanced Prompting -->
        <div class="border rounded p-3">
          <div class="flex items-center justify-between mb-2">
            <h3 class="font-semibold text-gray-800 dark:text-gray-100">
              Advanced Prompting
              <Tooltip text={getDesc(descriptions, "priming.sections.advanced_prompting")} />
            </h3>
            <button
              class="text-gray-700 dark:text-gray-100 hover:text-blue-600 flex items-center gap-1 text-sm font-medium"
              on:click={() => (showAdvancedPrompting = !showAdvancedPrompting)}
            >
              {#if showAdvancedPrompting}<span class="text-lg font-bold">−</span> Hide{:else}<span class="text-lg font-bold">+</span> Show Advanced Prompting{/if}
            </button>
          </div>

          {#if showAdvancedPrompting}
            <div class="flex flex-wrap gap-2 mb-3">
              {#each reasoningModes as mode}
                {@const val = mode.value ?? ""}
                <button
                  type="button"
                  class={`px-3 py-1.5 rounded border text-sm font-medium transition-colors ${
                    activeReasoningModes.includes(val)
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-800 border-gray-300 hover:bg-gray-100'
                  } ${
                    (val === 'zero-shot' && (activeReasoningModes.includes('chain-of-thought') || activeReasoningModes.includes('few-shot'))) ||
                    ((val === 'chain-of-thought' || val === 'few-shot') && activeReasoningModes.includes('zero-shot'))
                      ? 'opacity-50 cursor-not-allowed'
                      : ''
                  }`}
                  disabled={
                    (val === 'zero-shot' && (activeReasoningModes.includes('chain-of-thought') || activeReasoningModes.includes('few-shot'))) ||
                    ((val === 'chain-of-thought' || val === 'few-shot') && activeReasoningModes.includes('zero-shot'))
                  }
                  on:click={() => {
                    if (activeReasoningModes.includes(val)) {
                      activeReasoningModes = activeReasoningModes.filter((m) => m !== val);
                    } else {
                      if (val === 'zero-shot') {
                        activeReasoningModes = ['zero-shot'];
                      } else if (val === 'chain-of-thought') {
                        activeReasoningModes = Array.from(new Set([...activeReasoningModes, 'chain-of-thought']));
                        activeReasoningModes = activeReasoningModes.filter((m) => m !== 'zero-shot');
                      } else if (val === 'few-shot') {
                        activeReasoningModes = Array.from(new Set([...activeReasoningModes, 'few-shot']));
                        activeReasoningModes = activeReasoningModes.filter((m) => m !== 'zero-shot');
                      }
                    }
                    if (activeReasoningModes.includes('zero-shot')) {
                      input.reasoning_mode = 'zero-shot';
                    } else if (activeReasoningModes.includes('chain-of-thought') && activeReasoningModes.includes('few-shot')) {
                      input.reasoning_mode = 'chain-of-thought';
                    } else if (activeReasoningModes.includes('chain-of-thought')) {
                      input.reasoning_mode = 'chain-of-thought';
                    } else if (activeReasoningModes.includes('few-shot')) {
                      input.reasoning_mode = 'few-shot';
                    } else {
                      input.reasoning_mode = null;
                    }
                  }}
                >
                  {mode.label}
                </button>
              {/each}
            </div>

            {#if input.reasoning_mode === "chain-of-thought"}
              <div class="mt-2 border-t pt-3 space-y-2">
                <label class="text-sm font-semibold">
                  Methods
                  <Tooltip text={getDesc(descriptions, "priming.fields.methods")} />
                </label>
                <div class="flex gap-2">
                  <input class="flex-1 border p-2 rounded" placeholder="Add a reasoning method" bind:value={methodInput} />
                  <button class="bg-green-600 text-white px-4 rounded" on:click={addMethod}>➕ Add</button>
                </div>
                {#if methods.length > 0}
                  <ul class="space-y-1 text-sm mt-2">
                    {#each methods as m, i}
                      <li class="flex justify-between items-center border rounded p-2">
                        <span>{m}</span>
                        <button class="text-red-500" on:click={() => removeMethod(i)}>🗑</button>
                      </li>
                    {/each}
                  </ul>
                {/if}
              </div>
            {/if}
          {/if}
        </div>

        <!-- Examples (Few-Shot only) -->
        {#if activeReasoningModes.includes("few-shot")}
          <div class="border rounded p-3 bg-gray-100 dark:bg-gray-900">
            <h3 class="font-semibold mb-3 text-gray-800 dark:text-gray-100">
              Examples
              <Tooltip text={getDesc(descriptions, "priming.sections.examples")} />
            </h3>
            <div class="flex gap-2 mb-3">
              <input class="flex-1 border p-2 rounded" placeholder="Type an example and press Add (e.g., Car being towed)" bind:value={exampleEntry} />
              <button class="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 text-sm font-semibold" on:click={addPlainExample}>➕ Add</button>
            </div>
            {#if (input.examples_few_shot || []).length > 0}
              <div class="border-t pt-3">
                <h4 class="font-semibold text-gray-800 dark:text-gray-100 mb-2">Set Examples</h4>
                <ol class="list-decimal ml-6 space-y-2 text-sm text-gray-700 dark:text-gray-300 marker:font-bold marker:text-blue-600">
                  {#each input.examples_few_shot as ex, i}
                    <li class="flex items-start gap-2">
                      <span class="flex-1">{ex.input}</span>
                      <button class="text-red-500 hover:text-red-700 text-xs font-semibold" on:click={() => removePlainExample(i)} title="Remove example">🗑</button>
                    </li>
                  {/each}
                </ol>
              </div>
            {/if}
          </div>
        {/if}
      </div>
    {/if}
  {/if}

  <!-- ================================================================ -->
  <!-- PRIMED TAB                                                        -->
  <!-- ================================================================ -->
  {#if activeTab === "primed"}
    <div class="max-w-4xl mx-auto space-y-6">
      <h2 class="text-xl font-semibold text-center">Primed Mode</h2>
      <p class="text-center text-sm text-gray-600 dark:text-gray-300">
        Choose one focus below — only one can be active at a time.
      </p>

      <!-- Sub-tabs + description -->
      <div class="flex flex-col items-center space-y-1">
        <div class="flex justify-center gap-3">
          {#each [
            { name: "Variations", id: "variations" },
            { name: "Simulation", id: "simulation" },
            { name: "Analysis", id: "analysis" },
            { name: "Audit", id: "audit" }
          ] as section}
            <button
              class="px-4 py-2 rounded border text-sm
                {activePrimedSection === section.id ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-800 border-gray-300 hover:bg-gray-100'}"
              on:click={() => (activePrimedSection = section.id as typeof activePrimedSection)}
            >
              {section.name}
            </button>
          {/each}
        </div>
        {#if activePrimedSection}
          <p class="text-xs italic text-gray-500 text-center max-w-xl mt-1">
            {getDesc(descriptions, `primed.sections.${activePrimedSection}`)}
          </p>
        {/if}
      </div>

      <!-- Variations -->
      {#if activePrimedSection === "variations"}
        <div class="border rounded p-4 space-y-4">
          <h3 class="font-semibold text-lg">
            Variations
            <Tooltip text={getDesc(descriptions, "primed.sections.variations")} />
          </h3>

          <div>
            <label class="block text-sm font-semibold mb-1">
              Variation Task
              <Tooltip text={getDesc(descriptions, "primed.variations.fields.variationTask")} />
            </label>
            <input type="text" class="border p-2 rounded w-full" placeholder="Describe the task for variations" bind:value={variationTask} />
          </div>

          <div>
            <label class="block text-sm font-semibold mb-2">
              Choose Mode
              <Tooltip text={getDesc(descriptions, "primed.variations.fields.variationMode")} />
            </label>
            <div class="flex gap-2">
              <button class="{variationMode === 'simple' ? 'bg-blue-600 text-white' : 'bg-white text-gray-800'} px-3 py-1.5 rounded border" on:click={() => (variationMode = "simple")}>Simple</button>
              <button class="{variationMode === 'detailed' ? 'bg-blue-600 text-white' : 'bg-white text-gray-800'} px-3 py-1.5 rounded border" on:click={() => (variationMode = "detailed")}>Detailed</button>
            </div>
          </div>

          {#if variationMode === "simple"}
            <div class="grid gap-3">
              <div>
                <label class="block text-sm font-semibold mb-1">
                  Number of Variations
                  <Tooltip text={getDesc(descriptions, "primed.variations.fields.variationCount")} />
                </label>
                <input type="number" min="1" class="border p-2 rounded w-full" bind:value={variationCount} />
              </div>
              <div>
                <label class="block text-sm font-semibold mb-1">
                  Temperature ({variationTemperature})
                  <Tooltip text={getDesc(descriptions, "primed.variations.fields.variationTemperature")} />
                </label>
                <input type="range" min="0.1" max="0.9" step="0.1" class="w-full accent-blue-600" bind:value={variationTemperature} />
              </div>
            </div>
          {/if}

          {#if variationMode === "detailed"}
            <div class="grid gap-3">
              <div>
                <label class="block text-sm font-semibold mb-1">
                  Tone
                  <Tooltip text={getDesc(descriptions, "primed.variations.fields.variationTone")} />
                </label>
                <select class="border p-2 rounded w-full" bind:value={variationTone}>
                  <option value="" disabled selected>Select tone</option>
                  {#each toneCategories as t}<option value={t.name}>{t.name} — {t.desc}</option>{/each}
                </select>
              </div>
              <div>
                <label class="block text-sm font-semibold mb-1">
                  Length
                  <Tooltip text={getDesc(descriptions, "primed.variations.fields.variationLength")} />
                </label>
                <input type="text" class="border p-2 rounded w-full" placeholder="e.g., 150 words, 3 bullets" bind:value={variationLength} />
              </div>
              <div>
                <label class="block text-sm font-semibold mb-1">
                  Temperature ({variationTemperature})
                  <Tooltip text={getDesc(descriptions, "primed.variations.fields.variationTemperature")} />
                </label>
                <input type="range" min="0.1" max="0.9" step="0.1" class="w-full accent-blue-600" bind:value={variationTemperature} />
              </div>
              <div class="flex justify-end">
                <button class="bg-green-600 text-white px-5 py-2 rounded" on:click={addVariation} disabled={!variationTask.trim()}>➕ Add Variation</button>
              </div>
            </div>
          {/if}

          {#if variations.length > 0}
            <div class="mt-2 border-t pt-2">
              <h4 class="font-semibold mb-2">Added Variations</h4>
              <ul class="space-y-2 text-sm">
                {#each variations as v, i}
                  <li class="border rounded p-3 bg-white dark:bg-gray-900 flex justify-between items-start">
                    <div>
                      <div class="font-semibold">#{i + 1}. {v.mode === "simple" ? "Simple" : "Detailed"} Variation</div>
                      <div><strong>Task:</strong> {v.task}</div>
                      {#if v.mode === "simple"}<div><strong>Count:</strong> {v.count}</div>{/if}
                      {#if v.mode === "detailed"}<div><strong>Tone:</strong> {v.tone}</div><div><strong>Length:</strong> {v.length}</div>{/if}
                      <div><strong>Temperature:</strong> {v.temperature}</div>
                    </div>
                    <button class="text-red-500" on:click={() => (variations = variations.filter((_, j) => j !== i))}>🗑</button>
                  </li>
                {/each}
              </ul>
            </div>
          {/if}
        </div>
      {/if}

      <!-- Simulation -->
      {#if activePrimedSection === "simulation"}
        <div class="border rounded p-4 space-y-4">
          <h3 class="font-semibold text-lg">
            Simulation
            <Tooltip text={getDesc(descriptions, "primed.sections.simulation")} />
          </h3>

          <div>
            <label class="block text-sm font-semibold mb-1">
              System
              <Tooltip text={getDesc(descriptions, "primed.simulation.fields.systemInput")} />
            </label>
            <input type="text" class="border p-2 rounded w-full" placeholder="Describe the system (e.g., chatbot, scoring pipeline)" bind:value={systemInput} />
          </div>

          <div>
            <label class="block text-sm font-semibold mb-1">
              Modules
              <Tooltip text={getDesc(descriptions, "primed.simulation.fields.moduleName")} />
            </label>
            <div class="flex gap-2">
              <input type="text" class="flex-1 border p-2 rounded" placeholder="Add a module (e.g., Parser, Ranker, Reviewer)" bind:value={moduleName} />
              <button class="bg-green-600 text-white px-4 rounded" on:click={addModule}>➕ Add Module</button>
            </div>
          </div>

          {#if modules.length > 0}
            <div class="mt-2 border-t pt-2">
              <h4 class="font-semibold mb-2">Added Modules</h4>
              <ul class="space-y-2 text-sm">
                {#each modules as m, i}
                  <li class="flex justify-between items-center border rounded p-2 bg-white dark:bg-gray-900">
                    <span>{m}</span>
                    <button class="text-red-500" on:click={() => removeModule(i)}>🗑</button>
                  </li>
                {/each}
              </ul>
            </div>
          {/if}

          <div class="flex justify-end">
            <button class="text-gray-700 dark:text-gray-200 text-sm hover:text-red-600" on:click={clearSimulation}>✖ Clear All</button>
          </div>
        </div>
      {/if}

      <!-- Analysis -->
      {#if activePrimedSection === "analysis"}
        <div class="border rounded p-4 space-y-4">
          <h3 class="font-semibold text-lg">
            Analysis
            <Tooltip text={getDesc(descriptions, "primed.sections.analysis")} />
          </h3>

          <div>
            <label class="block text-sm font-semibold mb-2">
              Choose Analysis Type
              <Tooltip text={getDesc(descriptions, "primed.analysis.fields.analysisMode")} />
            </label>
            <div class="flex gap-2">
              <button class="{analysisMode === 'generation' ? 'bg-blue-600 text-white' : 'bg-white text-gray-800'} px-3 py-1.5 rounded border" on:click={() => (analysisMode = "generation")}>Knowledge Generation</button>
              <button class="{analysisMode === 'integration' ? 'bg-blue-600 text-white' : 'bg-white text-gray-800'} px-3 py-1.5 rounded border" on:click={() => (analysisMode = "integration")}>Knowledge Integration</button>
            </div>
          </div>

          {#if analysisMode === "generation"}
            <div class="grid gap-3">
              <label class="block text-sm font-semibold mb-1">
                Context
                <Tooltip text={getDesc(descriptions, "primed.analysis.fields.analysisContext")} />
              </label>
              <input class="border p-2 rounded" placeholder="Context (leave blank for current chat)" bind:value={analysisContext} />

              <label class="block text-sm font-semibold mb-1">
                What to Generate
                <Tooltip text={getDesc(descriptions, "primed.analysis.fields.analysisTarget")} />
              </label>
              <input class="border p-2 rounded" placeholder="What to Generate (e.g., key insights)" bind:value={analysisTarget} />

              <label class="block text-sm font-semibold mb-1">
                Patterns / Methods
                <Tooltip text={getDesc(descriptions, "primed.analysis.fields.analysisPatterns")} />
              </label>
              <textarea rows="3" class="border p-2 rounded w-full" placeholder="Patterns / methods (e.g., Trend Analysis, SWOT)" bind:value={analysisPatterns}></textarea>
            </div>
          {/if}

          {#if analysisMode === "integration"}
            <div class="grid gap-3">
              <div>
                <label class="block text-sm font-semibold mb-1">
                  Add File Names
                  <Tooltip text={getDesc(descriptions, "primed.analysis.fields.integrationFileName")} />
                </label>
                <div class="flex gap-2">
                  <input class="flex-1 border p-2 rounded" placeholder="e.g., survey_results.csv" bind:value={integrationFileName} />
                  <button class="bg-green-600 text-white px-4 rounded" on:click={addIntegrationFile}>➕ Add</button>
                </div>
              </div>

              {#if integrationFiles.length > 0}
                <div class="mt-2 border-t pt-2">
                  <h4 class="font-semibold mb-2">Added Files</h4>
                  <ul class="space-y-2 text-sm">
                    {#each integrationFiles as f, i}
                      <li class="flex justify-between items-center border rounded p-2 bg-white dark:bg-gray-900">
                        <span>{f}</span>
                        <button class="text-red-500" on:click={() => removeIntegrationFile(i)}>🗑</button>
                      </li>
                    {/each}
                  </ul>
                </div>
              {/if}

              <div>
                <label class="block text-sm font-semibold mb-1">
                  Modules
                  <Tooltip text={getDesc(descriptions, "primed.analysis.fields.integrationModuleName")} />
                </label>
                <div class="flex gap-2">
                  <input class="flex-1 border p-2 rounded" placeholder="e.g., Parser, Analyzer, Synthesizer" bind:value={integrationModuleName} />
                  <button class="bg-green-600 text-white px-4 rounded" on:click={addIntegrationModule}>➕ Add Module</button>
                </div>
              </div>

              {#if integrationModules.length > 0}
                <div class="mt-2 border-t pt-2">
                  <h4 class="font-semibold mb-2">Added Modules</h4>
                  <ul class="space-y-2 text-sm">
                    {#each integrationModules as m, i}
                      <li class="flex justify-between items-center border rounded p-2 bg-white dark:bg-gray-900">
                        <span>{m}</span>
                        <button class="text-red-500" on:click={() => removeIntegrationModule(i)}>🗑</button>
                      </li>
                    {/each}
                  </ul>
                </div>
              {/if}

              <div>
                <label class="block text-sm font-semibold mb-1">
                  Number of Insights
                  <Tooltip text={getDesc(descriptions, "primed.analysis.fields.numberOfInsights")} />
                </label>
                <input type="number" min="1" class="border p-2 rounded w-full" bind:value={numberOfInsights} />
              </div>
            </div>
          {/if}

          <div class="flex justify-end">
            <button class="text-gray-700 dark:text-gray-200 text-sm hover:text-red-600" on:click={clearAnalysis}>✖ Clear All</button>
          </div>
        </div>
      {/if}

      <!-- Audit -->
      {#if activePrimedSection === "audit"}
        <div class="border rounded p-4 space-y-4">
          <h3 class="font-semibold text-lg">
            Audit
            <Tooltip text={getDesc(descriptions, "primed.sections.audit")} />
          </h3>
          <p class="text-sm text-gray-600 dark:text-gray-300">
            Use this section after generating a prompt to critique, refine, or evaluate confidence.
          </p>

          <div class="flex flex-wrap gap-2">
            {#each ["Auto-Critique", "Auto-Refine", "Confidence"] as option}
              <button
                type="button"
                class="px-3 py-1.5 rounded text-sm border transition-colors
                  {selectedAuditOptions.includes(option)
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-gray-800 border-gray-300 hover:bg-gray-100'}"
                on:click={() => toggleAuditOption(option)}
                >
                {option}
              </button>
            {/each}
          </div>

          {#if isAutoCritiqueActive}
            <div class="mt-3 border-t pt-3 space-y-3">
              <h4 class="font-semibold">
                Critique Details
                <Tooltip text={getDesc(descriptions, "primed.audit.toggles")} />
              </h4>
              <label class="block text-sm font-semibold mb-1">
                On which output?
                <Tooltip text={getDesc(descriptions, "primed.audit.autoCritique.output")} />
              </label>
              <input class="border p-2 rounded w-full" placeholder="e.g., Final report, summary section, etc." bind:value={critiqueOutput} />

              <label class="block text-sm font-semibold mb-1">
                Type of Criticism
                <Tooltip text={getDesc(descriptions, "primed.audit.autoCritique.type")} />
              </label>
              <input class="border p-2 rounded w-full" placeholder="e.g., Logical, Structural, Emotional, Factual accuracy" bind:value={critiqueType} />

              <label class="block text-sm font-semibold mb-1">
                Output wanted from Criticism
                <Tooltip text={getDesc(descriptions, "primed.audit.autoCritique.goal")} />
              </label>
              <input class="border p-2 rounded w-full" placeholder="e.g., Improved clarity, corrected argument" bind:value={critiqueGoal} />
            </div>
          {/if}

          {#if isAutoRefineActive}
            <div class="mt-3 border-t pt-3 space-y-3">
              <h4 class="font-semibold">
                Refinement Details
                <Tooltip text={getDesc(descriptions, "primed.audit.toggles")} />
              </h4>
              <label class="block text-sm font-semibold mb-1">
                Initial Output
                <Tooltip text={getDesc(descriptions, "primed.audit.autoRefine.initial")} />
              </label>
              <input class="border p-2 rounded w-full" placeholder="e.g., Draft summary paragraph" bind:value={refineInitial} />

              <label class="block text-sm font-semibold mb-1">
                Type of Refinement
                <Tooltip text={getDesc(descriptions, "primed.audit.autoRefine.type")} />
              </label>
              <input class="border p-2 rounded w-full" placeholder="e.g., Grammar polish, Logic tightening" bind:value={refineType} />

              <label class="block text-sm font-semibold mb-1">
                Refined Output
                <Tooltip text={getDesc(descriptions, "primed.audit.autoRefine.result")} />
              </label>
              <input class="border p-2 rounded w-full" placeholder="e.g., Polished summary" bind:value={refineOutput} />
            </div>
          {/if}

          {#if isConfidenceActive}
            <div class="mt-3 border-t pt-3 space-y-2">
              <h4 class="font-semibold">
                Confidence Activated
                <Tooltip text={getDesc(descriptions, "primed.audit.confidence")} />
              </h4>
              <p class="text-sm text-gray-600 dark:text-gray-400">Confidence mode is enabled. No additional inputs are required.</p>
            </div>
          {/if}
        </div>
      {/if}
    </div>
  {/if}

  <!-- ====================== ALWAYS VISIBLE: Generate + Reset + Output ================= -->
  <div class="space-y-3 pt-4 border-t border-gray-300 dark:border-gray-700 mt-6">
    <div class="flex justify-center gap-3">
      <button class="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700" on:click={generatePrompt}>
        Generate
        <Tooltip text={getDesc(descriptions, "output.generate")} />
      </button>

      <button class="bg-gray-300 dark:bg-gray-700 text-gray-900 dark:text-gray-100 px-4 py-2 rounded hover:bg-gray-400 dark:hover:bg-gray-600 text-sm font-semibold" on:click={resetCurrentTab} title="Reset all fields on this page">
        Reset
        <Tooltip text={getDesc(descriptions, "output.reset")} />
      </button>
    </div>

    {#if generated && output}
      <div class="bg-gray-50 dark:bg-gray-800 border rounded p-3 max-h-72 overflow-auto">
        <div class="flex justify-between items-center mb-2">
          <h2 class="font-semibold">
            Generated Prompt
            <Tooltip text={getDesc(descriptions, "output.panel")} />
          </h2>
          <button class="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600" on:click={copyPrompt}>Copy</button>
        </div>
        <pre class="whitespace-pre-wrap text-sm">{output.prompt}</pre>
      </div>
    {/if}
  </div>
</div>

<style>
  input, select { width: 100%; }
</style>
