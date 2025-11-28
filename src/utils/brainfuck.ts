export type MemoryState = {
  bytes: number[];
  index: number;
};

export type ProgramFunction = {
  name: string;
  code: string;
  breakpoints: number[];
};

export type ProgramStackFrame = {
  name: string;
  point: number;
};

export type ProgramState = {
  memory: MemoryState;

  stack: ProgramStackFrame[];

  stdin: string;
  stdout: string;
};

export function emptyProgramState(stdin: string): ProgramState {
  return {
    memory: { bytes: [0], index: 0 },
    stack: [{ name: "main", point: 0 }],
    stdin,
    stdout: "",
  };
}

export function emptyProgramFunction(): ProgramFunction {
  return { name: "", code: "", breakpoints: [] };
}

const isBfChar = (char: string) => "<>[]-+,.{".includes(char);

function nextBfChar(code: string, pos: number): number {
  while (pos < code.length && !isBfChar(code[pos])) {
    pos += 1;
  }
  return pos;
}

function searchBrackets(program: string, pos: number, backward: boolean): number | null {
  const openChar = backward ? "]" : "[";
  const closeChar = backward ? "[" : "]";
  const step = backward ? -1 : 1;
  const limit = backward ? -1 : program.length;

  pos += step;
  let level = 0;
  while (pos !== limit) {
    if (program[pos] === openChar) {
      level += 1;
    } else if (program[pos] === closeChar) {
      if (level === 0) return pos;
      level -= 1;
    }

    pos += step;
  }
  return null;
}

const globalFunctionCallRegexp = /{([a-zA-Z0-9<>_-]+)}/g;
const functionCallRegexp = /{([a-zA-Z0-9<>_-]+)}/;

type StepResult = string | undefined;
function stepProgram(program: ProgramFunction[], state: ProgramState): StepResult {
  // Get the frame from the top of the stack
  if (state.stack.length === 0) return;
  const frame = state.stack[state.stack.length - 1];

  // Fetch the function text
  const func = program.find((fn) => fn.name === frame.name);
  if (!func) return `Function ${frame.name} is undefined`;

  // If at the end of the current function
  if (frame.point >= func.code.length) {
    state.stack.pop();
    return;
  }

  // Jump to the next bf char if not on one
  const c = func.code[frame.point];
  if (!isBfChar(c)) {
    frame.point = nextBfChar(func.code, frame.point + 1);
    return;
  }

  if (c === "<") {
    if (state.memory.index === 0) return "Went past beginning of memory";
    state.memory.index -= 1;
    frame.point = nextBfChar(func.code, frame.point + 1);
  } else if (c === ">") {
    if (state.memory.index + 1 >= state.memory.bytes.length) state.memory.bytes.push(0);
    state.memory.index += 1;
    frame.point = nextBfChar(func.code, frame.point + 1);
    if (state.memory.index >= 1000) return "Went past 1000";
  } else if (c === "+") {
    state.memory.bytes[state.memory.index] += 1;
    state.memory.bytes[state.memory.index] %= 256;
    frame.point = nextBfChar(func.code, frame.point + 1);
  } else if (c === "-") {
    state.memory.bytes[state.memory.index] += 255;
    state.memory.bytes[state.memory.index] %= 256;
    frame.point = nextBfChar(func.code, frame.point + 1);
  } else if (c === "[") {
    if (state.memory.bytes[state.memory.index] === 0) {
      const searchForward = searchBrackets(func.code, frame.point, false);
      if (searchForward === null) return "Unmatched open bracket";
      frame.point = searchForward;
    } else {
      frame.point = nextBfChar(func.code, frame.point + 1);
    }
  } else if (c === "]") {
    if (state.memory.bytes[state.memory.index] === 0) {
      frame.point = nextBfChar(func.code, frame.point + 1);
    } else {
      const searchBack = searchBrackets(func.code, frame.point, true);
      if (searchBack === null) return "Unmatched close bracket";
      frame.point = searchBack;
    }
  } else if (c === ".") {
    state.stdout += String.fromCharCode(state.memory.bytes[state.memory.index]);
    frame.point = nextBfChar(func.code, frame.point + 1);
  } else if (c === ",") {
    state.memory.bytes[state.memory.index] = state.stdin ? state.stdin.charCodeAt(0) : 0;
    state.stdin = state.stdin.substring(1);
    frame.point = nextBfChar(func.code, frame.point + 1);
  } else if (c === "{") {
    const matches = func.code.slice(frame.point).match(functionCallRegexp);
    if (!matches) return "Unclosed variable name";
    const newFuncName = matches[1];
    // Jump to close curly brace
    frame.point += newFuncName.length + 1;

    if (state.stack.find(({ name }) => name === newFuncName)) {
      return "Recursion is not allowed";
    }

    const newFunction = program.find(({ name }) => name === newFuncName);
    if (!newFunction) return `Function ${newFuncName} is undefined`;
    state.stack.push({
      name: newFuncName,
      point: nextBfChar(newFunction.code, 0),
    });
  }
}

export function runProgram(
  program: ProgramFunction[],
  state: ProgramState,
  over: boolean = true,
  maxSteps: number = 10_000,
) {
  let targetChar: number | null = null;
  const initialFrame = state.stack.at(-1);

  const code = program.find((fn) => fn.name === initialFrame?.name)?.code;
  if (over && code && initialFrame) {
    if (code[initialFrame.point] === "{") {
      targetChar = initialFrame.point + 2;
    } else if (code[initialFrame.point] === "[") {
      targetChar = searchBrackets(code, initialFrame.point, false);
      if (targetChar !== null) targetChar += 1;
    }
  }

  let result: string | undefined;
  for (let count = 0; count < maxSteps; count++) {
    result = stepProgram(program, state);

    if (result) {
      state.stdout += (state.stdout ? "\n" : "") + result;
      return;
    }

    if (state.stack.length === 0) {
      return;
    }

    if (
      over &&
      targetChar === null &&
      code &&
      "{[]}".includes(code[state.stack.at(-1)?.point ?? -1])
    ) {
      return;
    }
    if (
      over &&
      targetChar !== null &&
      state.stack.at(-1)?.name === initialFrame?.name &&
      state.stack.at(-1)!.point >= targetChar
    ) {
      return;
    }

    // If at a breakpoint
    const frame = state.stack.at(-1);
    if (frame) {
      const bps = program.find(({ name }) => name === frame.name)?.breakpoints;
      if (!over && bps && bps.includes(frame.point)) {
        return;
      }
    }
  }
}

export function generateRawProgram(
  program: ProgramFunction[],
  funcName: string,
  stack: string[],
): string {
  if (stack.includes(funcName)) throw new Error(`Recursive call of function ${funcName}: ${stack}`);

  const func = program.find((f) => f.name === funcName);
  if (!func) throw new Error(`Function ${funcName} does not exist: ${stack}`);

  return func.code
    .replace(globalFunctionCallRegexp, (s) =>
      generateRawProgram(program, s.substring(1, s.length - 1), [...stack, funcName]),
    )
    .replace(/[^\][<>,.+-]*/g, "");
}
