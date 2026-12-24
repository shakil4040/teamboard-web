export interface User {
  id: number
  name: string
  email: string
  roles: string[]
}

export interface AuthResponse {
  user: User
  token: string
}

// A small version of a user, used for project owner and task assignee
export interface UserSummary {
  id: number
  name: string
}

export interface Project {
  id: number
  name: string
  description: string | null
  owner?: UserSummary
  tasks_count?: number
  created_at: string
}

export type TaskStatus = 'todo' | 'in_progress' | 'done'
export type TaskPriority = 'low' | 'medium' | 'high'

export interface Task {
  id: number
  project_id: number
  title: string
  description: string | null
  status: TaskStatus
  priority: TaskPriority
  due_date: string | null
  assignee?: UserSummary | null
  created_at: string
}

// Laravel wraps single resources as { data: ... }
export interface ApiResource<T> {
  data: T
}

export interface PaginatedResponse<T> {
  data: T[]
  meta: {
    current_page: number
    last_page: number
    per_page: number
    total: number
  }
}