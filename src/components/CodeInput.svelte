<script lang="ts">
  import type { ProgramFunction, ProgramState } from "../utils/brainfuck";
  import { range } from "../utils/utils";


  export let func: ProgramFunction;

  export let state: ProgramState;
  $: frameIdx = state.stack.findIndex(f => f.name === func.name);
  $: point = frameIdx === -1 ? null : state.stack[frameIdx].point;


  let codeDiv: HTMLDivElement;


  function onClick(event: MouseEvent, index: number) {
    if (event.shiftKey) {
      moveCursorToCell(event, index);
    } else if (event.ctrlKey) {
      addBreakpointToCell(event, index);
    }
  }

  function addBreakpointToCell(event: Event, charIndex: number) {
      event.preventDefault();
      codeDiv.blur();

      const bpIndex = func.breakpoints.indexOf(charIndex);
      if (bpIndex === -1) {
          func.breakpoints.push(charIndex);
      } else {
          func.breakpoints.splice(bpIndex, 1);
      }
      func.breakpoints = func.breakpoints;
  }

  function moveCursorToCell(event: Event, newPoint: number) {
      event.preventDefault();
      codeDiv.blur();
      window!.getSelection()!.empty();

      if (frameIdx === -1) {
          state.stack.push({
              name: func.name,
              point: newPoint,
          });
          state = state;
      } else {
          state.stack[frameIdx].point = newPoint;
      }
  }

  function charClasses(charIdx: number, func: ProgramFunction, pos: number | null): string {
      return [
          "char",
          charIdx === pos && "point-char",
          func.breakpoints.includes(charIdx) && "breakpoint-char",
          "<>".includes(func.code[charIdx]) && "move-char",
          "+-,.".includes(func.code[charIdx]) && "bf-char",
          "[]".includes(func.code[charIdx]) && "while-char",
          func.code.slice(charIdx).match(/^{?[a-zA-Z0-9<>_-]*}/) && "func-name-char",
          func.code[charIdx] === "|" && "indent-char",
      ].filter(c => c).join(" ");
  }

  </script>

<style>
  .characters {
    width: 90%;
    min-height: 1rem;
    border: 1px solid gray;
    padding: 0.2rem 0.2rem;
    margin: 0 0.4rem 0.8rem;

    font-family: monospace;
    font-size: 0.75rem;

    white-space: pre-line;
    display: inline-block;
    cursor: default;
    background: white;
  }

  .char { color: #7F7F7F; }
  .breakpoint-char { background: gold; }
  .point-char { outline: 2px solid #008B00; }
  .move-char { color: #CB3030; }
  .bf-char { color: #8F69dE; }
  .while-char { color: green; }
  .func-name-char { color: #5475cD; }
  .indent-char { color: dimgray; }

</style>


{#key func.code}
<div contenteditable spellcheck={false} class="characters"
     bind:this={codeDiv}
     on:blur={((e) => { func.code = e.currentTarget.textContent ?? ""; })}
  >
  {#each range(func.code.length) as idx}
    <span class={charClasses(idx, func, point)}
          on:click={(e) => onClick(e, idx)}
      >{
      func.code[idx]
      }</span>
    {/each}
  </div>
{/key}
