import { api } from './client'
import type {
  ApiResource,
  PaginatedResponse,
  Task,
  TaskPriority,
  TaskStatus,
} from '../types'

export interface TasksParams {
  projectId: number
  page: number
  status: TaskStatus | ''
}

export interface TaskPayload {
  title?: string
  description?: string | null
  status?: TaskStatus
  priority?: TaskPriority
  due_date?: string | null
  assigned_to?: number | null
}

export async function fetchTasks({
  projectId,
  page,
  status,
}: TasksParams): Promise<PaginatedResponse<Task>> {
  const { data } = await api.get<PaginatedResponse<Task>>(
    `/projects/${projectId}/tasks`,
    { params: { page, status: status || undefined } },
  )
  return data
}

export async function createTask(
  projectId: number,
  payload: TaskPayload,
): Promise<Task> {
  const { data } = await api.post<ApiResource<Task>>(
    `/projects/${projectId}/tasks`,
    payload,
  )
  return data.data
}

export async function updateTask(
  projectId: number,
  taskId: number,
  payload: TaskPayload,
): Promise<Task> {
  const { data } = await api.patch<ApiResource<Task>>(
    `/projects/${projectId}/tasks/${taskId}`,
    payload,
  )
  return data.data
}

export async function deleteTask(projectId: number, taskId: number): Promise<void> {
  await api.delete(`/projects/${projectId}/tasks/${taskId}`)
}