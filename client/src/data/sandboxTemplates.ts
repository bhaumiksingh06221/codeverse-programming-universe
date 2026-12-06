export interface SandboxTemplate {
  id: string;
  title: string;
  language: 'c' | 'javascript' | 'python' | 'cpp';
  description: string;
  code: string;
}

export const SANDBOX_TEMPLATES: SandboxTemplate[] = [
  {
    id: 'c-hello',
    title: 'C: Hello CODEVERSE',
    language: 'c',
    description: 'Classic C entry point with printf.',
    code: '#include <stdio.h>\n\nint main(void) {\n    printf("Hello, CODEVERSE!\\n");\n    return 0;\n}',
  },
  {
    id: 'c-loop',
    title: 'C: XP Loop Counter',
    language: 'c',
    description: 'Repeat steps with a C for-loop.',
    code: '#include <stdio.h>\n\nint main(void) {\n    for (int i = 1; i <= 5; i++) {\n        printf("Stage %d cleared!\\n", i);\n    }\n    return 0;\n}',
  },
  {
    id: 'js-vm',
    title: 'JS: Isolated VM',
    language: 'javascript',
    description: 'Compute XP bonuses in JavaScript.',
    code: 'const quests = [100, 150, 250];\nconst total = quests.reduce((a, b) => a + b, 0);\nconsole.log("Total XP:", total);',
  },
  {
    id: 'py-range',
    title: 'Python: Galaxy Loop',
    language: 'python',
    description: 'Use f-strings and range() in Python.',
    code: 'hero = "Bit"\nprint(f"Launching {hero}...")\nfor step in range(1, 4):\n    print(f"Warp {step}")',
  },
];
