import type { RequestContext } from '@employee-nest/contracts'

declare global {
    namespace Express {
        interface Request {
            context: RequestContext
        }
    }
}

export type { RequestContext }
