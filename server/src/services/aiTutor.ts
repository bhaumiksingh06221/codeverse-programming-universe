export interface AiTutorInput {
  question: string;
  courseTitle: string;
  lessonTitle: string;
  lessonSummary: string;
  codeSnippet?: string;
}

export interface AiTutorReply {
  reply: string;
  mode: 'gemini' | 'contextual-fallback';
}

export async function askAiTutor(input: AiTutorInput): Promise<AiTutorReply> {
  const apiKey = process.env.GEMINI_API_KEY;
  const systemInstruction = [
    'You are Bit, the friendly AI programming tutor in CODEVERSE.',
    `Current Course: ${input.courseTitle}. Current Lesson: ${input.lessonTitle}.`,
    `Lesson Summary: ${input.lessonSummary}`,
    'Guide the student toward understanding with clear analogies and hints rather than just giving away full quiz answers.',
    'Keep responses concise (under 180 words) and beginner-friendly.',
  ].join('\n');

  if (apiKey) {
    try {
      const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
      const userText = input.codeSnippet
        ? `Student Question: ${input.question}\n\nStudent Code:\n\`\`\`\n${input.codeSnippet}\n\`\`\``
        : `Student Question: ${input.question}`;

      const resp = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents: [{ role: 'user', parts: [{ text: userText }] }],
        }),
      });

      if (resp.ok) {
        const data = (await resp.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          return { reply: text, mode: 'gemini' };
        }
      }
    } catch {
      // Fallback below
    }
  }

  // Smart lesson-aware Socratic fallback when GEMINI_API_KEY is not configured
  const q = input.question.toLowerCase();
  let hint = '';

  if (q.includes('error') || q.includes('bug') || q.includes('fix')) {
    hint = `Let's debug this step-by-step for **${input.lessonTitle}**! First, check three classic C gotchas: (1) missing semicolons \`;\` at the end of statements, (2) mismatched braces \`{}\`, or (3) using \`=\` instead of \`==\` in conditions. Look at the line right before where the error appears—what do you spot?`;
  } else if (q.includes('simpler') || q.includes('explain') || q.includes('what is')) {
    hint = `Great question! Here's a simpler way to picture **${input.lessonTitle}**: ${input.lessonSummary} Think of it like giving your computer one clear, repeatable rule at a time. Try running the example in the playground and changing one number to see how the output reacts!`;
  } else if (q.includes('practice') || q.includes('quiz') || q.includes('question')) {
    hint = `Here's a quick mini-challenge for **${input.lessonTitle}**: Predict what happens if you modify the main variable in the lesson's code example, then hit **Run Code** to test your prediction! When you're ready, click **Start Quiz** for XP rewards.`;
  } else {
    hint = `I'm Bit, your CODEVERSE guide! In **${input.lessonTitle}** (${input.courseTitle}), focus on this core takeaway: ${input.lessonSummary} Try asking me for a *"simpler explanation"*, *"a hint on my code"*, or *"a practice challenge"*!`;
  }

  return {
    reply: `${hint}\n\n*(Tip: Set \`GEMINI_API_KEY\` in \`server/.env\` to enable live Gemini AI responses.)*`,
    mode: 'contextual-fallback',
  };
}
