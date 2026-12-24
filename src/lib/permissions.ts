import type { Project, User } from '../types'

export function hasRole(user: User | null, ...roles: string[]): boolean {
  return !!user && roles.some((role) => user.roles.includes(role))
}

export function canCreateProject(user: User | null): boolean {
  return hasRole(user, 'admin', 'manager')
}

// Same rule as the Laravel ProjectPolicy: admin, or the project's owner
export function canManageProject(user: User | null, project: Project): boolean {
  if (!user) return false
  return user.roles.includes('admin') || project.owner?.id === user.id
}