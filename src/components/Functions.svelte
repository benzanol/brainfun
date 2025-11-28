<script lang="ts">
  import { type ProgramFunction, type ProgramState } from "../utils/brainfuck";
  import { moveArrayItem } from "../utils/utils";
  import Accordion from "./Accordion.svelte";
  import CodeInput from "./CodeInput.svelte";
  import Grabber from "./Grabber.svelte";


  export let program: ProgramFunction[];
  export let state: ProgramState;


  function deleteFunction(e: Event, func: ProgramFunction) {
    e.stopPropagation();
    program = program.filter((f) => f !== func);
  }

  function moveFn(start: number, end: number) {
    program = moveArrayItem([...program], start+1, end+1);
  }
</script>

<style>
  .function {
    border: 1px solid gray;
    background-color: #f4f4f4;
    border-radius: 0.5em;
    padding: 0.2em;
    margin: 0.5em 0;
    flex: 1;
  }

  .function-summary {
    padding: 0.3rem 0;
    cursor: pointer;
  }

  .function-name {
    font-size: 1.1em;
    font-family: monospace;
    cursor: pointer;
    display: inline-block;
    background: #fff;
  }

  .function-name[contenteditable] {
    cursor: text;
    min-width: 1rem;
    padding: 0.1rem;
  }

  .empty-name {
    border: 1px solid darkgray;
  }

  .point-function {
    /* border: 2px solid green; */
    color: green;
  }

  .row {
    display: flex;
    align-items: center;
    gap: 8px;
  }
</style>



<!-- Main Function -->
<Accordion open>
  <div slot="head" class="function-summary">
    <div class="function-name" class:point-function={state.stack.at(-1)?.name === "main"}>
      Main Procedure
    </div>
  </div>
  <div class="function-content">
    <CodeInput bind:func={program[0]} bind:state={state} />
  </div>
  <br/>
</Accordion>

<!-- Functions -->
<div class="drag-container">
  {#each program.slice(1) as func}
    <div class="row">
      <Grabber fn={moveFn} />
        <div class="function">
          <Accordion>
            <div slot="head" class="function-summary">
              <button class="icon-button trash" on:click={(e) => deleteFunction(e, func)}>×</button>
              <div contenteditable spellcheck={false} class="function-name"
                   class:empty-name={func.name.trim() === ""}
                   class:point-function={state.stack.at(-1)?.name === func.name}
                   bind:textContent={func.name}
                   on:click={(e) => e.stopImmediatePropagation()}
                >
              </div>
            </div>

            <CodeInput bind:func={func} bind:state={state} />
          </Accordion>
        </div>
    </div>
  {/each}
</div>
