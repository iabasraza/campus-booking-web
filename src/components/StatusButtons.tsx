'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import type { BookingStatus } from '@/lib/types'

// Only the moves the API allows get a button.
const actions: Record<BookingStatus, { status: BookingStatus; label: string }[]> = {
  pending: [
    { status: 'confirmed', label: 'Confirm' },
    { status: 'cancelled', label: 'Cancel' },
  ],
  confirmed: [
    { status: 'completed', label: 'Complete' },
    { status: 'cancelled', label: 'Cancel' },
  ],
  completed: [],
  cancelled: [],
}

export default function StatusButtons({ id, status }: { id: number; status: BookingStatus }) {
  const router = useRouter()
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const [refreshing, startTransition] = useTransition()

  async function change(next: BookingStatus) {
    setSending(true)
    setError('')
    const res = await fetch(`/api/staff/bookings/${id}`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ status: next }),
    }).catch(() => null)
    if (!res?.ok) {
      const body = await res?.json().catch(() => null)
      setError(body?.error?.message ?? 'Something went wrong')
    }
    setSending(false)
    // Ask the server to render the list again.
    startTransition(() => router.refresh())
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {actions[status].map((action) => (
        <button
          key={action.status}
          type="button"
          disabled={sending || refreshing}
          onClick={() => change(action.status)}
          className="cursor-pointer rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium hover:border-indigo-600 disabled:opacity-60"
        >
          {action.label}
        </button>
      ))}
      {error && (
        <p role="alert" className="text-sm text-red-800">
          {error}
        </p>
      )}
    </div>
  )
}
