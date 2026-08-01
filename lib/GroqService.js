import { getFullstackRoadmapPrompt } from '../context/FullstackRoadmap';
import { getFrontendRoadmapPrompt } from '../context/FrontendRoadmap';
import { getBackendRoadmapPrompt } from '../context/BackendRoadmap';
import { getUIUXRoadmapPrompt } from '../context/UIUXRoadmap';

const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
const GROQ_API_KEY = process.env.EXPO_PUBLIC_GROQ_API_KEY;

// ─────────────────────────────────────────────
// Minimum required phases/modules per roadmap type
// ─────────────────────────────────────────────
const MINIMUM_MODULES = {
  fullstack: 7,
  frontend: 5,
  backend: 5,
  uiux: 5,
  generic: 3,
};

// ─────────────────────────────────────────────
// Fetch with timeout (JS version)
// ─────────────────────────────────────────────
async function fetchWithTimeout(url, options, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(timer);
    return res;
  } catch (err) {
    clearTimeout(timer);
    if (err.name === 'AbortError') {
      throw new Error(`Request timed out after ${timeoutMs / 1000}s`);
    }
    throw err;
  }
}

// ─────────────────────────────────────────────
// Gemini roadmap generation
// ─────────────────────────────────────────────
async function generateWithGemini(prompt, model, minModules = 3) {
  if (!GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY is missing');
  }

  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`;

  console.log(`[RoadmapService] Requesting roadmap from Gemini/${model}...`);

  const response = await fetchWithTimeout(
    apiUrl,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: {
          parts: [
            {
              text:
                'You are an expert educational consultant and curriculum designer. ' +
                'You specialize in creating personalized learning paths. ' +
                'Always respond in valid JSON format. Do NOT wrap your response in markdown. ' +
                'CRITICAL: You MUST return ALL phases/modules completely. Never truncate or omit any phase. ' +
                'Every single phase listed in the skeleton must appear in your response with full details.',
            },
          ],
        },
        contents: [
          {
            role: 'user',
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          temperature: 0.4,
          // ✅ FIXED: Increased from 1200 → 6000 to fit all 7+ phases
          // A fullstack roadmap with 7 phases × 5 topics × descriptions + assignments = ~4000-5000 tokens
          maxOutputTokens: 6000,
          responseMimeType: 'application/json',
        },
      }),
    },
    45000, // ✅ INCREASED timeout from 20s → 45s to allow full generation
  );

  const result = await response.json();

  if (!response.ok || result.error) {
    console.warn(
      `[RoadmapService] Gemini/${model} failed:`,
      result.error || response.statusText,
    );
    throw new Error(result.error?.message || `Failed with Gemini/${model}`);
  }

  const content =
    result.candidates?.[0]?.content?.parts?.[0]?.text ||
    result.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

  if (!content) {
    throw new Error(`Empty or malformed response from Gemini/${model}`);
  }

  // ✅ Check for finish reason — STOP means complete, MAX_TOKENS means truncated
  const finishReason = result.candidates?.[0]?.finishReason;
  if (finishReason === 'MAX_TOKENS') {
    console.warn(
      `[RoadmapService] Gemini/${model} hit MAX_TOKENS limit — response is truncated!`,
    );
    throw new Error(
      `Gemini/${model} response was truncated (hit token limit). Increase maxOutputTokens.`,
    );
  }

  return cleanAndParse(content, `Gemini/${model}`, minModules);
}

// ─────────────────────────────────────────────
// Groq roadmap generation
// ─────────────────────────────────────────────
async function generateWithGroq(prompt, model, minModules = 3) {
  if (!GROQ_API_KEY) {
    throw new Error('GROQ_API_KEY is missing');
  }

  const apiUrl = 'https://api.groq.com/openai/v1/chat/completions';

  console.log(`[RoadmapService] Requesting roadmap from Groq/${model}...`);

  const response = await fetchWithTimeout(
    apiUrl,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: 'system',
            content:
              'You are an expert educational consultant and curriculum designer. ' +
              'You specialize in creating personalized learning paths. ' +
              'Always respond in valid JSON format. Do NOT wrap your response in markdown code fences. ' +
              'CRITICAL: You MUST return ALL phases/modules completely without exception. ' +
              'Never stop early or omit any phase. Every phase in the skeleton must be fully expanded.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.4,
        // ✅ FIXED: Increased from 1200 → 6000 to fit all 7+ phases
        // Groq's llama-3.3-70b supports up to 32768 output tokens — we have plenty of headroom
        max_tokens: 6000,
        response_format: { type: 'json_object' },
      }),
    },
    60000, // ✅ INCREASED timeout from 15s → 60s — larger output takes longer even on Groq
  );

  const result = await response.json();

  if (!response.ok || result.error) {
    console.warn(
      `[RoadmapService] Groq/${model} failed:`,
      result.error || response.statusText,
    );
    throw new Error(result.error?.message || `Failed with Groq/${model}`);
  }

  const content = result.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error(`Empty response from Groq/${model}`);
  }

  // ✅ Check finish_reason — 'stop' means complete, 'length' means truncated
  const finishReason = result.choices?.[0]?.finish_reason;
  if (finishReason === 'length') {
    console.warn(
      `[RoadmapService] Groq/${model} hit token limit — response is truncated!`,
    );
    throw new Error(
      `Groq/${model} response was truncated (finish_reason=length). Increase max_tokens.`,
    );
  }

  return cleanAndParse(content, `Groq/${model}`, minModules);
}

// ─────────────────────────────────────────────
// JSON cleaner + parser
// ✅ FIXED: Now validates module count to catch silent truncations
// ─────────────────────────────────────────────
function cleanAndParse(content, source, minModules = 3) {
  let cleaned = (content || '').trim();

  // Strip markdown fences if present
  if (cleaned.startsWith('```')) {
    cleaned = cleaned
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/```$/i, '')
      .trim();
  }

  // Extract the first {...} block if there is extra text
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    cleaned = cleaned.slice(firstBrace, lastBrace + 1);
  }

  let roadmapJson;
  try {
    roadmapJson = JSON.parse(cleaned);
  } catch (err) {
    console.error(
      '[RoadmapService] JSON parse error from',
      source,
      err,
      cleaned,
    );
    throw new Error(`Failed to parse JSON from ${source}`);
  }

  // ✅ CRITICAL FIX: Validate module/phase count
  // This catches the case where JSON.parse succeeds on a truncated response
  const modules =
    roadmapJson.modules ||
    roadmapJson.phases ||
    roadmapJson.roadmap ||
    [];

  if (!Array.isArray(modules)) {
    console.error(
      `[RoadmapService] Response from ${source} has no modules/phases array`,
      roadmapJson,
    );
    throw new Error(
      `Invalid roadmap structure from ${source}: missing modules array`,
    );
  }

  if (modules.length < minModules) {
    console.error(
      `[RoadmapService] TRUNCATED response from ${source}: ` +
      `got ${modules.length} module(s), expected at least ${minModules}. ` +
      `This is a token-limit truncation — the response was cut short.`,
    );
    throw new Error(
      `Incomplete roadmap from ${source}: only ${modules.length}/${minModules} modules returned. ` +
      `Response was likely truncated by the token limit.`,
    );
  }

  console.log(
    `[RoadmapService] ✅ Successfully generated roadmap using ${source} ` +
    `(${modules.length} modules returned)`,
  );
  return roadmapJson;
}

// ─────────────────────────────────────────────
// Prompt builder
// ─────────────────────────────────────────────
function buildPrompt(data) {
  const { topic, subTopic, level, commitment, goal, language } = data;

  const normalizedTopic = topic.toLowerCase().replace(/[^a-z0-9]/g, '');

  if (normalizedTopic.includes('fullstack')) {
    return getFullstackRoadmapPrompt(
      level,
      commitment,
      goal,
      language || 'English',
    );
  } else if (normalizedTopic.includes('frontend')) {
    return getFrontendRoadmapPrompt(
      level,
      commitment,
      goal,
      language || 'English',
    );
  } else if (normalizedTopic.includes('backend')) {
    return getBackendRoadmapPrompt(
      level,
      commitment,
      goal,
      language || 'English',
    );
  } else if (normalizedTopic.includes('ui') || normalizedTopic.includes('ux') || normalizedTopic.includes('design')) {
    return getUIUXRoadmapPrompt(
      level,
      commitment,
      goal,
      language || 'English',
    );
  }

  // Generic fallback prompt
  return `
    Generate a highly detailed, comprehensive, and continuous learning roadmap for ${topic}.
    Current Level: ${level}
    Daily Commitment: ${commitment}
    Goal: ${goal}
    Language: ${language || 'English'}

    CRITICAL INSTRUCTIONS:
    - DO NOT use the word "Phase" or split the roadmap into "Phase 1, Phase 2, etc."
    - Instead, structure the roadmap smoothly into comprehensive modules that cover everything from start to finish seamlessly.
    - ALL generated text content (titles, descriptions, assignments, etc.) MUST be in English ONLY.
    - The "Language: ${language || 'English'}" parameter ONLY means that the recommended resources (like YouTube videos) should be in ${language || 'English'} if possible. Do NOT translate the roadmap text to ${language || 'English'}.
    - For EVERY module, you MUST add EXACTLY ONE comprehensive practical assignment in the module's "assignments" array (not nested in topics).
    - Each assignment MUST include: title, problem (detailed description), requirements (list), expected_output, and level.
    - YOU MUST RETURN ALL MODULES. Do not stop early. Do not truncate. Every module must be fully complete.
    
    The roadmap MUST be structured exactly as a JSON object with the following format:
    {
      "title": "Comprehensive ${topic} Roadmap",
      "description": "Brief description of the continuous learning path",
      "estimatedDuration": "Total estimated time",
      "modules": [
        {
          "id": 1,
          "title": "Module Title",
          "description": "What will be learned in this module",
          "duration": "Estimated time for this module",
          "topics": [
            {
              "title": "Topic 1",
              "description": "Topic description",
              "difficulty": "beginner",
              "estimated_time": "45 mins"
            }
          ],
          "assignments": [
            {
              "title": "Assignment Title",
              "problem": "Detailed problem description",
              "requirements": ["Requirement 1", "Requirement 2"],
              "expected_output": "Expected output",
              "level": "beginner"
            }
          ],
          "resources": [
            { "name": "Resource Name", "url": "Resource URL", "type": "video/article/documentation" }
          ]
        }
      ]
    }

    Ensure the roadmap is practical, logical, and fully personalized. Use free, high-quality resources where possible.
    Respond ONLY with the valid JSON object.
  `;
}

// ─────────────────────────────────────────────────────────────
// Detect roadmap type to enforce the right minimum module count
// ─────────────────────────────────────────────────────────────
function getMinModules(data) {
  const normalizedTopic = (data.topic || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

  if (normalizedTopic.includes('fullstack')) return MINIMUM_MODULES.fullstack;
  if (normalizedTopic.includes('frontend')) return MINIMUM_MODULES.frontend;
  if (normalizedTopic.includes('backend')) return MINIMUM_MODULES.backend;
  if (normalizedTopic.includes('ui') || normalizedTopic.includes('ux') || normalizedTopic.includes('design'))
    return MINIMUM_MODULES.uiux;

  return MINIMUM_MODULES.generic;
}

// ─────────────────────────────────────────────────────────────
// Retry helper with exponential backoff
// ─────────────────────────────────────────────────────────────
async function retryWithBackoff(fn, maxRetries = 3, baseDelayMs = 500) {
  let lastError = null;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (attempt < maxRetries - 1) {
        const delayMs = baseDelayMs * Math.pow(2, attempt);
        console.warn(
          `[RoadmapService] Retry ${attempt + 1}/${maxRetries} after ${delayMs}ms. Error: ${error.message}`,
        );
        await new Promise(resolve => setTimeout(resolve, delayMs));
      }
    }
  }

  throw lastError;
}

// ─────────────────────────────────────────────────────────────
// PRODUCTION-READY: Groq PRIMARY → Gemini FALLBACK
// ✅ FIXED: Token limits raised, truncation detection added
// ─────────────────────────────────────────────────────────────
export const generateRoadmap = async (data) => {
  const prompt = buildPrompt(data);
  const minModules = getMinModules(data);
  let lastError = null;

  console.log(
    `[RoadmapService] Starting roadmap generation for topic="${data.topic}" ` +
    `(minimum ${minModules} modules required)`,
  );

  // ─ Phase 1: Groq PRIMARY (Fast, Cost-effective, High throughput) ─
  if (GROQ_API_KEY) {
    const groqModels = ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant'];

    for (const model of groqModels) {
      try {
        console.log(`[RoadmapService] PRIMARY: Attempting Groq/${model}...`);
        return await retryWithBackoff(
          () => generateWithGroq(prompt, model, minModules),
          3,
          200,
        );
      } catch (error) {
        console.error(`[RoadmapService] Groq/${model} error:`, error.message);
        lastError = error;
      }
    }
  } else {
    console.warn('[RoadmapService] No GROQ_API_KEY found. Skipping Groq.');
  }

  // ─ Phase 2: Gemini FALLBACK (Only if Groq fails) ─
  if (GEMINI_API_KEY) {
    const geminiModels = ['gemini-2.0-flash', 'gemini-flash-latest'];

    for (const model of geminiModels) {
      try {
        console.log(`[RoadmapService] FALLBACK: Attempting Gemini/${model}...`);
        return await retryWithBackoff(
          () => generateWithGemini(prompt, model, minModules),
          2,
          500,
        );
      } catch (error) {
        console.error(`[RoadmapService] Gemini/${model} error:`, error.message);
        lastError = error;
      }
    }
  } else {
    console.warn('[RoadmapService] No GEMINI_API_KEY found. Skipping Gemini.');
  }

  // ─ All providers exhausted ─
  console.error(
    '[RoadmapService] All AI providers failed. Check API keys and rate limits.',
  );
  throw (
    lastError ||
    new Error('All AI providers exhausted. Please try again later.')
  );
};