<script lang="ts">
  import type { MemoryCategory } from "../types";
  import type { MemoryState } from "../utils/brainfuck";
  import { range } from "../utils/utils";

  export let memory: MemoryState;
  export let start: number;
  export let length: number;

  const rowSize = 32;

  function setByte(idx: number, str: string) {
    const num = str === "" ? NaN : +str;

    if (!isFinite(num) || num < 0 || num > 255) {
      memory = memory;
      return;
    }

    while (memory.bytes.length <= idx) {
      memory.bytes.push(0);
    }
    memory.bytes[idx] = num;
  }

  function onClick(e: Event, idx: number) {
    e.preventDefault();
    e.stopPropagation();
    if (e.shiftKey) {
      memory.index = idx;
    } else {
      e.currentTarget.focus();
    }
  }

    function chunk(array, size) {
        const result = [];
        for (let i = 0; i < array.length; i += size) {
            result.push(array.slice(i, i + size));
        }
        return result;
    }
    let cells = Array.from({ length }, (_, i) => start + i);
    let rows = chunk(cells, 20);
</script>

<style>
  .cell {
    background: white;
    border: 1px solid black;
    padding: 0 0.3rem;
    text-align: center;
    cursor: default;
    font-family: monospace;
    font-size: 1.05em;
    color: #444;
  }

  .marker-cell { border-color: #246; }
  .current-cell { background-color: lime; }

  .range {
    padding: 0 0.2rem;
    text-align: center;
    font-family: monospace;
    min-width: 80px;
  }
</style>

<div class="range">{ length ? `(${start+1}-${start + length})` : "(none)"}</div>
<table>
    {#each rows as row}
        <tr>
            {#each row as idx}
              {#key memory}
                <td
                    contenteditable
                    class="cell"
                    class:marker-cell={idx % 2 === 1}
                    class:current-cell={idx === memory.index}
                    on:mousedown={(e) => onClick(e, idx)}
                    on:focus={(e) => { e.currentTarget.innerText = ""; }}
                    on:blur={(e) => { setByte(idx, e.currentTarget.innerText); }}
                >
                    {memory.bytes[idx] ?? "-"}
                </td>
                {/key}
            {/each}
        </tr>
    {/each}
</table>
