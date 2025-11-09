<script lang="ts">
  export let text = "";
  export let hoverDelay = 500;     // half-second hover delay for desktop
  export let tapDuration = 3000;   // visible for 3s on touch

  let visible = false;
  let hoverTimer: any;
  let tapTimer: any;

  // --- Hover logic (desktop) ---
  function startHover() {
    hoverTimer = setTimeout(() => (visible = true), hoverDelay);
  }
  function endHover() {
    clearTimeout(hoverTimer);
    visible = false;
  }

  // --- Tap logic (mobile / touch) ---
  function toggleTap() {
    if (visible) {
      clearTimeout(tapTimer);
      visible = false;
    } else {
      visible = true;
      tapTimer = setTimeout(() => (visible = false), tapDuration);
    }
  }
</script>

<style>
  .tooltip {
    @apply absolute bg-gray-800 text-white text-xs rounded px-2 py-1 shadow-lg z-50 w-56 leading-snug;
  }
</style>

<!-- Wrapper: hover works on the entire label area -->
<span
  class="relative ml-1 inline-flex items-center gap-1 align-middle select-none"
  on:mouseenter={startHover}
  on:mouseleave={endHover}
>
  <!-- Always-visible question mark (for tap / click) -->
  <span
    class="text-blue-500 cursor-pointer text-sm"
    on:click={toggleTap}
  >
    ?
  </span>

  {#if visible}
    <div class="tooltip mt-1 transition-opacity duration-200">
      {text}
    </div>
  {/if}
</span>
