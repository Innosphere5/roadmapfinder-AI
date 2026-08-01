// ─────────────────────────────────────────────────────────────────────────────
// UI/UX Roadmap Prompt Generator
// Mirrors the fullstack roadmap pattern:
//   - Two separate resource sets (Hindi & English)
//   - Compact plain-text skeleton (token-efficient, no bloated [Fill] JSON)
//   - Single source-of-truth prompt builder: getUIUXRoadmapPrompt()
// ─────────────────────────────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────────────────────────────
// HINDI RESOURCES
// All YouTube links point to Hindi / Hinglish content where available.
// ─────────────────────────────────────────────────────────────────────────────
const HINDI_RESOURCES = `
PHASE 1 (Design Fundamentals):
- UI Foundation: https://youtu.be/uJ0dtPZCJho?si=QAuiA3RTcb-i3S_D
- UI/UX Principles: https://youtu.be/8-BlDMAVCcs?si=4bjcxFxguHtyA-nU
- Color Theory: https://youtu.be/h9r_UpOzajA?si=muk2U19vrSsPWZZ1
- Typography: https://youtu.be/C5h1ZE1AhlI?si=8bGss-CHE8rphTac

PHASE 2 (Figma Mastery):
- Figma Basics: https://youtu.be/FlwYtS4mIQw?si=uzK33VVbT0fsK98y
- Responsive Grid System: https://youtu.be/SKvsPh0qdQU?si=Lm5g191FsqNa_2wg
- Auto Layout:https://youtu.be/11tsWV3Vt10?si=60-3aj7Dst8UBaas
- Components & Variants: https://youtu.be/FdJz-rfMPFk?si=sw1vfGHRNObHZdP7

PHASE 3 (User Experience Research):
- User Design Process: https://youtu.be/-_lK35Wczfc?si=22FLAi9h26kUdOvs
- User Personas: https://youtu.be/3PkwYR1xuGk?si=njd92raY9OwvSnB4
- UX Case Study: https://youtu.be/RTtZ3XvQo28?si=n0smwoMxr4bXw_mE

PHASE 4 (Prototyping & Testing):
- Advanced Prototyping: https://youtu.be/l-gMLFgJ1Ww?si=553gfy3MMDBZMylk
- Usability Testing: https://youtu.be/l1gMmNLA2Ns?si=eAxmllCqyiiOuK67

PHASE 5 (Portfolio Projects):
- Glassmorphism Design: https://youtu.be/yhqEqcWMoqs?si=OIaQfLCdf6DkiXyr
- Interactive Map App: https://youtu.be/Y3LqVqZxUaM?si=MA3E9Oi5TBVGfTdu
- Mobile App Design: https://youtu.be/FbfL1BOBeG4?si=lP-29pmNjZELkmnA
- Web App Design: https://youtu.be/pYQBvAYnL1I?si=FUD5-wxl30rENXCn
`;

// ─────────────────────────────────────────────────────────────────────────────
// ENGLISH RESOURCES
// Same phase/topic structure — swap URLs to English content where available.
// ─────────────────────────────────────────────────────────────────────────────
const ENGLISH_RESOURCES = `
PHASE 1 (Design Fundamentals):
- Becoming UIUX Designer: https://youtu.be/cwPU547bCDs?si=-A9P67XH8ra2Jq0U
- UI/UX Principles: https://youtu.be/uwNClNmekGU?si=TU9R7K4zafrbJcPk
- Color Theory: https://youtu.be/2AgZlt_5Bqw?si=Lrtus-gsIMzZILC6
- Typography: https://youtu.be/HQvOF7TK7hg?si=DBGPfP6x5vvoNSrl

PHASE 2 (Figma Mastery):
- Figma Basics: https://youtu.be/bI6q16ffdgQ?si=ik4lfZChlTxj9UdZ
- Figma Variable: https://youtu.be/lf6jUWeCKMg?si=UJeH8R_Kca3jUV5W
- Auto Layout: https://youtu.be/d88nvmnj5mU?si=vLF6rHH1iYFAUrXJ
- Components & Variants: https://youtu.be/Vjw47lNNbeA?si=-ERZANEfxw6NTkp-

PHASE 3 (User Experience Research):
- UX Design Process: https://youtu.be/kQ2YOLlGjxk?si=Bm5oZUZUJiarP2xH
- User Design System: https://youtu.be/N1G5KSEXzDM?si=Rc2rtWDSYVT9WN7j
- User Personas: https://youtu.be/HkKf3Mhszww?si=hU4ehm_zFOHsGZO2
- UX Case Study: https://youtu.be/POI-M-eYGyw?si=RP-Tss5X5K0LKCGv

PHASE 4 (Prototyping & Testing):
- Advanced Prototyping: https://youtu.be/V_xewhxeZvM?si=Bc8tp7im1RjtYs9x
- Usability Testing:https://youtu.be/nYCJTea1AUQ?si=_mktwaR9oz41ea79

PHASE 5 (Portfolio Projects):
- UX Project: https://youtu.be/wN7ThtueEpM?si=TJoSJG7XZZoEb0e8
- Web  Design: https://youtu.be/Q2IupOJHrzM?si=mF_pIgAtvcE4p66h
`;

