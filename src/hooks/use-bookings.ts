'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Booking, Page, Resource } from '@/lib/types'

class RequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message)
  }
}

// Calls our own route handlers and throws the API's message on failure.
async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init)
  const body = await res.json().catch(() => null)
  if (!res.ok) throw new RequestError(body?.error?.message ?? 'Something went wrong', res.status)
  return body
}

// Retry server problems twice; a 4xx answer will not change.
const retry = (count: number, error: Error) =>
  count < 2 && !(error instanceof RequestError && error.status < 500)

const bookingsKey = ['bookings']
const resourcesKey = ['resources']

export function useBookings() {
  return useQuery({
    queryKey: bookingsKey,
    queryFn: async () => (await request<{ data: Booking[] }>('/api/bookings')).data,
    retry,
  })
}

export function useResources() {
  return useQuery({
    queryKey: resourcesKey,
    queryFn: async () => (await request<Page<Resource>>('/api/resources?limit=100')).data,
    retry,
  })
}

type NewBooking = { resourceId: number; resourceTitle: string; seats: number }

export function useCreateBooking() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ resourceId, seats }: NewBooking) =>
      request<Booking>('/api/bookings', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ resourceId, seats }),
      }),
    // Show the reservation at once, before the server answers.
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey: bookingsKey })
      const previous = queryClient.getQueryData<Booking[]>(bookingsKey)
      const temporary: Booking = {
        ...input,
        id: -Date.now(), // a negative id marks a reservation that is not saved yet
        userId: 0,
        username: '',
        status: 'pending',
        createdAt: new Date().toISOString(),
      }
      queryClient.setQueryData<Booking[]>(bookingsKey, [temporary, ...(previous ?? [])])
      return { previous }
    },
    // Roll back to the list from before.
    onError: (_error, _input, context) => {
      queryClient.setQueryData(bookingsKey, context?.previous ?? [])
    },
    // Success or failure, fetch what the server really has.
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: bookingsKey }),
        queryClient.invalidateQueries({ queryKey: resourcesKey }),
      ]),
  })
}
