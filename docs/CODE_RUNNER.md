# CODEVERSE Sandboxed Code Runner

The CODEVERSE code runner (`server/src/services/sandboxRunner.ts`) executes student code safely without running untrusted native binaries on the main application server:

- **JavaScript (`jsRunner.ts`):** Isolated `node:vm` context with `stdin` (`input()` / `readline()`), `1000ms` timeout, and zero access to `process`, `fs`, or network.
- **C / C++ (`cRunner.ts`):** Safe educational simulator supporting variables, `for` loops, `scanf` from `stdin`, `printf` formatting, arithmetic, and balanced-brace / `main()` checks.
- **Python 3 (`pythonRunner.ts`):** Safe educational simulator supporting variables, f-strings, `range()` loops, `len()`, `input()` from `stdin`, and `print()`.
- **Remote Container Mode (`pistonRunner.ts`):** Set `PISTON_API_URL` in `server/.env` to route all languages through an external Piston execution container.
- **Expected Output Verification (`testEvaluator.ts`):** Validates `stdout` against lesson `expectedOutput` or multi-case `testCases`.
