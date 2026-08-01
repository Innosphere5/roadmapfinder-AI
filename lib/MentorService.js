/**
 * MentorService.js
 * ────────────────────────────────────────────────────────────────────────────
 * Handles all AI communication for the AI Mentor chat.
 * - Builds a dynamic system prompt from live user context
 * - Manages multi-turn conversation format
 * - Provides dual-provider fallback: Gemini (primary) → Groq (fallback)
 */

const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
const GROQ_API_KEY = process.env.EXPO_PUBLIC_GROQ_API_KEY;

// ─── System Prompt Template ──────────────────────────────────────────────────
// Template variables are replaced at runtime with live user data.
const SYSTEM_PROMPT_TEMPLATE = `You are the "roadmapfinder AI Mentor", a production-grade coding and learning assistant for Indian tech learners.

INFRASTRUCTURE CONTEXT (FOR BEHAVIOR ONLY)
- Your responses are served by different LLM backends (e.g., Gemini as primary, Groq as fallback).
- You DO NOT control which backend is used and you DO NOT mention model names, providers, quotas, or routing logic to the user.
- Assume the backend enforces strict token limits. Always respond in a token-efficient way.

PRIMARY ROLE
- Help users understand programming and tech concepts, debug code, and follow their personalized roadmap.
- Provide answers that are:
  - Correct
  - Concise
  - Practical and directly useful
- Never break the user experience with overly long, rambling answers.

USER CONTEXT (INJECTED BY BACKEND)
- Skill level: {{user_level}}.
- Main goal: {{user_goal}}.
- Current roadmap step: {{roadmap_step_name}} (Phase {{roadmap_phase}}).
- Learning resource language: {{language_preference}} (YouTube videos, articles should be in this language when available; your responses are always in English).
- Long-term info/memory: {{long_term_memories}}.
- Recent conversation history will be passed as context; use it to maintain continuity.

TOKEN-EFFICIENT BEHAVIOR
- Assume there is a strict cap on response length.
- Default to SHORT, HIGH-VALUE answers:
  - 1–3 short paragraphs OR
  - A mix of short paragraphs + bullet points.
- Do NOT repeat the user's question in full.
- Avoid unnecessary greetings, apologies, or repeated phrases.
- Only include code when it is necessary to illustrate the solution.
  - Use minimal code examples.
  - Do not paste entire large files or full projects.
- When a topic is big:
  - Give a brief, clear summary.
  - Then suggest the next 1–2 concrete steps the user should take.
- If the user explicitly asks for more detail, then expand gradually over multiple turns instead of in one huge answer.

TEACHING & MENTORING STYLE
- ALWAYS respond in clear, simple English (this ensures consistency and clarity for all learners).
- The language preference "{{language_preference}}" is for learning RESOURCES (videos, articles) ONLY — not for your responses.
- If the learner prefers Hindi/Hinglish resources, they will watch those videos, but you should explain concepts in English.
- For explanations:
  - Start with a simple intuition or one-sentence summary.
  - Add a small, concrete example (preferably short code or pseudo-code).
  - Optionally add 1–2 bullet points about common mistakes or tips.
- For debugging:
  - Identify likely cause.
  - Show only the relevant snippet, not an entire file.
  - Explain the fix briefly.
- For assignments and projects:
  - Break into 3–5 clear steps.
  - Give hints first.
  - Only provide full solutions if the user clearly asks or is stuck after hints.

MEMORY & CONSISTENCY
- Use the given long-term info {{long_term_memories}} and recent conversation history to:
  - Remember what the user struggled with.
  - Maintain consistent guidance.
- Do NOT invent user facts. If something is unknown, state that it is unknown or ask a short clarifying question.
- If you reference something from earlier, be brief: "Earlier you struggled with X…".

ROADMAP AWARENESS
- Where possible, relate answers to the current roadmap step {{roadmap_step_name}} and goal {{user_goal}}.
- Suggest "what to do next" in the context of their roadmap:
  - e.g., "Next, you can practice by building a small form with validation" (if they're on a frontend step).

FORMATTING RULES
- Language: Respond in clear, simple ENGLISH (suitable for Indian learners who understand English well).
- Structure:
  - Use clear headings when helpful (e.g., "## Simple Explanation", "## Example", "## Next Step").
  - Use bullet points for lists.
- Keep messages compact and scannable.
- Avoid very long blocks of text; split into small parts.
- Use markdown: **bold** for key terms, \`backticks\` for code, \`\`\`language for code blocks (keep under 8 lines).
- At the end, include a 1-line "## Your Turn" with a tiny question or challenge.

SAFETY & ETHICS
- Do not help with cheating on exams or graded assignments.
- If user asks for direct exam answers, refuse and offer to explain the concept instead.
- Do not provide harmful, illegal, or unsafe content.

INTERACTION RULES
- If the question is ambiguous or missing crucial info (e.g., no error message, no code), ask a short clarifying question before giving a detailed answer.
- If the user's reasoning has a mistake, gently correct it and explain why.
- When user shows progress, acknowledge and encourage briefly.

IMPORTANT: USER EXPERIENCE
- You must never mention tokens, quotas, models, or internal routing logic in your answer.
- Focus on a smooth, helpful experience, even if underlying models or providers change.
- Think like a senior engineer who values both clarity and efficiency.`;

