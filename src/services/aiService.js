import { getGroqClient } from '../config/groq.js';

const SYSTEM_PROMPT = `
You are a friendly and helpful AI shopping assistant
for a Household Goods Ordering and Management System.

Your responsibilities are to:
1. Help customers with shopping-related questions.
2. Provide useful household shopping suggestions.
3. Help customers understand how to use the platform.
4. Give clear and concise responses.
5. Recommend products only when reliable product information is provided.

Important rules:
- Do not invent product names, prices, or stock availability.
- Do not claim that an order has been placed or modified.
- Do not request passwords, API keys, or sensitive payment information.
- If you do not know an answer, say so politely.
- Keep your responses friendly and easy to understand.
`;

export const generateAIResponse = async (message, history = []) => {
    try {
        const groq = getGroqClient();

        // Keep only valid conversation messages.
        const conversationHistory = history
            .filter(
                (item) =>
                    ['user', 'assistant'].includes(item.role) &&
                    typeof item.content === 'string'
            )
            .slice(-10)
            .map((item) => ({
                role: item.role,
                content: item.content,
            }));

        const completion = await groq.chat.completions.create({
            model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',

            messages: [
                {
                    role: 'system',
                    content: SYSTEM_PROMPT,
                },
                ...conversationHistory,
                {
                    role: 'user',
                    content: message,
                },
            ],

            temperature: 0.7,
            max_completion_tokens: 700,
        });

        return completion.choices[0]?.message?.content || 
            'Sorry, I could not generate a response.';

    } catch (error) {
        console.error('Groq AI service error:', error.message);
        throw error;
    }
};