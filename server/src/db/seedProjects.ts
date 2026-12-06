export const PROJECTS_SEED = [
  {
    id: 'proj-c-fortune',
    slug: 'c-fortune-teller',
    title: 'Terminal Fortune Teller',
    language: 'c',
    difficulty: 'Beginner',
    description: 'Build an interactive C program that takes a lucky number via scanf and reveals a cosmic fortune.',
    xp_reward: 150,
    steps: [
      'Include <stdio.h> and declare int lucky = 0;.',
      'Read the user input using scanf("%d", &lucky); (test with Custom Input stdin).',
      'Print a personalized fortune message using printf().',
    ],
    starter_code:
      '#include <stdio.h>\n\nint main(void) {\n    int lucky = 7;\n    scanf("%d", &lucky);\n    printf("Lucky Number: %d -> Great code awaits you!\\n", lucky);\n    return 0;\n}',
  },
  {
    id: 'proj-html-card',
    slug: 'pixel-explorer-card',
    title: 'Pixel Explorer Profile Card',
    language: 'html',
    difficulty: 'Beginner',
    description: 'Craft a retro neon-bordered RPG character card using semantic HTML and embedded CSS.',
    xp_reward: 150,
    steps: [
      'Create a centered card container with a 2px neon cyan border.',
      'Add your explorer name, rank badge, and XP progress bar.',
      'Preview your live card directly in the Builds HTML renderer!',
    ],
    starter_code:
      '<style>\n  body { background: #090D1F; color: #F8FAFC; font-family: sans-serif; display: grid; place-items: center; min-height: 90vh; margin: 0; }\n  .card { background: #182047; border: 3px solid #22D3EE; border-radius: 12px; padding: 24px; width: 280px; box-shadow: 6px 6px 0 #040611; text-align: center; }\n  .badge { display: inline-block; background: #FBBF24; color: #090D1F; font-weight: bold; font-size: 11px; padding: 4px 10px; border-radius: 6px; }\n</style>\n<div class="card">\n  <span class="badge">LV.5 PROGRAMMER</span>\n  <h2>Explorer Bit</h2>\n  <p>Mastering C, Web &amp; Algorithms in CODEVERSE!</p>\n</div>',
  },
  {
    id: 'proj-c-xp-loop',
    slug: 'c-xp-streak-simulator',
    title: '30-Day XP Streak Simulator',
    language: 'c',
    difficulty: 'Intermediate',
    description: 'Use C for-loops to simulate daily XP milestones across a 5-day sprint.',
    xp_reward: 200,
    steps: [
      'Write a for-loop from day = 1 to day <= 5.',
      'Multiply day by 50 inside printf to display cumulative XP.',
      'Verify the 5-line console output.',
    ],
    starter_code:
      '#include <stdio.h>\n\nint main(void) {\n    for (int day = 1; day <= 5; day++) {\n        printf("Day %d Streak -> +50 XP!\\n", day);\n    }\n    return 0;\n}',
  },
  {
    id: 'proj-js-dice',
    slug: 'js-rpg-dice-roller',
    title: 'RPG 20-Sided Dice Roller',
    language: 'javascript',
    difficulty: 'Beginner',
    description: 'Roll a D20 critical hit check in JavaScript using Math.random() and conditionals.',
    xp_reward: 150,
    steps: [
      'Generate a random integer from 1 to 20 using Math.floor(Math.random() * 20) + 1.',
      'Print CRITICAL HIT if the roll is 20, or normal damage otherwise.',
    ],
    starter_code:
      'const roll = Math.floor(Math.random() * 20) + 1;\nconsole.log("You rolled:", roll);\nif (roll === 20) {\n  console.log("CRITICAL HIT! +100 Bonus XP!");\n} else {\n  console.log("Solid strike!");\n}',
  },
  {
    id: 'proj-py-warp',
    slug: 'python-warp-countdown',
    title: 'Starship Warp Countdown',
    language: 'python',
    difficulty: 'Beginner',
    description: 'Build a Python range() countdown sequence with f-strings.',
    xp_reward: 150,
    steps: [
      'Set ship_name = "Nebula-1".',
      'Loop from 1 to 5 using range(1, 6) and print each thruster stage.',
    ],
    starter_code:
      'ship = "Nebula-1"\nprint(f"Booting {ship}...")\nfor stage in range(1, 6):\n    print(f"Thruster {stage} online")',
  },
  {
    id: 'proj-html-quiz',
    slug: 'interactive-web-counter',
    title: 'Interactive Clicker Counter',
    language: 'html',
    difficulty: 'Intermediate',
    description: 'Combine HTML, CSS, and DOM JavaScript to build a working XP clicker mini-game.',
    xp_reward: 200,
    steps: [
      'Create a button and counter display in HTML.',
      'Attach an onclick handler in <script> to increment XP on every click.',
    ],
    starter_code:
      '<style>\n  body { background: #090D1F; color: white; font-family: sans-serif; text-align: center; padding-top: 40px; }\n  button { background: #22D3EE; color: #090D1F; border: none; padding: 12px 24px; font-weight: bold; border-radius: 8px; cursor: pointer; font-size: 16px; }\n</style>\n<h1>XP: <span id="xp">0</span></h1>\n<button onclick="addXp()">Mine +25 XP</button>\n<script>\n  let xp = 0;\n  function addXp() { xp += 25; document.getElementById("xp").textContent = xp; }\n</script>',
  },
];

export const BUILDS_SEED = [
  {
    id: 'build-seed-1',
    user_id: 'user-demo-1',
    title: 'Neon Retro Portal Card',
    language: 'html',
    description: 'A glowing 16-bit explorer badge built with pure HTML & CSS.',
    code: PROJECTS_SEED[1].starter_code,
    likes_count: 14,
  },
  {
    id: 'build-seed-2',
    user_id: 'user-demo-2',
    title: 'C Citadel Loop Demo',
    language: 'c',
    description: 'Clean 5-stage loop counter in C.',
    code: PROJECTS_SEED[2].starter_code,
    likes_count: 9,
  },
  {
    id: 'build-seed-3',
    user_id: 'user-demo-3',
    title: 'D20 Critical Hit Roller',
    language: 'javascript',
    description: 'Randomized RPG dice roll in isolated JS VM.',
    code: PROJECTS_SEED[3].starter_code,
    likes_count: 11,
  },
];
