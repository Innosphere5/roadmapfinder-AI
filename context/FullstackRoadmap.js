const HINDI_RESOURCES = `
PHASE 1 (Web Foundations):
- Introduction to Computer Networking: https://youtu.be/RY32wSQDekE
- HTML: https://youtu.be/iVCzmDwIQpA
- CSS: https://youtu.be/ksD9g8cT8lI
- JavaScript (Part 1): https://youtu.be/sscX432bMZo?si=8xuiS56FKAtfqNMD
- JavaScript (Part 2): https://youtu.be/_TjtAyMkiTI
- Git & GitHub: https://youtu.be/Ez8F0nW6S-w

PHASE 2 (DSA):
- DSA (Part 1): https://youtu.be/XpYC980Ft1U
- DSA (Part 2): https://youtu.be/hpsdorIGDv4

PHASE 3 (Frontend):
- Tailwind CSS: https://youtu.be/_9mTJ84uL1Q
- React JS (Part 1): https://youtu.be/FxgM9k1rg0Q
- React JS (Part 2): https://youtu.be/IdlF1zsUN3M
- Next.js: https://youtu.be/NZU8U_5HOlQ
- TypeScript: https://youtu.be/kvP6hDXWy88

PHASE 4 (Backend):
- Backend (Part 1): https://youtu.be/7fjOw8ApZ1I
- Backend (Part 2): https://youtu.be/8k-kK3tsJFY
- Relational Database (MySQL/PostgreSQL): https://youtu.be/hlGoQC332VM
- Redis: https://youtu.be/Y46wlauVH_o

PHASE 5 (System Design):
- System Design (Part 1): https://youtu.be/lFeYU31TnQ8
- System Design (Part 2): https://youtu.be/YuB3OuF3MUE

PHASE 6 (DevOps):
- Linux: https://youtu.be/e01GGTKmtpc
- Docker: https://youtu.be/exmSJpJvIPs
- Kubernetes: https://youtu.be/XuSQU5Grv1g
- AWS: https://youtu.be/Uf6PXnagtsg

PHASE 7 (Job Ready Projects):
- Full Stack Project 1: https://youtu.be/NQOAQP0mow0?si=doHKGqMC7t6zyGr6
- Full Stack Project 2: https://youtu.be/zG3hNL08Dro?si=vsic2IdLoKq_zDvK
`;

const ENGLISH_RESOURCES = `
PHASE 1 (Web Foundations):
- Computer Foundations: https://youtu.be/y2kg3MOk1sY?si=G6xYHexzkySY2r0q
- HTML & CSS: https://youtu.be/HGTJBPNC-Gw?si=Po-CSto-b9rbtEal
- JavaScript: https://youtu.be/lfmg-EJ8gm4?si=dKoJs3-HgrqHPRQu
- Git & GitHub: https://youtu.be/mAFoROnOfHs?si=30dY06gDl4RbdA6A

PHASE 2 (DSA):
- DSA (Part 1): https://youtu.be/XpYC980Ft1U
- DSA (Part 2): https://youtu.be/hpsdorIGDv4

PHASE 3 (Frontend):
- Tailwind CSS: https://youtu.be/ft30zcMlFao?si=ibwPwuE94HQf023R
- React JS: https://youtu.be/CgkZ7MvWUAA?si=vHOLxymEd0V72bod
- Next.js: https://youtu.be/MZbwu3-uz3Y?si=98_hNNvK-tPGKdDh
- TypeScript: https://youtu.be/ZchBYjHFCC4?si=Ujdp5u6M3yggoLb4

PHASE 4 (Backend):
- Node and Express JS: https://youtu.be/KOutPbKc9UM?si=AwO4NSm3fsbNBkkZ
- MongoDB: https://youtu.be/c2M-rlkkT5o?si=Kk30DWeW_whdVTtb
- SQL: https://youtu.be/5OdVJbNCSso?si=wC4QzdUcWbPZplSQ
- Redis: https://youtu.be/XCsS_NVAa1g?si=SroCvcxUmbY4yNJj

PHASE 5 (System Design):
- System Design: https://youtu.be/8telu1SoCKM?si=lGSg_JK9SqYAwTRH

PHASE 6 (DevOps):
- Linux: https://youtu.be/sWbUDq4S6Y8?si=iLzPS5Nc9qy5sfX3
- Docker: https://youtu.be/RqTEHSBrYFw?si=fVT-vMXODGdb9F9l
- Kubernetes: https://youtu.be/d6WC5n9G_sM?si=Q2O2eKI-2Hr0Y7Yd
- AWS: https://youtu.be/B8i49C8fC3E?si=CJTEVOr4l0eMZZ2M

PHASE 7 (Job Ready Projects):
- Full Stack Project 1: https://youtu.be/NQOAQP0mow0?si=doHKGqMC7t6zyGr6
- Full Stack Project 2: https://youtu.be/zG3hNL08Dro?si=vsic2IdLoKq_zDvK
`;

