import mongoose, { Schema, Document } from 'mongoose'
import type { Tenant, TenantStatus, TenantSettings, TenantSubscription } from '@employee-nest/contracts'

export interface TenantDocument extends Document, Omit<Tenant, 'id'> {
    _id: mongoose.Types.ObjectId
}

const TenantSettingsSchema = new Schema<TenantSettings>({
    timezone: { type: String, default: 'Asia/Kolkata' },
    dateFormat: { type: String, default: 'DD/MM/YYYY' },
    currency: { type: String, default: 'INR' },
    workWeekStart: { type: String, enum: ['SUNDAY', 'MONDAY'], default: 'MONDAY' },
}, { _id: false })

const TenantSubscriptionSchema = new Schema<TenantSubscription>({
    plan: { type: String, enum: ['FREE', 'STARTER', 'PROFESSIONAL', 'ENTERPRISE'], required: true },
    validUntil: { type: Date, required: true },
    maxEmployees: { type: Number, required: true },
    features: [{ type: String }],
}, { _id: false })

const TenantSchema = new Schema<TenantDocument>({
    name: { type: String, required: true },
    subdomain: { type: String, required: true, unique: true, index: true },
    status: {
        type: String,
        enum: ['PENDING', 'ACTIVE', 'SUSPENDED', 'CANCELLED', 'DELETED'],
        default: 'PENDING'
    },
    settings: { type: TenantSettingsSchema, default: () => ({}) },
    subscription: { type: TenantSubscriptionSchema, required: true },
}, {
    timestamps: true,
    toJSON: {
        transform: function (doc, ret) {
            ret.id = ret._id.toString()
            delete ret._id
            delete ret.__v
        }
    }
})

export const TenantModel = mongoose.model<TenantDocument>('Tenant', TenantSchema)
