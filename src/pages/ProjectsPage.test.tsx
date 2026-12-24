import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fetchMe } from '../api/auth'
import { fetchProjects } from '../api/projects'
import ProtectedRoute from '../components/ProtectedRoute'
import { AuthProvider } from '../context/AuthContext'
import ProjectsPage from './ProjectsPage'

vi.mock('../api/auth', () => ({
  login: vi.fn(),
  fetchMe: vi.fn(),
  logout: vi.fn(),
}))

vi.mock('../api/projects', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../api/projects')>()),
  fetchProjects: vi.fn(),
}))

function renderProjectsPage(roles: string[]) {
  // A saved token makes AuthProvider call fetchMe() on start
  localStorage.setItem('teamboard_token', 'test-token')

  vi.mocked(fetchMe).mockResolvedValue({
    id: 1,
    name: 'Test User',
    email: 'test@example.com',
    roles,
  })

  vi.mocked(fetchProjects).mockResolvedValue({
    data: [
      {
        id: 1,
        name: 'Website redesign',
        description: 'Rebuild the company site',
        owner: { id: 2, name: 'Manager' },
        tasks_count: 3,
        created_at: '2026-12-01T00:00:00Z',
      },
    ],
    meta: { current_page: 1, last_page: 1, per_page: 10, total: 1 },
  })

  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <MemoryRouter initialEntries={['/projects']}>
          <Routes>
            <Route element={<ProtectedRoute />}>
              <Route path="/projects" element={<ProjectsPage />} />
            </Route>
            <Route path="/login" element={<p>Login page</p>} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>,
  )
}

describe('ProjectsPage', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.resetAllMocks()
  })

  it('shows the projects returned by the API', async () => {
    renderProjectsPage(['member'])

    expect(await screen.findByText('Website redesign')).toBeInTheDocument()
    expect(screen.getByText(/3 tasks/)).toBeInTheDocument()
  })

  it('shows the New project button to a manager', async () => {
    renderProjectsPage(['manager'])

    expect(
      await screen.findByRole('button', { name: 'New project' }),
    ).toBeInTheDocument()
  })

  it('hides the New project button from a member', async () => {
    renderProjectsPage(['member'])

    await screen.findByText('Website redesign') // wait until the page has loaded
    expect(
      screen.queryByRole('button', { name: 'New project' }),
    ).not.toBeInTheDocument()
  })

  it('searches after the user stops typing', async () => {
    renderProjectsPage(['member'])
    await screen.findByText('Website redesign')

    const user = userEvent.setup()
    await user.type(screen.getByPlaceholderText('Search projects...'), 'web')

    await waitFor(() =>
      expect(fetchProjects).toHaveBeenLastCalledWith({ page: 1, search: 'web' }),
    )
  })
})