// ─────────────────────────────────────────────────────────────────────────────
// PROMPT BUILDER
// Mirrors fullstack's getFullstackRoadmapPrompt() exactly:
//   1. Pick resource set based on language
//   2. Parse into a compact plain-text skeleton (no bloated JSON)
//   3. Inject into a tight, instruction-rich prompt
// ─────────────────────────────────────────────────────────────────────────────
export const getUIUXRoadmapPrompt = (level, commitment, goal, language = 'English') => {
  // ── 1. Select the right resource set ──────────────────────────────────────
  const isHindiOrHinglish =
    language.toLowerCase() === 'hindi' || language.toLowerCase() === 'hinglish';
  const selectedResources = isHindiOrHinglish
    ? HINDI_RESOURCES.trim()
    : ENGLISH_RESOURCES.trim();

  // ── 2. Parse resource lines into a compact module list ────────────────────
  //    ✅ Plain-text skeleton (same approach as fullstack) — token-efficient,
  //       no bloated [Fill] JSON objects passed to the model.
  const allLines = selectedResources
    .split('\n')
    .map(l => l.trim())
    .filter(l => l);

  const compactModules = [];
  let currentModule = null;

  allLines.forEach(line => {
    if (line.startsWith('PHASE')) {
      // e.g. "PHASE 1 (Design Fundamentals):"
      const titleMatch = line.match(/PHASE\s+\d+\s+\(([^)]+)\)/);
      const phaseTitle = titleMatch ? titleMatch[1] : line.replace(':', '');
      currentModule = { phase: phaseTitle, topics: [] };
      compactModules.push(currentModule);
    } else if (line.startsWith('-') && currentModule) {
      // e.g. "- Color Theory: https://youtu.be/h9r_UpOzajA"
      const parts = line.substring(1).split(': http');
      if (parts.length >= 2) {
        const topicTitle = parts[0].trim();
        const url = 'http' + parts[1].trim();
        currentModule.topics.push({ title: topicTitle, url });
      }
    }
  });

  // ── 3. Render skeleton as plain text (same as fullstack) ──────────────────
  const skeletonText = compactModules
    .map(
      (m, i) =>
        `MODULE ${i + 1}: ${m.phase}\n` +
        m.topics.map(t => `  - ${t.title}: ${t.url}`).join('\n'),
    )
    .join('\n\n');

  const totalModules = compactModules.length;

  // ── 4. Return the prompt ───────────────────────────────────────────────────
  return `
You are a senior curriculum architect and expert UI/UX designer. Your task is to expand the SKELETON below into a COMPLETE JSON learning roadmap.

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
   - "estimated_time" — e.g. "2 hours"
   - "outcome" — the skill gained
   - "resources" — array with exactly ONE entry: { "name": <title>, "url": <url>, "type": "video" }
5. "assignments" — array with EXACTLY ONE assignment object containing:
   - "id" — module number
   - "title" — assignment name (English)
   - "problem" — detailed problem statement (English)
   - "requirements" — string array, 3-5 items (English)
   - "expected_output" — what the student submits, e.g. a Figma link (English)
   - "level" — beginner | intermediate | advanced

OUTPUT FORMAT — respond ONLY with this JSON, no extra text:
{
  "title": "UI/UX Design Roadmap",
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