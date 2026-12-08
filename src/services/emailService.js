import { Resend } from 'resend';

export const sendEmail = async ({ to, subject, html }) => {
    try {
        // Read the API key when the function is called
        const apiKey = process.env.RESEND_API_KEY?.trim();

        if (!apiKey) {
            throw new Error(
                'RESEND_API_KEY is missing. Check your .env configuration.'
            );
        }

        // Initialize Resend
        const resend = new Resend(apiKey);

        console.log('Email sender:', process.env.EMAIL_FROM);
        console.log('Email recipient:', to);
        
        // Send email
        const { data, error } = await resend.emails.send({
            from: process.env.EMAIL_FROM,
            to,
            subject,
            html,
        });

        if (error) {
            console.error('Resend email error:', error);

            return {success: false, error,};
        }
        console.log("Email sent:", data)
        return {success: true, data};

    } catch (error) {
        console.error('Email service error:', error);

        return {
            success: false,
            error,
        };
    }
};
