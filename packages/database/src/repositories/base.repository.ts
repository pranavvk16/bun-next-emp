import { Model, FilterQuery, UpdateQuery, Types } from 'mongoose'
import type { RequestContext } from '@employee-nest/contracts'

export abstract class BaseRepository<T> {
    constructor(
        protected readonly model: Model<T>,
        protected readonly context: RequestContext
    ) { }

    protected getQuery(query: FilterQuery<T> = {}): FilterQuery<T> {
        // If super admin, allow bypassing tenant scope if explicitly needed
        // BUT strict default is to scope by tenant
        if (this.context.role === 'SUPER_ADMIN' && !this.context.tenantId) {
            return query
        }

        if (!this.context.tenantId) {
            throw new Error('Tenant context required for this operation')
        }

        return { ...query, tenantId: this.context.tenantId }
    }

    async findAll(filter: FilterQuery<T> = {}): Promise<T[]> {
        return this.model.find(this.getQuery(filter)).sort({ createdAt: -1 } as any)
    }

    async findById(id: string): Promise<T | null> {
        return this.model.findOne({ ...this.getQuery(), _id: id })
    }

    async create(data: Partial<T>): Promise<T> {
        if (!this.context.tenantId && this.context.role !== 'SUPER_ADMIN') {
            throw new Error('Tenant context required for creation')
        }

        const payload = {
            ...data,
            tenantId: this.context.tenantId,
        }

        return this.model.create(payload)
    }

    async update(id: string, data: UpdateQuery<T>): Promise<T | null> {
        return this.model.findOneAndUpdate(
            { ...this.getQuery(), _id: id },
            data,
            { new: true, runValidators: true }
        )
    }

    async delete(id: string): Promise<boolean> {
        const result = await this.model.deleteOne({ ...this.getQuery(), _id: id })
        return result.deletedCount > 0
    }

    async count(filter: FilterQuery<T> = {}): Promise<number> {
        return this.model.countDocuments(this.getQuery(filter))
    }
}
