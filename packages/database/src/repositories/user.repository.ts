import { BaseRepository } from './base.repository'
import { UserModel, type UserDocument } from '../models/user.model'

export class UserRepository extends BaseRepository<UserDocument> {
    constructor(context: any) {
        super(UserModel, context)
    }

    async findByEmail(email: string): Promise<UserDocument | null> {
        // Find user by email.
        // We might want to allow this globally for login (finding who the user is).
        // If context is minimal (e.g. just logging in), we might not have tenantId yet.
        return this.model.findOne({ email })
    }
}