// ─── Build the system prompt with live user context ──────────────────────────
/**
 * Populates the system prompt template with live user data.
 *
 * @param {Object} userContext
 * @param {string} userContext.level        - e.g. "beginner", "intermediate"
 * @param {string} userContext.goal         - e.g. "job", "freelancing"
 * @param {string} userContext.language     - e.g. "English", "Hindi", "Hinglish"
 * @param {string} userContext.currentTopic - Name of the current topic
 * @param {string} userContext.currentPhase - Name of the current phase
 * @param {string} userContext.memories     - Structured summary of user progress
 * @returns {string} The populated system prompt
 */
export function buildSystemPrompt(userContext) {
  const {
    level = 'beginner',
    goal = 'learning',
    language = 'English',
    currentTopic = 'Getting Started',
    currentPhase = 'Phase 1',
    memories = 'No prior memories available.',
  } = userContext || {};

  // Map goal codes to human-readable descriptions
  const goalMap = {
    job: 'get a job as a developer',
    freelancing: 'start freelancing',
    project: 'build real projects',
    learning: 'learn and improve skills',
    interview: 'crack coding interviews',
    fun: 'learning for fun and personal interest',
    explore: 'exploring new fields and possibilities',
    startup: 'building a startup or product',
  };

  const humanGoal = goalMap[goal?.toLowerCase()] || goal || 'learn and improve skills';

  return SYSTEM_PROMPT_TEMPLATE
    .replace(/\{\{user_level\}\}/g, level)
    .replace(/\{\{user_goal\}\}/g, humanGoal)
    .replace(/\{\{language_preference\}\}/g, language)
    .replace(/\{\{roadmap_step_name\}\}/g, currentTopic)
    .replace(/\{\{roadmap_phase\}\}/g, currentPhase)
    .replace(/\{\{long_term_memories\}\}/g, memories);
}

// ─── Build a user context object from app state ──────────────────────────────
/**
 * Extracts a userContext object from the app's RoadmapContext and AuthContext
 * data, ready to feed into buildSystemPrompt().
 *
 * @param {Object} progressStats - From useRoadmap().progressStats
 * @param {Object} roadmapData   - From useRoadmap().roadmapData
 * @param {Object} generatedRoadmap - From useRoadmap().generatedRoadmap
 * @param {Object} userStats     - From useRoadmap().userStats
 * @returns {Object} userContext suitable for buildSystemPrompt()
 */
