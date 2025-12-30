import { BaseRepository } from './base.repository'
import { TenantModel, type TenantDocument } from '../models/tenant.model'

export class TenantRepository extends BaseRepository<TenantDocument> {
    constructor(context: any) {
        super(TenantModel, context)
    }

    // Custom method to find by subdomain (Public access usually?)
    // Note: This overrides strict tenant scoping rules effectively for this specific query
    // which is needed for resolving "Who is this?" before we have a context.
    // BUT we should be careful. 
    // Actually, this method is usually called by a "Public" service during auth/hydration
    // where we might not have a full context yet.
    async findBySubdomain(subdomain: string): Promise<TenantDocument | null> {
        return this.model.findOne({ subdomain })
    }
}
