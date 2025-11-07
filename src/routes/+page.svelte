  <script lang="ts">
  import { assemblePrompt25Z, type PGF25ZInput, type PGF25ZOutput } from "$lib/pgf25z";
  
  let input: PGF25ZInput = {
    task: "",
    context: "",
    goal: "",
    audience: "",
    format: "",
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
    notes: ""
  };

  let output: PGF25ZOutput | null = null;
  let generated = false;
  let timer: any = null;

  // temporary arrays for dynamic entry
  let newExampleInput = "";
  let newExampleOutput = "";
  let newExampleNotes = "";
  let newKnowledgeItem = "";

  function addExample() {
    if (newExampleInput && newExampleOutput) {
      input.examples_few_shot = [
        ...(input.examples_few_shot || []),
        { input: newExampleInput, output: newExampleOutput, notes: newExampleNotes }
      ];
      newExampleInput = newExampleOutput = newExampleNotes = "";
    }
  }

  function removeExample(i: number) {
    input.examples_few_shot = input.examples_few_shot?.filter((_, idx) => idx !== i) || [];
  }

  function addKnowledge() {
    if (newKnowledgeItem.trim() !== "") {
      input.knowledge_inputs = [
        ...(input.knowledge_inputs || []),
        newKnowledgeItem.trim()
      ];
      newKnowledgeItem = "";
    }
  }

  function removeKnowledge(i: number) {
    input.knowledge_inputs = input.knowledge_inputs?.filter((_, idx) => idx !== i) || [];
  }

  function copyPrompt() {
    if (output?.prompt) {
      navigator.clipboard.writeText(output.prompt);
      alert("Prompt copied!");
    }
  }

  function generatePrompt() {
    output = assemblePrompt25Z(input);
    generated = true;

    clearTimeout(timer);
    timer = setTimeout(() => {
      generated = false;
      output = null;
    }, 20000); // 20 seconds before auto-clear
  }
</script>

<div class="p-6 max-w-4xl mx-auto space-y-4">
  <h1 class="text-2xl font-bold text-center mb-4">PGF-25Z Prompt Generator</h1>

  <!-- Basic fields -->
  <div class="grid gap-3">
    <input class="border p-2 rounded" placeholder="Task (required)" bind:value={input.task} />
    <input class="border p-2 rounded" placeholder="Context" bind:value={input.context} />
    <input class="border p-2 rounded" placeholder="Goal" bind:value={input.goal} />
    <input class="border p-2 rounded" placeholder="Audience" bind:value={input.audience} />
    <input class="border p-2 rounded" placeholder="Format" bind:value={input.format} />
    <input class="border p-2 rounded" placeholder="Tone" bind:value={input.tone} />
    <input class="border p-2 rounded" placeholder="Length (e.g. 150 words)" bind:value={input.length} />
    <input class="border p-2 rounded" placeholder="Role" bind:value={input.role} />
    <input class="border p-2 rounded" placeholder="Domain" bind:value={input.domain} />
    <input class="border p-2 rounded" placeholder="Directional Focus" bind:value={input.directional_focus} />
  </div>

  <!-- Select controls -->
  <div class="grid grid-cols-3 gap-3 mt-3">
    <select class="border p-2 rounded" bind:value={input.reasoning_mode}>
      <option value={null}>Reasoning Mode</option>
      <option value="zero-shot">Zero-shot</option>
      <option value="stepwise">Stepwise</option>
      <option value="few-shot">Few-shot</option>
      <option value="simulation">Simulation</option>
    </select>

    <select class="border p-2 rounded" bind:value={input.temperature}>
      <option value={null}>Temperature</option>
      <option value="low">Low (Precise)</option>
      <option value="mid">Mid (Balanced)</option>
      <option value="high">High (Divergent)</option>
    </select>

    <select class="border p-2 rounded" bind:value={input.need_self_refine}>
      <option value="off">Self-Refine Off</option>
      <option value="on">Self-Refine On</option>
      <option value="auto">Auto</option>
    </select>
  </div>

  <!-- Numeric + text advanced -->
  <div class="grid grid-cols-2 gap-3 mt-3">
    <input
      type="number"
      class="border p-2 rounded"
      placeholder="Variants (e.g. 1-5)"
      bind:value={input.variants}
      min="1"
    />
    <input
      class="border p-2 rounded"
      placeholder="Revision Constraints"
      bind:value={input.revision_constraints}
    />
  </div>

  <!-- Knowledge inputs -->
  <div class="mt-4 border rounded p-3 bg-gray-50">
    <h3 class="font-semibold mb-2">Knowledge Inputs</h3>
    <div class="flex gap-2">
      <input class="flex-1 border p-2 rounded" placeholder="Add source (e.g. survey.csv)" bind:value={newKnowledgeItem} />
      <button class="bg-blue-600 text-white px-3 rounded" on:click={addKnowledge}>Add</button>
    </div>
    <ul class="list-disc ml-5 mt-2 text-sm">
      {#each input.knowledge_inputs as k, i}
        <li>{k} <button class="text-red-500 ml-2" on:click={() => removeKnowledge(i)}>x</button></li>
      {/each}
    </ul>
  </div>

  <!-- Few-shot examples -->
  <div class="mt-4 border rounded p-3 bg-gray-50">
    <h3 class="font-semibold mb-2">Few-Shot Examples</h3>
    <div class="grid grid-cols-3 gap-2">
      <input class="border p-2 rounded" placeholder="Example Input" bind:value={newExampleInput} />
      <input class="border p-2 rounded" placeholder="Example Output" bind:value={newExampleOutput} />
      <input class="border p-2 rounded" placeholder="Notes (optional)" bind:value={newExampleNotes} />
    </div>
    <button class="bg-blue-600 text-white px-3 py-1 mt-2 rounded" on:click={addExample}>Add Example</button>
    <ul class="list-decimal ml-5 mt-2 text-sm">
      {#each input.examples_few_shot as ex, i}
        <li>
          Input: {ex.input} | Output: {ex.output} {ex.notes ? `(Notes: ${ex.notes})` : ""}
          <button class="text-red-500 ml-2" on:click={() => removeExample(i)}>x</button>
        </li>
      {/each}
    </ul>
  </div>

  <!-- Reverse prompt target -->
  <div class="mt-4">
    <input class="border p-2 rounded w-full" placeholder="Reverse Prompt Target (optional)" bind:value={input.reverse_prompt_target} />
  </div>

  <!-- Generate -->
  <div class="flex justify-center mt-4">
    <button
      class="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700"
      on:click={generatePrompt}
      disabled={!input.task.trim()}
    >
      Generate
    </button>
  </div>

  <!-- Output -->
  {#if generated && output}
    <div class="mt-6 bg-gray-50 border rounded p-4 overflow-auto">
      <h2 class="font-semibold mb-2">Generated Prompt</h2>
      <button class="bg-blue-500 text-white px-3 py-1 rounded mb-2" on:click={copyPrompt}>
  Copy Prompt
</button>

      <pre class="whitespace-pre-wrap text-sm">{output.prompt}</pre>

      <h3 class="font-semibold mt-4">Audit</h3>
      <p class="text-sm text-gray-700">Lessons Included: {output.audit.lessons_included.join(", ")}</p>
      <p class="text-sm text-gray-700">Sections Included: {output.audit.sections_included.join(", ")}</p>
    </div>
  {/if}
</div>

<style>
  input,
  select {
    width: 100%;
  }
</style>
