// Server only: never import this file from a Client Component.
import type { Page, Resource } from './types'

const baseUrl = process.env.API_BASE_URL ?? 'http://localhost:4000'

// Thrown when no answer at all came back from the API.
export class ApiUnreachableError extends Error {}

type ApiInit = RequestInit & { token?: string; correlationId?: string }

// `path` starts after /api/v1, for example '/resources'.
export function apiFetch(path: string, init: ApiInit = {}): Promise<Response> {
  const { token, correlationId, ...options } = init
  const headers = new Headers(options.headers)
  if (options.body) headers.set('content-type', 'application/json')
  if (token) headers.set('authorization', `Bearer ${token}`)
  if (correlationId) headers.set('x-correlation-id', correlationId)
  return fetch(`${baseUrl}/api/v1${path}`, { ...options, headers }).catch((cause) => {
    throw new ApiUnreachableError('The booking service is not responding', { cause })
  })
}

export async function getResources({
  page = 1,
  limit = 6,
  q = '',
  correlationId = '',
}): Promise<Page<Resource>> {
  const query = new URLSearchParams({ page: String(page), limit: String(limit), q })
  const res = await apiFetch(`/resources?${query}`, { cache: 'no-store', correlationId })
  if (!res.ok) throw new Error(`API error ${res.status}`)
  return res.json()
}

export async function getResource(id: string | number): Promise<Resource | null> {
  // Cached for 60 seconds so that the detail page can use ISR.
  const res = await apiFetch(`/resources/${id}`, { next: { revalidate: 60 } })
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`API error ${res.status}`)
  return res.json()
}