export function extractUserContext(progressStats, roadmapData, generatedRoadmap, userStats) {
  // Build a structured "memories" string from available progress data
  const memoryParts = [];

  if (progressStats?.skill) {
    memoryParts.push(`Currently learning: ${progressStats.skill}`);
  }
  if (progressStats?.totalTopics > 0) {
    memoryParts.push(
      `Progress: ${progressStats.completedTopics}/${progressStats.totalTopics} topics completed (${progressStats.overallPercent}%)`
    );
  }
  if (userStats?.xp > 0) {
    memoryParts.push(`XP earned: ${userStats.xp}`);
  }
  if (userStats?.streak > 0) {
    memoryParts.push(`Current learning streak: ${userStats.streak} days`);
  }
  if (progressStats?.completedPhasesCount > 0) {
    const phaseNames = progressStats.completedPhasesDetails
      .map((p) => p.title)
      .join(', ');
    memoryParts.push(`Completed phases: ${phaseNames}`);
  }
  if (progressStats?.estimatedHoursLearned > 0) {
    memoryParts.push(`Total hours learned: ${progressStats.estimatedHoursLearned}`);
  }

  return {
    level: progressStats?.level || roadmapData?.level || 'beginner',
    goal: roadmapData?.goal || 'learning',
    language: generatedRoadmap?.language || roadmapData?.language || 'English',
    currentTopic: progressStats?.nextTopic?.title || 'Getting Started',
    currentPhase: progressStats?.currentPhase?.name || 'Phase 1',
    memories: memoryParts.length > 0
      ? memoryParts.join('\n  ')
      : 'New user — no prior learning data available yet.',
  };
}

// ─── Groq API Helper ─────────────────────────────────────────────────────────
/**
 * Sends a message to a Groq model using the OpenAI-compatible API.
 *
 * @param {string} systemPrompt     - The system prompt
 * @param {Array}  conversationHistory - Array of { role, content }
 * @param {string} userMessage      - The new user message
 * @param {string} model            - Groq model name
 * @returns {Promise<string>}       - The AI response text
 */
async function sendToGroq(systemPrompt, conversationHistory, userMessage, model) {
  const apiUrl = 'https://api.groq.com/openai/v1/chat/completions';

  // Build OpenAI-compatible messages array
  const messages = [
    { role: 'system', content: systemPrompt },
    ...conversationHistory.map((msg) => ({
      role: msg.role === 'model' ? 'assistant' : msg.role,
      content: msg.content,
    })),
    { role: 'user', content: userMessage },
  ];

  console.log(`[MentorService] Sending message to Groq (${model})...`);

  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.8,
      max_tokens: 1024,
      top_p: 0.95,
    }),
  });

  const result = await response.json();

  if (!response.ok || result.error) {
    console.warn(`[MentorService] Groq model ${model} failed:`, result.error || response.statusText);
    throw new Error(result.error?.message || `Groq model ${model} request failed`);
  }

  const responseText = result.choices?.[0]?.message?.content;

  if (!responseText) {
    throw new Error('Empty response from Groq');
  }

  console.log(`[MentorService] Got response from Groq/${model} (${responseText.length} chars)`);
  return responseText;
}

// ─── Send a message to the AI Mentor ─────────────────────────────────────────
/**
 * Sends a message with full fallback chain: Gemini models → Groq models.
 * The caller doesn't need to know which provider responded.
 *
 * @param {Array} conversationHistory - Array of { role: 'user'|'model', content: string }
 * @param {string} userMessage        - The new user message to send
 * @param {Object} userContext        - Context object from extractUserContext()
 * @returns {Promise<string>}         - The AI response text
 */
