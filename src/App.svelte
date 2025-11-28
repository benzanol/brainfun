<script lang="ts">
  import Functions from "./components/Functions.svelte";
  import Info from "./components/Info.svelte";
  import MemoryLayout from "./components/MemoryLayout.svelte";
  import { emptyProgramState, type ProgramFunction, runProgram, generateRawProgram, emptyProgramFunction } from "./utils/brainfuck";
  import { localStorageOr } from "./utils/utils";
  import { initialInput, initialProgram } from "./initialProgram";
  import { ChevronRight, ChevronsRight, Play, RotateCcw } from "lucide-svelte";
  let size = 20;


  let program = localStorageOr<ProgramFunction[]>("program", initialProgram());

  $: localStorage.setItem("program", JSON.stringify(program));
  $: rawProgram = (() => {
    try {
      return generateRawProgram(program, "main", []);
    } catch (e: any) {
      return e.toString();
    }
  })();

  let fullStdin = localStorage.getItem("stdin") ?? initialInput();
  $: localStorage.setItem("stdin", fullStdin);

  let state = emptyProgramState(fullStdin);

  function doSteps(maxSteps?: number, over?: boolean) {
    runProgram(program, state, over ?? false, maxSteps);
    state = state;
  }

  function clearBreakpoints() {
    for (let i = 0; i < program.length; i++) {
      program[i].breakpoints = [];
    }
  }

  function addFunction() {
    program.splice(1, 0, emptyProgramFunction());
    program = program;
  }

  function stateHash(): number {
    const str = JSON.stringify(state);
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash * 31 + str.charCodeAt(i)) | 0;
    }
    return hash >>> 0; // make it unsigned
  }
</script>

<style>
  textarea {
    border: 1px solid gray;
    min-height: 1.5rem;
    width: 80%;
    padding: 0.3rem;
    resize: vertical;
    color: black;
    font-size: 1.1em;
  }


  grid-root {
    height: 100vh;
    width: 100vw;

    display: flex;
    justify-content: stretch;
  }

  grid-child {
    padding: 1rem;
    overflow-y: auto;
  }

  .functions-column {
    width: calc(100vw * 0.4);
    overflow-x: hidden;
  }

  .memory-column {
    width: calc(100vw * 0.6);
    overflow-x: scroll;
  }

  .step-buttons {
    margin-bottom: 0.3rem;
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .step-buttons>button {
    height: 35px;
  }
  .step-buttons>button.icon {
    padding-top: 2px;
    padding-bottom: 0;
  }
  .step-buttons>button.icon>* {
    margin-top: auto;
    margin-bottom: auto;
  }
</style>

<main>
  <Info />

  <grid-root>
    <grid-child class="functions-column">
      <Functions bind:program={program} bind:state={state} />
      <button on:click={addFunction}>Add Procedure</button>
    </grid-child>

    <grid-child class="memory-column">
      <div class="step-buttons">
        <button title="Reset program state" class="icon" on:click={() => { state = emptyProgramState(fullStdin) }}>
          <RotateCcw {size} />
        </button>
        <button title="Continue the program until completion or a breakpoint" class="icon" on:click={() => doSteps(100_000)}>
          <Play {size} />
        </button>
        <button title="Take one step"  class="icon" on:click={() => doSteps(1)}><ChevronRight {size} /></button>
        <button title="'Step over' the current block" class="icon" on:click={() => doSteps(100_000, true)}>
          <ChevronsRight {size} />
        </button>
        <!-- <button on:click={() => doSteps(1_000_000_000)}>⭆</button> -->
        <button title="Clear breakpoints from all procedures" on:click={clearBreakpoints}>Clear Breakpoints</button>
      </div>

      {#key stateHash()}
      <MemoryLayout bind:memory={state.memory} />
      {/key}

      <br/><br/>

      <div>Input</div>
      <div><textarea rows="7" bind:value={fullStdin} /></div>
      <br/>

      <div>Output</div>
      <div><textarea rows="3" disabled value={state.stdout} /></div>
      <br/>

      <div>Raw Program</div>
      <div><textarea rows="3" disabled value={rawProgram} /></div>
      <br/>
    </grid-child>

  </grid-root>
</main>
