import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { login } from '../api/auth'
import { AuthProvider } from '../context/AuthContext'
import LoginPage from './LoginPage'

vi.mock('../api/auth', () => ({
  login: vi.fn(),
  fetchMe: vi.fn(),
  logout: vi.fn(),
}))

function renderLoginPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <MemoryRouter initialEntries={['/login']}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/projects" element={<p>Projects page</p>} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>,
  )
}

describe('LoginPage', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.resetAllMocks()
  })

  it('logs in and goes to the projects page', async () => {
    vi.mocked(login).mockResolvedValue({
      user: { id: 1, name: 'Manager', email: 'manager@example.com', roles: ['manager'] },
      token: 'abc123',
    })

    renderLoginPage()
    const user = userEvent.setup()

    await user.type(screen.getByLabelText('Email'), 'manager@example.com')
    await user.type(screen.getByLabelText('Password'), 'password123')
    await user.click(screen.getByRole('button', { name: 'Log in' }))

    expect(await screen.findByText('Projects page')).toBeInTheDocument()
    expect(login).toHaveBeenCalledWith({
      email: 'manager@example.com',
      password: 'password123',
    })
    expect(localStorage.getItem('teamboard_token')).toBe('abc123')
  })

  it('shows the server error when the credentials are wrong', async () => {
    // Looks like the error Axios throws for a Laravel 422 response
    const error = Object.assign(new Error('Request failed with status code 422'), {
      isAxiosError: true,
      response: {
        status: 422,
        data: { errors: { email: ['The provided credentials are incorrect.'] } },
      },
    })
    vi.mocked(login).mockRejectedValue(error)

    renderLoginPage()
    const user = userEvent.setup()

    await user.type(screen.getByLabelText('Email'), 'manager@example.com')
    await user.type(screen.getByLabelText('Password'), 'wrong-password')
    await user.click(screen.getByRole('button', { name: 'Log in' }))

    expect(
      await screen.findByText('The provided credentials are incorrect.'),
    ).toBeInTheDocument()
    expect(screen.queryByText('Projects page')).not.toBeInTheDocument()
  })
})