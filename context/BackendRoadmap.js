const HINDI_RESOURCES = `
PHASE 1 (Web Foundations):
- Introduction to Computer Networking: https://youtu.be/RY32wSQDekE
- JavaScript (Part 1): https://youtu.be/sscX432bMZo?si=8xuiS56FKAtfqNMD
- JavaScript (Part 2): https://youtu.be/_TjtAyMkiTI
- Git & GitHub: https://youtu.be/Ez8F0nW6S-w

PHASE 2 (DSA):
- DSA (Part 1): https://youtu.be/XpYC980Ft1U
- DSA (Part 2): https://youtu.be/hpsdorIGDv4

PHASE 3 (Backend Mastery):
- Backend (Part 1): https://youtu.be/7fjOw8ApZ1I
- Backend (Part 2): https://youtu.be/8k-kK3tsJFY
- Relational Database (MySQL/PostgreSQL): https://youtu.be/hlGoQC332VM
- Redis: https://youtu.be/Y46wlauVH_o

PHASE 4 (System Design):
- System Design (Part 1): https://youtu.be/lFeYU31TnQ8
- System Design (Part 2): https://youtu.be/YuB3OuF3MUE

PHASE 5 (DevOps):
- Linux: https://youtu.be/e01GGTKmtpc
- Docker: https://youtu.be/exmSJpJvIPs
- Kubernetes: https://youtu.be/XuSQU5Grv1g
- AWS: https://youtu.be/Uf6PXnagtsg

PHASE 6 (Job Ready Projects):
- Backend Project: https://youtu.be/4qyBjxPlEZo?si=8evuSBCla-G4m4bm
`;

const ENGLISH_RESOURCES = `
PHASE 1 (Web Foundations):
- Computer Foundations: https://youtu.be/y2kg3MOk1sY?si=G6xYHexzkySY2r0q
- JavaScript: https://youtu.be/lfmg-EJ8gm4?si=dKoJs3-HgrqHPRQu
- Git & GitHub: https://youtu.be/mAFoROnOfHs?si=30dY06gDl4RbdA6A

PHASE 2 (DSA):
- DSA (Part 1): https://youtu.be/XpYC980Ft1U
- DSA (Part 2): https://youtu.be/hpsdorIGDv4

PHASE 3 (Backend Mastery):
- Node and Express JS: https://youtu.be/KOutPbKc9UM?si=AwO4NSm3fsbNBkkZ
- MongoDB: https://youtu.be/c2M-rlkkT5o?si=Kk30DWeW_whdVTtb
- SQL: https://youtu.be/5OdVJbNCSso?si=wC4QzdUcWbPZplSQ
- Redis: https://youtu.be/XCsS_NVAa1g?si=SroCvcxUmbY4yNJj

PHASE 4 (System Design):
- System Design: https://youtu.be/8telu1SoCKM?si=lGSg_JK9SqYAwTRH

PHASE 5 (DevOps):
- Linux: https://youtu.be/sWbUDq4S6Y8?si=iLzPS5Nc9qy5sfX3
- Docker: https://youtu.be/RqTEHSBrYFw?si=fVT-vMXODGdb9F9l
- Kubernetes: https://youtu.be/d6WC5n9G_sM?si=Q2O2eKI-2Hr0Y7Yd
- AWS: https://youtu.be/B8i49C8fC3E?si=CJTEVOr4l0eMZZ2M

PHASE 6 (Job Ready Projects):
- Backend Project: https://youtu.be/4qyBjxPlEZo?si=8evuSBCla-G4m4bm
`;

export const getBackendRoadmapPrompt = (level, commitment, goal, language = 'English') => {
  const isHindiOrHinglish = language.toLowerCase() === 'hindi' || language.toLowerCase() === 'hinglish';
  const selectedResources = isHindiOrHinglish ? HINDI_RESOURCES.trim() : ENGLISH_RESOURCES.trim();

  // Parse and filter the resources into a JSON skeleton
  const allLines = selectedResources.split('\n').map(l => l.trim()).filter(l => l);
  const modules = [];
  let currentModule = null;

  allLines.forEach(line => {
    if (line.startsWith('PHASE')) {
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
    } else if (line.startsWith('-') && currentModule) {
      // e.g. "- Node: https://youtu.be/..."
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
    skill: `Backend Web Development`,
    level: level,
    goal: goal,
    modules: modules.map(m => ({
      title: m.title,
      topics: m.topics.map(t => ({
        title: t.title,
        resources: t.resources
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

CRITICAL LANGUAGE INSTRUCTION:
- ALL content (descriptions, assignments, requirements, expected_output, titles, and explanations) MUST be in English ONLY.
- The resource URLs are provided in ${language} (if available), but all descriptive text must remain in English.
- Mentor answers and feedback will always be in English.
- The language selection ONLY affects the RESOURCE URLS provided, NOT the educational content.

CORE REQUIREMENTS:
1. For EVERY topic, you MUST provide (in ENGLISH):
   - "description": A detailed explanation of what will be learned.
   - "difficulty": (beginner, intermediate, or advanced).
   - "estimated_time": e.g., "2 hours".
   - "outcome": The specific skill the student will gain.
   - "resources": KEEP the provided URL and name in this array.
2. For EVERY module/phase, you MUST add EXACTLY ONE comprehensive practical assignment in the module's "assignments" array that tests the entire phase's content.
3. Each assignment MUST include: "id", "title" (in English), "problem" (detailed description in English), "requirements" (list in English), "level", and "expected_output" (in English).
4. Respond ONLY with valid JSON.
5. NEVER translate educational content to ${language} - only resources may be in ${language}.

COMPACT SKELETON:
${JSON.stringify(skeleton)}
`;
};
