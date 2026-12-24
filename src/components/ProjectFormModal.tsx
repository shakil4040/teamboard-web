import { useState, type FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createProject, updateProject } from '../api/projects'
import { getErrorMessage, getFieldErrors } from '../lib/errors'
import type { Project } from '../types'
import FieldError from './FieldError'
import Modal from './Modal'

interface ProjectFormModalProps {
  project?: Project // if given, we are editing; otherwise creating
  onClose: () => void
}

export default function ProjectFormModal({ project, onClose }: ProjectFormModalProps) {
  const queryClient = useQueryClient()
  const [name, setName] = useState(project?.name ?? '')
  const [description, setDescription] = useState(project?.description ?? '')

  const mutation = useMutation({
    mutationFn: () => {
      const payload = { name, description }
      return project ? updateProject(project.id, payload) : createProject(payload)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      if (project) {
        queryClient.invalidateQueries({ queryKey: ['project', project.id] })
      }
      onClose()
    },
  })

  const fieldErrors = getFieldErrors(mutation.error)
  const generalError = getErrorMessage(mutation.error)

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    mutation.mutate()
  }

  return (
    <Modal title={project ? 'Edit project' : 'New project'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {generalError && (
          <p className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">
            {generalError}
          </p>
        )}

        <div>
          <label className="mb-1 block text-sm font-medium" htmlFor="name">
            Name
          </label>
          <input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded border px-3 py-2 outline-none focus:border-blue-500"
          />
          <FieldError messages={fieldErrors.name} />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium" htmlFor="description">
            Description
          </label>
          <textarea
            id="description"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded border px-3 py-2 outline-none focus:border-blue-500"
          />
          <FieldError messages={fieldErrors.description} />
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