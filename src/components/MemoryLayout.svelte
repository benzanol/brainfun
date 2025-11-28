<script lang="ts">
  import type { MemoryCategory } from "../types";
  import type { MemoryState } from "../utils/brainfuck";
  import { localStorageOr, moveArrayItem } from "../utils/utils";
  import Grabber from "./Grabber.svelte";
  import MemoryCells from "./MemoryCells.svelte";
  import { initialMemoryCategories } from "../initialProgram.ts";


  export let memory: MemoryState;


  let categories: MemoryCategory[] = localStorageOr("categories", initialMemoryCategories());
  $: localStorage.setItem("categories", JSON.stringify(categories));
  $: [categoryStarts, startOfRest] = calculateCategoryStarts(categories);

  function addCategory() {
    categories.push({ length: 1 });
    categories = categories;
  }

  function deleteCategory(deleteIdx: number) {
    categories = categories.filter((_, idx) => idx !== deleteIdx);
  }

  function moveCategory(start: number, end: number) {
    categories = moveArrayItem(categories, start, end);
  }

  function calculateCategoryStarts(cats: MemoryCategory[]): [number[], number] {
    let indexSofar = 0;
    return [
      cats.map(c => {
        indexSofar += c.length;
        return indexSofar - c.length;
      }),
      indexSofar,
    ];
  }
</script>

<style>
  .length-input {
    width: 2rem;
  }

  .name-input {
    width: 6rem;
  }

  input {
    font-family: monospace;
  }

  .rest-container {
    display: flex;
    margin-bottom: 0.8rem;
  }

  .category-card {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px;
    padding-right: 32px;
    margin: 4px;
    border-radius: 4px;
    background-color: #f4f4f4;
    border: 1px solid gray;
    white-space: nowrap;
  }
  .category-card>* {
    flex-shrink: 0;
  }

  .before-cells {
    min-width: 180px;
  }
</style>


<table>
  <tbody class="drag-container">
    {#each categories as category, idx}
      <tr>
        <td>
          <Grabber fn={(start, end) => moveCategory(start, end)} />
        </td>
        <td>
          <div class="category-card">
            <div class="before-cells">
              <button class="icon-button" on:click={() => deleteCategory(idx)}>×</button>
              <input class="name-input" bind:value={category.name} />

              <input class="length-input"
                     value={category.length}
                     on:blur={(e) => { category.length = +e.currentTarget.value || 0; }} />
            </div>

            {#key [idx, category.length]}
            <MemoryCells bind:memory={memory} start={categoryStarts[idx]} length={category.length} />
            {/key}
          </div>
        </td>
      </tr>
    {/each}

{#if memory.bytes.length > startOfRest}
  <tr>
    <td>
    </td>
    <td>
      <div class="category-card rest-container">
        <div class="before-cells">
          Rest
        </div>
        <MemoryCells bind:memory={memory} start={startOfRest}
                     length={Math.max(1, memory.bytes.length - startOfRest)}
                     />
      </div>
    </td>
  </tr>
{/if}

  </tbody>
</table>


<button class="add-category" on:click={addCategory}>Add Category</button>
