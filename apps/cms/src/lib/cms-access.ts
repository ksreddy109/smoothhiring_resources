import type { Access, FieldAccess, PayloadRequest } from 'payload'
type CmsIdentity = { id: string | number; collection?: string; role?: 'admin' | 'editor' }
const identity = (req: PayloadRequest): CmsIdentity | null => {
  const user = req.user as unknown as CmsIdentity | null
  return user?.collection === 'users' ? user : null
}
export const isCmsAdmin = ({ req }: { req: PayloadRequest }): boolean => identity(req)?.role === 'admin'
export const isCmsEditor = ({ req }: { req: PayloadRequest }): boolean => ['admin', 'editor'].includes(identity(req)?.role || '')
export const adminField: FieldAccess = args => isCmsAdmin(args)
export const ownUserOrAdmin: Access = ({ req }) => {
  if (isCmsAdmin({ req })) return true
  const user = identity(req)
  return user ? { id: { equals: user.id } } : false
}
export const infrastructureHidden = ({ user }: { user: unknown }): boolean => (user as CmsIdentity | null)?.role !== 'admin'
