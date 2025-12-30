import mongoose, { Schema, Document } from 'mongoose'
import type { User, UserRole } from '@employee-nest/contracts'

export interface UserDocument extends Document, Omit<User, 'id'> {
    _id: mongoose.Types.ObjectId
    passwordHash: string
}

const UserSchema = new Schema<UserDocument>({
    email: { type: String, required: true, unique: true, index: true },
    passwordHash: { type: String, required: true },
    name: { type: String, required: true },
    role: {
        type: String,
        enum: ['SUPER_ADMIN', 'TENANT_ADMIN', 'HR', 'MANAGER', 'EMPLOYEE'],
        required: true
    },
    tenantId: { type: String, index: true }, // Not ObjectId because it might be null for Super Admin, but usually we prefer ObjectId for consistency if it exists. 
    // However, the contract defines tenantId as string. 
    // In Mongoose, we can store it as String (which is ObjectId.toString()) or Schema.Types.ObjectId.
    // Given the strict separation, let's keep it as string to match contract for now, or use automated casting.
    // Better: Helper to ensure it stores as string 
}, {
    timestamps: true,
    toJSON: {
        transform: function (doc, ret) {
            ret.id = ret._id.toString()
            delete ret._id
            delete ret.__v
            delete ret.passwordHash // NEVER return password
        }
    }
})

// Compound index for tenant scoping if valid? 
// No, creating unique email globally is fine for now, but in multi-tenant sometimes email reused across tenants? 
// For this architecture, email is unique system-wide (simple auth).

export const UserModel = mongoose.model<UserDocument>('User', UserSchema)
