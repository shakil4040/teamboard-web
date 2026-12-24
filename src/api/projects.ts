import { api } from './client'
import type { ApiResource, PaginatedResponse, Project } from '../types'

export interface ProjectsParams {
  page: number
  search: string
}

export interface ProjectPayload {
  name: string
  description?: string | null
}

export async function fetchProjects({
  page,
  search,
}: ProjectsParams): Promise<PaginatedResponse<Project>> {
  const { data } = await api.get<PaginatedResponse<Project>>('/projects', {
    params: { page, search: search || undefined },
  })
  return data
}

export async function fetchProject(id: number): Promise<Project> {
  const { data } = await api.get<ApiResource<Project>>(`/projects/${id}`)
  return data.data
}

export async function createProject(payload: ProjectPayload): Promise<Project> {
  const { data } = await api.post<ApiResource<Project>>('/projects', payload)
  return data.data
}

export async function updateProject(
  id: number,
  payload: ProjectPayload,
): Promise<Project> {
  const { data } = await api.patch<ApiResource<Project>>(`/projects/${id}`, payload)
  return data.data
}

export async function deleteProject(id: number): Promise<void> {
  await api.delete(`/projects/${id}`)
}