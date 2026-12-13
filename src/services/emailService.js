import { Resend } from 'resend';
import { EmailLog } from '../models/emialLog.js';

export const sendEmail = async ({
    to,
    subject,
    html,
    userId = null,
    orderId = null,
    emailType,
}) => {
    let emailLog;

    try {
        // Validate required information
        if (!to || !subject || !html || !emailType) {
            throw new Error(
                'Recipient, subject, HTML content, and email type are required.'
            );
        }

        // Create an email log before attempting delivery
        emailLog = await EmailLog.create({
            user: userId,
            order: orderId,
            recipient: to,
            subject,
            emailType,
            status: 'pending',
            attempts: 0,
        });

        // Read API key
        const apiKey = process.env.RESEND_API_KEY?.trim();

        if (!apiKey) {
            throw new Error(
                'RESEND_API_KEY is missing. Check your .env configuration.'
            );
        }

        const resend = new Resend(apiKey);

        console.log('Email sender:', process.env.EMAIL_FROM);
        console.log('Email recipient:', to);

        // Record the sending attempt
        emailLog.attempts += 1;
        emailLog.lastAttemptAt = new Date();
        await emailLog.save();

        // Send email through Resend
        const { data, error } = await resend.emails.send({
            from: process.env.EMAIL_FROM,
            to,
            subject,
            html,
        });

        if (error) {
            emailLog.status = 'failed';
            emailLog.errorMessage = error.message || String(error);
            await emailLog.save();

            console.error('Resend email error:', error);

            return {
                success: false,
                error,
                emailLogId: emailLog._id,
            };
        }

        // Update successful email log
        emailLog.status = 'sent';
        emailLog.resendEmailId = data?.id || null;
        emailLog.sentAt = new Date();
        emailLog.errorMessage = null;

        await emailLog.save();

        console.log('Email sent:', data);

        return {
            success: true,
            data,
            emailLogId: emailLog._id,
        };

    } catch (error) {
        console.error('Email service error:', error);

        // Record failure where possible
        if (emailLog) {
            try {
                emailLog.status = 'failed';
                emailLog.errorMessage = error.message;
                await emailLog.save();
            } catch (logError) {
                console.error('Unable to update email log:', logError);
            }
        }

        return {
            success: false,
            error,
            emailLogId: emailLog?._id || null,
        };
    }
};