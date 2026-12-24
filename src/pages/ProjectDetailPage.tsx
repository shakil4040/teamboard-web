import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { deleteProject, fetchProject } from '../api/projects'
import { deleteTask, fetchTasks, updateTask } from '../api/tasks'
import ProjectFormModal from '../components/ProjectFormModal'
import TaskFormModal from '../components/TaskFormModal'
import { useAuth } from '../context/AuthContext'
import { canManageProject } from '../lib/permissions'
import { STATUS_OPTIONS } from '../lib/taskOptions'
import type { PaginatedResponse, Task, TaskStatus } from '../types'

export default function ProjectDetailPage() {
  const { projectId: projectIdParam } = useParams()
  const projectId = Number(projectIdParam)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { user } = useAuth()

  const [statusFilter, setStatusFilter] = useState<TaskStatus | ''>('')
  const [page, setPage] = useState(1)
  const [editingProject, setEditingProject] = useState(false)
  // null = closed, {} = create a task, { task } = edit that task
  const [taskModal, setTaskModal] = useState<{ task?: Task } | null>(null)

  const projectQuery = useQuery({
    queryKey: ['project', projectId],
    queryFn: () => fetchProject(projectId),
  })

  const tasksQuery = useQuery({
    queryKey: ['tasks', projectId, { status: statusFilter, page }],
    queryFn: () => fetchTasks({ projectId, page, status: statusFilter }),
    placeholderData: keepPreviousData,
  })

  const deleteProjectMutation = useMutation({
    mutationFn: () => deleteProject(projectId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      navigate('/projects')
    },
  })

  const deleteTaskMutation = useMutation({
    mutationFn: (taskId: number) => deleteTask(projectId, taskId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] })
      queryClient.invalidateQueries({ queryKey: ['project', projectId] })
      queryClient.invalidateQueries({ queryKey: ['projects'] })
    },
  })

  // Optimistic update: the UI changes immediately, and is rolled back if the API fails
  const statusMutation = useMutation({
    mutationFn: ({ taskId, status }: { taskId: number; status: TaskStatus }) =>
      updateTask(projectId, taskId, { status }),
    onMutate: async ({ taskId, status }) => {
      await queryClient.cancelQueries({ queryKey: ['tasks', projectId] })

      const previous = queryClient.getQueriesData<PaginatedResponse<Task>>({
        queryKey: ['tasks', projectId],
      })

      queryClient.setQueriesData<PaginatedResponse<Task>>(
        { queryKey: ['tasks', projectId] },
        (old) =>
          old
            ? {
                ...old,
                data: old.data.map((t) => (t.id === taskId ? { ...t, status } : t)),
              }
            : old,
      )

      return { previous }
    },
    onError: (_error, _variables, context) => {
      context?.previous.forEach(([key, data]) => queryClient.setQueryData(key, data))
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] })
    },
  })

  if (projectQuery.isPending) {
    return <p className="text-gray-500">Loading project...</p>
  }

  if (projectQuery.isError) {
    return (
      <div>
        <p className="text-red-600">Project not found.</p>
        <Link to="/projects" className="text-blue-600 hover:underline">
          Back to projects
        </Link>
      </div>
    )
  }

  const project = projectQuery.data
  const canManage = canManageProject(user, project)
  const tasks = tasksQuery.data

  return (
    <div>
      <Link to="/projects" className="text-sm text-blue-600 hover:underline">
        ← All projects
      </Link>

      <div className="mt-2 mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{project.name}</h1>
          {project.description && (
            <p className="mt-1 text-gray-600">{project.description}</p>
          )}
          <p className="mt-2 text-xs text-gray-500">
            Owner: {project.owner?.name ?? 'Unknown'} · {project.tasks_count ?? 0} tasks
          </p>
        </div>

        {canManage && (
          <div className="flex gap-2">
            <button
              onClick={() => setEditingProject(true)}
              className="rounded border bg-white px-3 py-1 text-sm hover:bg-gray-100"
            >
              Edit
            </button>
            <button
              onClick={() => {
                if (window.confirm('Delete this project and all its tasks?')) {
                  deleteProjectMutation.mutate()
                }
              }}
              disabled={deleteProjectMutation.isPending}
              className="rounded border border-red-300 bg-white px-3 py-1 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
            >
              Delete
            </button>
          </div>
        )}
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold">Tasks</h2>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as TaskStatus | '')
              setPage(1)
            }}
            className="rounded border bg-white px-2 py-1 text-sm"
          >
            <option value="">All statuses</option>
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        {canManage && (
          <button
            onClick={() => setTaskModal({})}
            className="rounded bg-blue-600 px-3 py-1 text-sm font-medium text-white hover:bg-blue-700"
          >
            New task
          </button>
        )}
      </div>

      {statusMutation.isError && (
        <p className="mb-2 text-sm text-red-600">Could not update the task status.</p>
      )}

      {tasksQuery.isPending && <p className="text-gray-500">Loading tasks...</p>}
      {tasksQuery.isError && <p className="text-red-600">Could not load tasks.</p>}

      {tasks && (
        <>
          {tasks.data.length === 0 ? (
            <p className="text-gray-500">No tasks found.</p>
          ) : (
            <ul
              className={`divide-y rounded-lg border bg-white ${
                tasksQuery.isFetching ? 'opacity-60' : ''
              }`}
            >
              {tasks.data.map((task) => (
                <li
                  key={task.id}
                  className="flex flex-wrap items-center justify-between gap-3 p-4"
                >
                  <div>
                    <p className="font-medium">{task.title}</p>
                    <p className="text-xs text-gray-500">
                      {task.priority} priority ·{' '}
                      {task.assignee ? `Assigned to ${task.assignee.name}` : 'Unassigned'}
                      {task.due_date && ` · Due ${task.due_date}`}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {canManage ? (
                      <select
                        value={task.status}
                        onChange={(e) =>
                          statusMutation.mutate({
                            taskId: task.id,
                            status: e.target.value as TaskStatus,
                          })
                        }
                        className="rounded border bg-white px-2 py-1 text-sm"
                      >
                        {STATUS_OPTIONS.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span className="rounded bg-gray-100 px-2 py-1 text-xs">
                        {STATUS_OPTIONS.find((o) => o.value === task.status)?.label}
                      </span>
                    )}

                    {canManage && (
                      <>
                        <button
                          onClick={() => setTaskModal({ task })}
                          className="rounded border px-2 py-1 text-sm hover:bg-gray-100"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm('Delete this task?')) {
                              deleteTaskMutation.mutate(task.id)
                            }
                          }}
                          className="rounded border border-red-300 px-2 py-1 text-sm text-red-600 hover:bg-red-50"
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-4 flex items-center justify-between text-sm">
            <button
              onClick={() => setPage((p) => p - 1)}
              disabled={page <= 1}
              className="rounded border bg-white px-3 py-1 disabled:opacity-40"
            >
              Previous
            </button>
            <span>
              Page {tasks.meta.current_page} of {tasks.meta.last_page} (
              {tasks.meta.total} tasks)
            </span>
            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={page >= tasks.meta.last_page}
              className="rounded border bg-white px-3 py-1 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </>
      )}

      {editingProject && (
        <ProjectFormModal project={project} onClose={() => setEditingProject(false)} />
      )}
      {taskModal && (
        <TaskFormModal
          projectId={projectId}
          task={taskModal.task}
          onClose={() => setTaskModal(null)}
        />
      )}
    </div>
  )
}