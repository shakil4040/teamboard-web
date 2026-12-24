import { useState } from 'react'
import { Link } from 'react-router-dom'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { fetchProjects } from '../api/projects'
import ProjectFormModal from '../components/ProjectFormModal'
import { useAuth } from '../context/AuthContext'
import { useDebounce } from '../hooks/useDebounce'
import { canCreateProject } from '../lib/permissions'

export default function ProjectsPage() {
  const { user } = useAuth()
  const [page, setPage] = useState(1)
  const [searchInput, setSearchInput] = useState('')
  const [creating, setCreating] = useState(false)
  const search = useDebounce(searchInput, 400)

  const { data, isPending, isError, isFetching } = useQuery({
    queryKey: ['projects', { page, search }],
    queryFn: () => fetchProjects({ page, search }),
    placeholderData: keepPreviousData,
  })

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Projects</h1>
        <div className="flex items-center gap-3">
          <input
            type="search"
            placeholder="Search projects..."
            value={searchInput}
            onChange={(e) => {
              setSearchInput(e.target.value)
              setPage(1)
            }}
            className="w-64 rounded border bg-white px-3 py-2 outline-none focus:border-blue-500"
          />
          {canCreateProject(user) && (
            <button
              onClick={() => setCreating(true)}
              className="rounded bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
            >
              New project
            </button>
          )}
        </div>
      </div>

      {isPending && <p className="text-gray-500">Loading projects...</p>}
      {isError && <p className="text-red-600">Could not load projects.</p>}

      {data && (
        <>
          {data.data.length === 0 ? (
            <p className="text-gray-500">No projects found.</p>
          ) : (
            <ul
              className={`grid gap-4 sm:grid-cols-2 ${isFetching ? 'opacity-60' : ''}`}
            >
              {data.data.map((project) => (
                <li key={project.id}>
                  <Link
                    to={`/projects/${project.id}`}
                    className="block rounded-lg border bg-white p-4 shadow-sm hover:border-blue-400"
                  >
                    <h2 className="font-semibold">{project.name}</h2>
                    {project.description && (
                      <p className="mt-1 line-clamp-2 text-sm text-gray-600">
                        {project.description}
                      </p>
                    )}
                    <p className="mt-3 text-xs text-gray-500">
                      Owner: {project.owner?.name ?? 'Unknown'} ·{' '}
                      {project.tasks_count ?? 0} tasks
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-6 flex items-center justify-between text-sm">
            <button
              onClick={() => setPage((p) => p - 1)}
              disabled={page <= 1}
              className="rounded border bg-white px-3 py-1 disabled:opacity-40"
            >
              Previous
            </button>
            <span>
              Page {data.meta.current_page} of {data.meta.last_page} (
              {data.meta.total} projects)
            </span>
            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={page >= data.meta.last_page}
              className="rounded border bg-white px-3 py-1 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </>
      )}

      {creating && <ProjectFormModal onClose={() => setCreating(false)} />}
    </div>
  )
}