export const getFullstackRoadmapPrompt = (level, commitment, goal, language = 'English') => {
  const isHindiOrHinglish =
    language.toLowerCase() === 'hindi' || language.toLowerCase() === 'hinglish';
  const selectedResources = isHindiOrHinglish
    ? HINDI_RESOURCES.trim()
    : ENGLISH_RESOURCES.trim();

  // ─────────────────────────────────────────────────────────────
  // Parse resource lines into a SLIM skeleton.
  // ✅ FIXED: We no longer JSON.stringify a bloated [Fill] object.
  //    Instead we pass a compact array of { phase, topics[] } objects.
  //    This saves ~300-500 input tokens, leaving more room for output.
  // ─────────────────────────────────────────────────────────────
  const allLines = selectedResources
    .split('\n')
    .map(l => l.trim())
    .filter(l => l);

  const compactModules = [];
  let currentModule = null;

  allLines.forEach(line => {
    if (line.startsWith('PHASE')) {
      // e.g. "PHASE 1 (Web Foundations):"
      const titleMatch = line.match(/PHASE\s+\d+\s+\(([^)]+)\)/);
      const phaseTitle = titleMatch ? titleMatch[1] : line.replace(':', '');
      currentModule = { phase: phaseTitle, topics: [] };
      compactModules.push(currentModule);
    } else if (line.startsWith('-') && currentModule) {
      // e.g. "- HTML: https://youtu.be/iVCzmDwIQpA"
      const parts = line.substring(1).split(': http');
      if (parts.length >= 2) {
        const topicTitle = parts[0].trim();
        const url = 'http' + parts[1].trim();
        currentModule.topics.push({ title: topicTitle, url });
      }
    }
  });

  // Build a plain-text skeleton instead of JSON — even more token-efficient
  const skeletonText = compactModules
    .map((m, i) =>
      `MODULE ${i + 1}: ${m.phase}\n` +
      m.topics.map(t => `  - ${t.title}: ${t.url}`).join('\n'),
    )
    .join('\n\n');

  const totalModules = compactModules.length;

  return `
You are a senior curriculum architect. Your task is to expand the SKELETON below into a COMPLETE JSON learning roadmap.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🚨 MANDATORY COMPLETENESS RULE — READ FIRST 🚨
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
The skeleton has EXACTLY ${totalModules} modules. Your response MUST contain ALL ${totalModules} modules.
DO NOT stop after 2, 3, or 4 modules. DO NOT truncate. DO NOT summarize later modules.
Every single module must be fully expanded with all fields.
If you stop before module ${totalModules}, your response will be rejected and retried.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

LANGUAGE INSTRUCTION:
- ALL content (descriptions, assignments, requirements, titles) MUST be in English.
- Resource URLs are provided in ${language}. Keep those exact URLs.
- Do NOT translate educational content.

FOR EVERY MODULE you must provide:
1. "title" — the phase name
2. "description" — what this module covers (2-3 sentences)
3. "duration" — realistic time estimate based on level="${level}" and commitment="${commitment}"
4. "topics" — array, one entry per resource in the skeleton, each with:
   - "title" — topic name
   - "description" — what the student will learn (1-2 sentences)
   - "difficulty" — beginner | intermediate | advanced
   - "estimated_time" — e.g. "3 hours"
   - "outcome" — the skill gained
   - "resources" — array with exactly ONE entry: { "name": <title>, "url": <url>, "type": "video" }
5. "assignments" — array with EXACTLY ONE assignment object containing:
   - "id" — module number
   - "title" — assignment name (English)
   - "problem" — detailed problem statement (English)
   - "requirements" — string array, 3-5 items (English)
   - "expected_output" — what the student submits (English)
   - "level" — beginner | intermediate | advanced

OUTPUT FORMAT — respond ONLY with this JSON, no extra text:
{
  "title": "Full Stack Web Development Roadmap",
  "description": "...",
  "estimatedDuration": "...",
  "level": "${level}",
  "goal": "${goal}",
  "modules": [
    {
      "id": 1,
      "title": "...",
      "description": "...",
      "duration": "...",
      "topics": [ ... ],
      "assignments": [ { "id": 1, "title": "...", "problem": "...", "requirements": [...], "expected_output": "...", "level": "..." } ]
    },
    ... (ALL ${totalModules} modules here)
  ]
}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SKELETON TO EXPAND (${totalModules} modules total):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${skeletonText}

Student profile:
- Level: ${level}
- Daily commitment: ${commitment}
- Goal: ${goal}
- Language preference for resources: ${language}

Remember: return ALL ${totalModules} modules. Starting from MODULE 1 all the way to MODULE ${totalModules}.
`;
};