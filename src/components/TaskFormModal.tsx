import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createTask, updateTask, type TaskPayload } from '../api/tasks'
import { fetchUsers } from '../api/users'
import { getErrorMessage, getFieldErrors } from '../lib/errors'
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from '../lib/taskOptions'
import type { Task, TaskPriority, TaskStatus } from '../types'
import FieldError from './FieldError'
import Modal from './Modal'

interface TaskFormModalProps {
  projectId: number
  task?: Task // if given, we are editing
  onClose: () => void
}

export default function TaskFormModal({ projectId, task, onClose }: TaskFormModalProps) {
  const queryClient = useQueryClient()
  const [title, setTitle] = useState(task?.title ?? '')
  const [description, setDescription] = useState(task?.description ?? '')
  const [status, setStatus] = useState<TaskStatus>(task?.status ?? 'todo')
  const [priority, setPriority] = useState<TaskPriority>(task?.priority ?? 'medium')
  const [dueDate, setDueDate] = useState(task?.due_date ?? '')
  const [assignedTo, setAssignedTo] = useState(task?.assignee ? String(task.assignee.id) : '')

  const usersQuery = useQuery({
    queryKey: ['users'],
    queryFn: fetchUsers,
    staleTime: 5 * 60 * 1000,
  })

  const mutation = useMutation({
    mutationFn: () => {
      const payload: TaskPayload = {
        title,
        description: description || null,
        status,
        priority,
        due_date: dueDate || null,
        assigned_to: assignedTo ? Number(assignedTo) : null,
      }
      return task
        ? updateTask(projectId, task.id, payload)
        : createTask(projectId, payload)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] })
      queryClient.invalidateQueries({ queryKey: ['project', projectId] })
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      onClose()
    },
  })

  const fieldErrors = getFieldErrors(mutation.error)
  const generalError = getErrorMessage(mutation.error)

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    mutation.mutate()
  }

  const inputClass =
    'w-full rounded border px-3 py-2 outline-none focus:border-blue-500'

  return (
    <Modal title={task ? 'Edit task' : 'New task'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {generalError && (
          <p className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">
            {generalError}
          </p>
        )}

        <div>
          <label className="mb-1 block text-sm font-medium" htmlFor="title">
            Title
          </label>
          <input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={inputClass}
          />
          <FieldError messages={fieldErrors.title} />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium" htmlFor="task-description">
            Description
          </label>
          <textarea
            id="task-description"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={inputClass}
          />
          <FieldError messages={fieldErrors.description} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor="status">
              Status
            </label>
            <select
              id="status"
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
              className={inputClass}
            >
              {STATUS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <FieldError messages={fieldErrors.status} />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor="priority">
              Priority
            </label>
            <select
              id="priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              className={inputClass}
            >
              {PRIORITY_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <FieldError messages={fieldErrors.priority} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor="due-date">
              Due date
            </label>
            <input
              id="due-date"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className={inputClass}
            />
            <FieldError messages={fieldErrors.due_date} />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor="assignee">
              Assign to
            </label>
            <select
              id="assignee"
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}
              className={inputClass}
            >
              <option value="">Unassigned</option>
              {usersQuery.data?.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
            <FieldError messages={fieldErrors.assigned_to} />
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded border px-4 py-2 hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={mutation.isPending}
            className="rounded bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {mutation.isPending ? 'Saving...' : 'Save'}
          </button>
        </div>
      </form>
    </Modal>
  )
}