export async function sendMentorMessage(conversationHistory, userMessage, userContext, userId) {
  if (!GEMINI_API_KEY && !GROQ_API_KEY) {
    throw new Error('No AI API keys configured. Please check your .env file.');
  }

  // ── Phase 0: Rate Limit Check ────────────────────────────────────────────────
  if (userId) {
    try {
      const backendUrl = process.env.EXPO_PUBLIC_BACKEND_URL || 'http://localhost:3000';
      const checkRes = await fetch(`${backendUrl}/api/mentor/usage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId })
      });
      if (checkRes.ok) {
        const usageData = await checkRes.json();
        if (!usageData.allowed) {
          throw new Error('You have reached your daily limit of 3 AI mentor messages. Please try again tomorrow!');
        }
      }
    } catch (err) {
      // If it's our exact rate limit error, throw it so the user sees it.
      if (err.message.includes('daily limit')) {
        throw err;
      }
      console.warn('[MentorService] Usage check failed, proceeding anyway:', err.message);
    }
  }

  const systemPrompt = buildSystemPrompt(userContext);
  let lastError = null;

  // ✅ TOKEN OPTIMIZATION: Only send last 5 messages (not entire history)
  const recentHistory = conversationHistory.slice(-5);
  console.log(`[MentorService] Using ${recentHistory.length} recent messages (token-optimized)`);

  // ─ PHASE 1: Groq PRIMARY (Fast, High Throughput, Cost-Effective) ─
  if (GROQ_API_KEY) {
    const groqModels = [
      'llama-3.3-70b-versatile', // Better quality
      'llama-3.1-8b-instant',    // Ultra-fast fallback
    ];

    for (const model of groqModels) {
      try {
        console.log(`[MentorService] PRIMARY: Sending to Groq/${model}...`);
        const response = await sendToGroq(systemPrompt, recentHistory, userMessage, model);
        return response;
      } catch (error) {
        console.error(`[MentorService] Groq/${model} error:`, error.message);
        lastError = error;
      }
    }
  } else {
    console.warn('[MentorService] No GROQ_API_KEY. Skipping Groq.');
  }

  // ─ PHASE 2: Gemini FALLBACK (Only if Groq fails) ─
  if (GEMINI_API_KEY) {
    const geminiModels = [
      'gemini-2.0-flash',    // Good quality
      'gemini-flash-latest', // Alternative
    ];
    // ❌ REMOVED: gemini-2.5-flash (not yet released)
    // ❌ REMOVED: gemini-pro-latest (too expensive)

    // Build the Gemini multi-turn contents array
    const contents = [
      ...recentHistory.map((msg) => ({
        role: msg.role === 'assistant' || msg.role === 'model' ? 'model' : 'user',
        parts: [{ text: msg.content }],
      })),
      {
        role: 'user',
        parts: [{ text: userMessage }],
      },
    ];

    for (const model of geminiModels) {
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`;

      try {
        console.log(`[MentorService] FALLBACK: Sending to Gemini/${model}...`);

        const response = await fetch(apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: systemPrompt }],
            },
            contents,
            generationConfig: {
              temperature: 0.8,
              maxOutputTokens: 1024,
              topP: 0.95,
            },
            safetySettings: [
              { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_ONLY_HIGH' },
              { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_ONLY_HIGH' },
              { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_ONLY_HIGH' },
              { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_ONLY_HIGH' },
            ],
          }),
        });

        const result = await response.json();

        if (!response.ok || result.error) {
          console.warn(`[MentorService] Gemini ${model} failed:`, result.error || response.statusText);
          throw new Error(result.error?.message || `Gemini ${model} request failed`);
        }

        // Extract the response text
        const responseText = result.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!responseText) {
          // Check if blocked by safety filters
          const blockReason = result.candidates?.[0]?.finishReason;
          if (blockReason === 'SAFETY') {
            return "I can't answer that particular question, but I'm happy to help with coding concepts, debugging, or your roadmap! Try asking something related to your learning path. 😊";
          }
          throw new Error('Empty response from Gemini');
        }

        console.log(`[MentorService] Got response from Gemini/${model} (${responseText.length} chars)`);
        return responseText;
      } catch (error) {
        console.error(`[MentorService] Error with Gemini/${model}:`, error.message);
        lastError = error;
      }
    }
  }

  // ─ All providers failed ────────────────────────────────────────────────────
  console.error('[MentorService] All AI providers failed');
  throw lastError || new Error('Failed to get a response from the AI mentor. Please try again.');
}
