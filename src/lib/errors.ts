import { isAxiosError } from 'axios'

// Laravel validation errors (422) look like { errors: { title: ["..."] } }
export function getFieldErrors(error: unknown): Record<string, string[]> {
  if (isAxiosError(error) && error.response?.status === 422) {
    return error.response.data?.errors ?? {}
  }
  return {}
}

// A general message for errors that are not field-specific
export function getErrorMessage(error: unknown): string | null {
  if (!error) return null
  if (isAxiosError(error)) {
    if (error.response?.status === 422) return null // shown next to the fields
    if (error.response?.status === 403) return 'You are not allowed to do this.'
  }
  return 'Something went wrong. Please try again.'
}