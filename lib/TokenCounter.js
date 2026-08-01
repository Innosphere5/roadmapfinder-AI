/**
 * TokenCounter.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Utility for estimating token usage (no external dependencies).
 * Uses simple heuristics: ~4 chars = 1 token (accurate for English text).
 * 
 * Used to:
 * - Warn users when approaching limits
 * - Track cost
 * - Optimize prompts
 */

/**
 * Rough token estimation: 1 token ≈ 4 characters (English text average)
 * Accuracy: ~85-90% vs actual tokenizer
 * 
 * @param {string} text - Text to estimate
 * @returns {number} Estimated token count
 */
export function estimateTokens(text) {
  if (!text || typeof text !== 'string') return 0;
  
  // Remove excessive whitespace
  const cleaned = text.trim().split(/\s+/).join(' ');
  
  // Rough: 4 characters = 1 token
  return Math.ceil(cleaned.length / 4);
}

/**
 * Calculate cost based on tokens and model pricing
 * Prices as of Jan 2025
 * 
 * @param {string} model - Model name (groq or gemini)
 * @param {number} inputTokens - Input token count
 * @param {number} outputTokens - Output token count
 * @returns {number} Estimated cost in USD
 */
export function calculateCost(model, inputTokens, outputTokens) {
  const pricing = {
    // Groq pricing (very cheap)
    'llama-3.3-70b-versatile': {
      input: 0.005 / 1_000_000,   // $0.005 per million
      output: 0.02 / 1_000_000,
    },
    'llama-3.1-8b-instant': {
      input: 0.005 / 1_000_000,
      output: 0.02 / 1_000_000,
    },
    // Gemini pricing (more expensive)
    'gemini-2.0-flash': {
      input: 0.075 / 1_000_000,   // $0.075 per million
      output: 0.30 / 1_000_000,
    },
    'gemini-flash-latest': {
      input: 0.075 / 1_000_000,
      output: 0.30 / 1_000_000,
    },
  };

  const modelPricing = pricing[model] || { input: 0.01 / 1_000_000, output: 0.05 / 1_000_000 };
  
  return (inputTokens * modelPricing.input) + (outputTokens * modelPricing.output);
}

/**
 * Build a usage report for analytics
 * 
 * @param {string} provider - 'groq' or 'gemini'
 * @param {string} model - Model name
 * @param {number} inputTokens - Input tokens used
 * @param {number} outputTokens - Output tokens used
 * @param {number} latencyMs - Response time in milliseconds
 * @returns {Object} Usage stats
 */
export function buildUsageReport(provider, model, inputTokens, outputTokens, latencyMs) {
  const cost = calculateCost(model, inputTokens, outputTokens);
  const totalTokens = inputTokens + outputTokens;
  
  return {
    provider,
    model,
    inputTokens,
    outputTokens,
    totalTokens,
    cost: cost.toFixed(6),
    costCents: Math.ceil(cost * 10000) / 100, // Cost in cents
    latencyMs,
    efficiency: (totalTokens / (latencyMs / 1000)).toFixed(0), // tokens/second
    timestamp: new Date().toISOString(),
  };
}

/**
 * Truncate text to fit within token budget
 * 
 * @param {string} text - Text to truncate
 * @param {number} maxTokens - Maximum allowed tokens
 * @returns {string} Truncated text
 */
export function truncateToTokenBudget(text, maxTokens) {
  if (!text || typeof text !== 'string') return '';
  
  const currentTokens = estimateTokens(text);
  if (currentTokens <= maxTokens) return text;
  
  // Rough: target chars = maxTokens * 4
  const targetChars = Math.floor(maxTokens * 4 * 0.9); // 90% to be safe
  let truncated = text.substring(0, targetChars);
  
  // Cut at last space to avoid breaking words
  const lastSpace = truncated.lastIndexOf(' ');
  if (lastSpace > targetChars * 0.8) {
    truncated = truncated.substring(0, lastSpace);
  }
  
  return truncated + '...';
}

/**
 * Warn if approaching token limits
 * 
 * @param {number} usedTokens - Tokens used so far
 * @param {number} maxTokens - Maximum allowed tokens
 * @param {string} context - Context for warning (e.g., 'roadmap generation')
 * @returns {string|null} Warning message if needed
 */
export function checkTokenWarning(usedTokens, maxTokens, context = 'request') {
  const usagePercent = (usedTokens / maxTokens) * 100;
  
  if (usagePercent > 90) {
    return `⚠️ ${context}: Using ${usagePercent.toFixed(0)}% of token budget (${usedTokens}/${maxTokens})`;
  }
  
  if (usagePercent > 75) {
    return `ℹ️ ${context}: Using ${usagePercent.toFixed(0)}% of token budget`;
  }
  
  return null;
}

/**
 * Production usage: Log to analytics service
 * 
 * @param {Object} report - Usage report from buildUsageReport()
 */
export function logUsageMetrics(report) {
  // In production, send to analytics/monitoring service
  // For now, just log to console
  console.log('[TokenCounter] Usage:', {
    provider: report.provider,
    model: report.model,
    tokens: `${report.inputTokens}/${report.outputTokens}`,
    cost: `$${report.cost}`,
    latency: `${report.latencyMs}ms`,
    efficiency: `${report.efficiency} tok/s`,
  });
}

export default {
  estimateTokens,
  calculateCost,
  buildUsageReport,
  truncateToTokenBudget,
  checkTokenWarning,
  logUsageMetrics,
};
