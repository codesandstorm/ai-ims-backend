import api from './api';

const MODEL = 'claude-sonnet-4-20250514';
const MAX_HISTORY = 20;

/**
 * Send a message to the Anthropic API via the backend relay.
 * @param {Array<{role: string, content: string}>} conversationHistory
 * @param {string} systemPrompt - The system prompt with live data context
 * @returns {Promise<string>} - The assistant's response text
 */
export async function sendMessage(conversationHistory, systemPrompt) {
  const trimmedHistory = conversationHistory.slice(-MAX_HISTORY);

  const response = await api.post('/chat/relay', {
    model: MODEL,
    max_tokens: 1024,
    system: systemPrompt,
    messages: trimmedHistory,
  });

  const data = response.data;

  if (data.content && Array.isArray(data.content)) {
    const text = data.content
      .filter((block) => block.type === 'text')
      .map((block) => block.text)
      .join('\n');
    if (text) return text;
  }

  throw new Error('Unexpected response format from AI service');
}

/**
 * Create a new conversation history array.
 */
export function createConversation() {
  return [];
}

/**
 * Add a message to the conversation history.
 */
export function addMessage(history, role, content) {
  return [...history, { role, content }];
}

/**
 * Trim the conversation history to the max allowed length.
 */
export function trimHistory(history, maxMessages = MAX_HISTORY) {
  return history.slice(-maxMessages);
}
