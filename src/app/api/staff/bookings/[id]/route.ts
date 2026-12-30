import { getToken } from 'next-auth/jwt'
import { revalidatePath } from 'next/cache'
import { apiFetch } from '@/lib/api'
import { fail, passThrough, withLog } from '@/lib/with-log'

export const PATCH = withLog<{ id: string }>(
  'staff.bookings.status',
  async (req, { correlationId }, { params }) => {
    const token = await getToken({ req })
    if (!token) return fail(401, 'Please log in')
    if (token.role !== 'staff') return fail(403, 'Staff only')

    const { id } = await params
    // Only digits may go into the API path.
    if (!/^\d+$/.test(id)) return fail(404, 'Reservation not found')

    const res = await apiFetch(`/bookings/${id}/status`, {
      method: 'PATCH',
      body: await req.text(),
      token: token.accessToken,
      correlationId,
    })
    const body = await res.text()
    // Cancelling returns seats, so rebuild this event's page.
    if (res.ok) revalidatePath(`/resources/${JSON.parse(body).resourceId}`)
    return passThrough(res.status, body)
  },
)
