import type { MemoryCategory } from "./types";
import type { ProgramFunction } from "./utils/brainfuck";

const PROCEDURES = {
  main: `A simple program to read 2 numbers from stdin and print their sum

>>            Move past the padding
{ReadNumber}  Read Number 1
>>{16>}       Move to the start of Number 2
{ReadNumber}  Read Number 2
>-<           Add a 255 to indicate the start of Number 2
{16<}<<       Move back to the start of Number 1
{Add}         Add Number 2 to Number 1
{PrintNumber} Print the resulting sum`,
  "16>": ">>>>>>>>>>>>>>>>",
  "16<": "<<<<<<<<<<<<<<<<",
  ">>": `Traverse forwards until 255 is reached (in an even numbered cell)
+[->>+]-`,
  "<<": `Traverse backwards until 255 is reached (in an even numbered cell)
+[-<<+]-`,
  ">>1": `Traverse forwards until 1 is reached (in an even numbered cell)
-[+>>-]+`,
  "<<1": `Traverse backwards until 1 is reached (in an even numbered cell)
-[+<<-]+`,

  ReadNumber: `Read an up to 8 digit number (FOLLOWED BY A NEWLINE) from stdin
If there is no input; set first cell to 255 and do nothing else
The format of the number is __D_D_D_D_D_D_D_D where _=0; and D is the digit of the number plus one
May mutate the one cell after; but only if the number is 8 digits

>, Read first digit to check if there is any input
[ Don't read if no input
----------
[ Don't read if newline
[->+<]> Copy c1 to c2
<-> Set 255
[>++++++[-<------>]<-> >,----------] Read digits
<+ Set indicator for last digit to 1
{<<}{16>}

-[+ While the 1 hasn't reached the last digit
| <<
| +[- Shift each until reaching the 255 indicating the first digit
| | [->>+<<] Shift the marker cell
| | <
| | [->>+<<] Shift the data cell
| | <
| +]- At cell 2
| >+< Add a padding 1
| {16>}
-]
{<<}+
<+> Increase cell 1 and end on cell 2 for compatibility
]
]
<- If end or newline; set to 255`,
  PrintNumber: `Expects a number in the same format as produced by ReadNumber

>>[ > ++++++++[-<++++++>] <-.+> ++++++++[-<------>] > ] <<[<<]`,
  Divide10: `Divide the current number (in a data cell) by 10
The current data cell becomes the remainder
The next left data cell becomes the quotient
Requires 1 right marker cell and 2 left marker cells to be 0 for scratch

m1 Q m2 ^R m3
> +++++ +++++ < m3=10
[ @R
| <+> preincrement m2
| ->- @m3
| [<<-] if not 0; decrement m2
| << if m3 was 0 then @m2 (1); else @m1 (0)
| [>> +++++ +++++ << -<+<] if m3 was 0; reset m3 to 10; shift quotient to Q; @m2
| >>> @R
]
m3 now stores negative remainder
>[-<->]< +++++ +++++
`,
  Add: `A number is a list of 1 to 10 in datacells and 0 in markers; then a 0 in datacell to indicate the end

Start 2 cells before num1
255 in marker before the second number
Clears num2 and sets num1 to num1 plus num2

^00 x0 ~~~ x0 00 ~~~ 0* y0 ~~~ y0 00

>+ 1= M before num1 digit
{>>}> @D of num2
>+< 1= M after num2 digit

00 x1 ~~~ x0 00 ~~~ 0* ^y1 ~~~ y0 00

Perform naive add
[ For each @D num2 digit
| - Real digit is 1 less than stored digit
| [ While @D digit
| | - Decrease num2 digit
| | <{<<1} @M before num1 digit
| | >+< Increase num1 digit
| | >>{>>1}< @D current digit of num2
| ]
| <{<<1}->>+ @M; Move 1 marker for num1
| >>{>>1} ->>+ @M; Move 1 marker for num2
| < @D next digit of num2
]

00 x0 ~~~ x1 00 ~~~ 0* 00 ~~~ 00 ^01

@D After num2
>- @M; remove 1 marker
{<<}+ @M 255 before num2 = 0
{<<1}- @M 1 after num1 = 0
< @D last digit of num1

00 x0 ~~~ ^x0 00 ~~~ 00 00 ~~~ 00 00

[{Divide10} <<]`,
  Subtract: `>>[>>] >>>> @D second digit of num2; Assume first digit is unused
[ Invert each digit (except first) of num2 around 9
| - > +++++ +++++ < [->-<] >[-<+>] >
] @D after num2

<<[<<] >-< <<[<<] @D beg of num1; @M(before num2)=255 for Add
{Add}

>>[>>]<< @D ones digit
+
[{Divide10}<<] Carry

>>[->+<]+>-- @M(after first digit) = @D(first digit) minus 2; @D(first digit) = 1
[+ <-->] Set @D (first digit) to 255 if the difference was negative
<<< Beginning`,
};

export function initialProgram(): ProgramFunction[] {
  return Object.entries(PROCEDURES).map(([name, code]) => ({ name, code, breakpoints: [] }));
}

export function initialMemoryCategories(): MemoryCategory[] {
  return [
    { name: "Padding", length: 2 },
    { name: "Number 1", length: 18 },
    { name: "Number 2", length: 18 },
  ];
}

export function initialInput(): string {
  return "456\n789\nnecessary newline after numbers";
}
