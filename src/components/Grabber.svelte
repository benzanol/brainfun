<script lang="ts">
    import { onMount } from "svelte";
    import { createGrabber, type OnDragFunc } from "../utils/dragAndDrop";

  export let fn: OnDragFunc;

  let root: HTMLElement | null = null;
  onMount(() => root!.prepend(createGrabber(fn)));
</script>

<span bind:this={root}></span>
