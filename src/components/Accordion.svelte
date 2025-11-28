<script lang="ts">
  import { onMount } from "svelte";
  import { quadInOut } from "svelte/easing";
  import { tweened } from "svelte/motion";


  export let duration = 300;
  export let open = false;


  let body: HTMLElement;


  let height: number | null = null;
  let animationHeight = tweened(open ? null : 0, {
      duration,
      easing: quadInOut,
  });
  $: height = $animationHeight;


  function setFullHeight() {
      animationHeight.set(body.getBoundingClientRect().height);
      setTimeout(() => { if (open) height = null; }, duration + 100);
  }

  if (open) onMount(setFullHeight);


  function toggleAccordion() {
      open = !open;
      if (open) setFullHeight();
      else {
          animationHeight.set(body.getBoundingClientRect().height, { duration: 0 });
          animationHeight.set(0)
      };
  }
</script>

<style>
  .accordion {
    overflow: hidden;
  }
</style>

<div class="accordion" class:closed={!open} class:open={open}>
  <div on:click={toggleAccordion}>
    <slot name="head" />
  </div>
  <div style={height === null ? "" : `max-height:${height}px`}>
    <div bind:this={body}>
      <slot />
    </div>
  </div>
</div>
