<script>
  import { Info } from "lucide-svelte";
  let showInfo = !localStorage.getItem("hasVisited");
  if (showInfo) {
    localStorage.setItem("hasVisited", "true");
  }

</script>

<style>
  .icon-btn {
    position: absolute;
    top: 1rem;
    right: 1rem;
    background: #1e90ff;
    border: none;
    color: white;
    cursor: pointer;
    padding: 0.4rem;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .icon-btn:hover {
    background: #0057df;
  }

  .backdrop {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
  }

  .popup {
    background: white;
    padding: 1.5rem;
    overflow: auto;
    width: 50%;
    max-height: 80%;
    height: fit-content;
    line-height: 1.4;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
    z-index: 1001;
    font-size: 17px;

    display: flex;
    flex-direction: column;
    gap: 0;
  }
  .popup>p {
    margin: 8px 0;
  }

  .popup > :not(p) {
    align-self: center;
  }

  button {
    cursor: pointer;
  }
</style>

<button class="icon-btn" on:click={() => (showInfo = true)}>
  <Info size={30} />
</button>

{#if showInfo}
  <div class="backdrop" on:click={() => (showInfo = false)}>
    <div class="popup" on:click|stopPropagation>
      <h3>Brainfun - A BrainF*ck Playground</h3>
      <p>
        On the left side of the screen, you can define multiple BrainF*ck "Procedures".
        You can invoke a procedure by adding {"{PROCEDURE-NAME}"} to the main procedure, or to other procedures.
        This is the equivalent to the content of one procedure being directly inserted into the other.
      </p>
      <p>
        You can control+click on a character in a procedure to insert a breakpoint.
        The breakpoint is indicated with a gold background.
        A breakpoint can be removed by control+clicking it again, or by pressing the Clear Breakpoints button.
      </p>
      <p>
        You can shift+click on a character in a procedure while the program is executing to move the instruction pointer to that character.
      </p>
      <p>
        The right side of the screen is the execution panel.
        The top row has buttons for reset/play/step/step over, and clearing breakpoints
      </p>
      <p>
        Below the execution buttons is the program memory.
        Brainf*ck single-tape memory makes it hard to visualize what each byte represents.
        To solve this, you can assign labels to regions of memory, allowing easy visualization of what each byte represents.
        If the program uses memory beyond the regions you define, it will be lumped into a "Rest" label.
      </p>
      <p>
        Below the program memory is a textarea in which you can specify input values for the program to use.
        If no values are specified, it will default to zero.
        Keep in mind that if you modify the input, you may need to restart execution for it to be recognized.
      </p>
      <p>
        Below the input is a textbox showing the output of the program.
        Below that is a textbox showing the raw BrainF*ck instructions, for easy copy-pasting to another interpreter.
      </p>
      <button on:click={() => (showInfo = false)}>Close</button>
    </div>
  </div>
{/if}
