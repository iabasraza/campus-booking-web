'use client'

import { useState } from 'react'
import { useCreateBooking, useResources } from '@/hooks/use-bookings'

export default function BookingForm({ initialResourceId = '' }: { initialResourceId?: string }) {
  const resources = useResources()
  const create = useCreateBooking()
  const [resourceId, setResourceId] = useState(initialResourceId)
  const [seats, setSeats] = useState('1')
  const [invalid, setInvalid] = useState('')

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    create.reset() // clear the previous server error
    const resource = resources.data?.find((r) => String(r.id) === resourceId)
    const count = Number(seats)
    if (!resource) return setInvalid('Please choose an event')
    if (!Number.isInteger(count) || count < 1 || count > 10) {
      return setInvalid('Seats must be between 1 and 10')
    }
    setInvalid('')
    create.mutate({ resourceId: resource.id, resourceTitle: resource.title, seats: count })
  }

  const input = 'rounded-md border border-slate-300 bg-white px-3 py-2'
  const error = invalid || create.error?.message || resources.error?.message

  // noValidate: our own messages are shown instead of the browser's.
  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4"
    >
      <h2 className="text-lg font-semibold">New reservation</h2>
      <label htmlFor="event" className="text-sm font-medium">
        Event
      </label>
      <select
        id="event"
        value={resourceId}
        onChange={(e) => setResourceId(e.target.value)}
        className={input}
      >
        <option value="">{resources.isPending ? 'Loading events…' : 'Choose an event'}</option>
        {resources.data?.map((r) => (
          // Full events stay selectable: the server is the one that refuses them.
          <option key={r.id} value={r.id}>
            {r.title} ({r.seatsLeft > 0 ? `${r.seatsLeft} seats left` : 'Fully booked'})
          </option>
        ))}
      </select>
      <label htmlFor="seats" className="text-sm font-medium">
        Seats
      </label>
      <input
        id="seats"
        type="number"
        min={1}
        max={10}
        value={seats}
        onChange={(e) => setSeats(e.target.value)}
        className={input}
      />
      {error && (
        <p role="alert" className="rounded-md bg-red-50 p-3 text-red-800">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={create.isPending}
        className="rounded-md bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
      >
        {create.isPending ? 'Reserving…' : 'Reserve'}
      </button>
    </form>
  )
}
