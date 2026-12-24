import { describe, expect, it } from 'vitest'
import { canCreateProject, canManageProject, hasRole } from './permissions'
import type { Project, User } from '../types'

const makeUser = (id: number, roles: string[]): User => ({
  id,
  name: `User ${id}`,
  email: `user${id}@example.com`,
  roles,
})

const project: Project = {
  id: 1,
  name: 'Website',
  description: null,
  owner: { id: 2, name: 'Owner' },
  created_at: '2026-12-01T00:00:00Z',
}

describe('hasRole', () => {
  it('is false when there is no user', () => {
    expect(hasRole(null, 'admin')).toBe(false)
  })

  it('is true when the user has any of the roles', () => {
    expect(hasRole(makeUser(1, ['manager']), 'admin', 'manager')).toBe(true)
  })
})

describe('canCreateProject', () => {
  it('allows admins and managers only', () => {
    expect(canCreateProject(makeUser(1, ['admin']))).toBe(true)
    expect(canCreateProject(makeUser(1, ['manager']))).toBe(true)
    expect(canCreateProject(makeUser(1, ['member']))).toBe(false)
    expect(canCreateProject(null)).toBe(false)
  })
})

describe('canManageProject', () => {
  it('allows an admin on any project', () => {
    expect(canManageProject(makeUser(1, ['admin']), project)).toBe(true)
  })

  it('allows the owner', () => {
    expect(canManageProject(makeUser(2, ['manager']), project)).toBe(true)
  })

  it('denies another manager', () => {
    expect(canManageProject(makeUser(3, ['manager']), project)).toBe(false)
  })

  it('denies a logged-out visitor', () => {
    expect(canManageProject(null, project)).toBe(false)
  })
})