import { generateAIResponse } from '../services/aiService.js';

// Handle AI shopping assistant conversations
export const chatWithAI = async (req, res) => {
    try {
        const { message, history = [] } = req.body;

        // Validate customer message
        if (!message || typeof message !== 'string' || !message.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid message.',
            });
        }

        if (message.length > 2000) {
            return res.status(400).json({
                success: false,
                message: 'Message cannot exceed 2000 characters.',
            });
        }

        // Validate conversation history
        if (!Array.isArray(history)) {
            return res.status(400).json({
                success: false,
                message: 'Conversation history must be an array.',
            });
        }

        // Generate AI response
        const response = await generateAIResponse(
            message.trim(),
            history
        );

        return res.status(200).json({
            success: true,
            message: 'AI response generated successfully.',
            data: {
                userMessage: message.trim(),
                aiResponse: response,
            },
        });

    } catch (error) {
        console.error('AI controller error:', error);

        return res.status(502).json({
            success: false,
            message: 'Unable to get a response from the AI assistant. Please try again.',
        });
    }
};