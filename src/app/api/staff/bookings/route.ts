import { getToken } from 'next-auth/jwt'
import { apiFetch } from '@/lib/api'
import { fail, passThrough, withLog } from '@/lib/with-log'

export const GET = withLog('staff.bookings.list', async (req, { correlationId }) => {
  const token = await getToken({ req })
  if (!token) return fail(401, 'Please log in')
  // Checked here too: this handler must be safe without the middleware.
  if (token.role !== 'staff') return fail(403, 'Staff only')

  const res = await apiFetch('/bookings', {
    cache: 'no-store',
    token: token.accessToken,
    correlationId,
  })
  return passThrough(res.status, await res.text())
})
