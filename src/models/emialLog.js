import mongoose from 'mongoose';

const { Schema } = mongoose;

const emailLogSchema = new Schema(
    {
        // Customer who should receive the email
        user: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            default: null,
        },

        // Related order
        order: {
            type: Schema.Types.ObjectId,
            ref: 'Order',
            default: null,
        },

        recipient: {
            type: String,
            required: true,
            trim: true,
            lowercase: true,
        },

        subject: {
            type: String,
            required: true,
            trim: true,
        },

        emailType: {
            type: String,
            required: true,
            enum: [
                'order_confirmation',
                'order_status',
                'payment_status',
            ],
        },

        status: {
            type: String,
            enum: ['pending', 'sent', 'failed'],
            default: 'pending',
        },

        // Number of times sending has been attempted
        attempts: {
            type: Number,
            default: 0,
            min: 0,
        },

        resendEmailId: {
            type: String,
            default: null,
        },

        errorMessage: {
            type: String,
            default: null,
        },

        lastAttemptAt: {
            type: Date,
            default: null,
        },

        sentAt: {
            type: Date,
            default: null,
        },

        nextRetryAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

// Indexes for efficient notification searches
emailLogSchema.index({ status: 1, nextRetryAt: 1 });
emailLogSchema.index({ order: 1, createdAt: -1 });
emailLogSchema.index({ recipient: 1, createdAt: -1 });

const EmailLog = mongoose.model('EmailLog', emailLogSchema);

export default EmailLog;