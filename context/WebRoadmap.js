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

PHASE 7 (Gen AI):
- Gen AI (Part 1): https://youtu.be/vwncYfhxbR0
- Gen AI (Part 2): https://youtu.be/yodh-oEFnb4
- Gen AI (Part 3): https://youtu.be/CUDT5E6jz84

PHASE 8 (Job Ready Projects):
- Frontend Project: https://youtu.be/2XF-HgauItk?si=TGrzDaN00sa2qe9S
- Backend Project: https://youtu.be/4qyBjxPlEZo?si=8evuSBCla-G4m4bm
- Full Stack Project: https://youtu.be/NQOAQP0mow0?si=doHKGqMC7t6zyGr6
- Full Stack + Gen AI Project: https://youtu.be/zG3hNL08Dro?si=vsic2IdLoKq_zDvK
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

PHASE 7 (Gen AI):
- Gen AI: https://youtu.be/d4yCWBGFCEs?si=Kh-gxlsDZT9S5J2C

PHASE 8 (Job Ready Projects):
- Frontend Project: https://youtu.be/2XF-HgauItk?si=TGrzDaN00sa2qe9S
- Backend Project: https://youtu.be/4qyBjxPlEZo?si=8evuSBCla-G4m4bm
- Full Stack Project: https://youtu.be/NQOAQP0mow0?si=doHKGqMC7t6zyGr6
- Full Stack + Gen AI Project: https://youtu.be/zG3hNL08Dro?si=vsic2IdLoKq_zDvK
`;

export const getWebRoadmapPrompt = (subTopic, level, commitment, goal, language = 'English') => {
  const isHindiOrHinglish = language.toLowerCase() === 'hindi' || language.toLowerCase() === 'hinglish';
  const selectedResources = isHindiOrHinglish ? HINDI_RESOURCES.trim() : ENGLISH_RESOURCES.trim();
  const normalizedSubTopic = subTopic.toLowerCase();

  // Parse and filter the resources into a JSON skeleton
  const allLines = selectedResources.split('\n').map(l => l.trim()).filter(l => l);
  const modules = [];
  let currentModule = null;
  let skipCurrentPhase = false;

  allLines.forEach(line => {
    if (line.startsWith('PHASE')) {
      const phaseNum = parseInt(line.match(/\d+/)?.[0] || '0');
      skipCurrentPhase = false;

      // Filtering Logic:
      // Frontend: Keep 1, 2, 3, 5, 8
      if (normalizedSubTopic.includes('frontend')) {
        if ([4, 6, 7].includes(phaseNum)) skipCurrentPhase = true;
      } 
      // Backend: Keep 1, 2, 4, 5, 6, 7, 8
      else if (normalizedSubTopic.includes('backend')) {
        if ([3].includes(phaseNum)) skipCurrentPhase = true;
      }

      if (!skipCurrentPhase) {
        currentModule = {
          title: line.replace(':', ''),
          description: "[Fill]",
          duration: "[Fill]",
          topics: [],
          assignments: [
            {
              id: 1,
              title: `[Fill: Comprehensive Phase Assignment]`,
              level: "[Fill]",
              problem: "[Fill]",
              requirements: ["[Fill]"],
              expected_output: "[Fill]",
              validation_rules: ["[Fill]"],
              submission_type: "code+output"
            }
          ]
        };
        modules.push(currentModule);
      } else {
        currentModule = null;
      }
    } else if (line.startsWith('-') && currentModule && !skipCurrentPhase) {
      // e.g. "- HTML: https://youtu.be/iVCzmDwIQpA"
      const parts = line.substring(1).split(': http');
      if (parts.length >= 2) {
        const topicTitle = parts[0].trim();
        const url = 'http' + parts[1].trim();
        currentModule.topics.push({
          title: topicTitle,
          description: "[Fill]",
          difficulty: "[Fill]",
          estimated_time: "[Fill]",
          outcome: "[Fill]",
          resources: [
            { name: topicTitle, url: url, type: "video" }
          ]
        });
      }
    }
  });

  const skeleton = {
    skill: `${subTopic} Web Development`,
    level: level,
    goal: goal,
    modules: modules.map(m => ({
      title: m.title,
      topics: m.topics.map(t => ({
        title: t.title,
        resources: t.resources // Include the actual resource object with URL
      })),
      assignments: [
        {
          id: 1,
          title: '[Fill: Comprehensive Phase Assignment Title]',
          problem: '[Fill: Detailed problem statement]',
          requirements: ['[Fill: Requirement 1]', '[Fill: Requirement 2]'],
          expected_output: '[Fill: Expected output description]',
          level: '[Fill: beginner | intermediate | advanced]'
        }
      ]
    }))
  };

  return `
You are a senior curriculum architect. Your task is to expand this COMPACT SKELETON into a COMPLETE learning roadmap.
LANGUAGE: ${language}

CORE REQUIREMENTS:
1. For EVERY topic, you MUST provide:
   - "description": A detailed explanation of what will be learned.
   - "difficulty": (beginner, intermediate, or advanced).
   - "estimated_time": e.g., "2 hours".
   - "outcome": The specific skill the student will gain.
   - "resources": KEEP the provided URL and name in this array.
2. For EVERY module/phase, you MUST add EXACTLY ONE comprehensive practical assignment in the module's "assignments" array that tests the entire phase's content.
3. The assignment MUST include: "id", "title", "problem", "requirements" (list), and "expected_output".
4. Respond ONLY with valid JSON.

COMPACT SKELETON:
${JSON.stringify(skeleton)}
`;
};
