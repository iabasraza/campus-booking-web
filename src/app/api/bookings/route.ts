import { getToken } from 'next-auth/jwt'
import { revalidatePath } from 'next/cache'
import { apiFetch } from '@/lib/api'
import { fail, passThrough, withLog } from '@/lib/with-log'

// The logged-in student's reservations.
export const GET = withLog('bookings.list', async (req, { correlationId }) => {
  const token = await getToken({ req })
  if (!token) return fail(401, 'Please log in')

  const res = await apiFetch('/bookings/mine', {
    cache: 'no-store',
    token: token.accessToken,
    correlationId,
  })
  return passThrough(res.status, await res.text())
})

export const POST = withLog('bookings.create', async (req, { correlationId }) => {
  const token = await getToken({ req })
  if (!token) return fail(401, 'Please log in')

  // The body goes through as it is: the API validates it.
  const res = await apiFetch('/bookings', {
    method: 'POST',
    body: await req.text(),
    token: token.accessToken,
    correlationId,
  })
  const body = await res.text()
  // The seat count changed, so rebuild this event's page.
  if (res.ok) revalidatePath(`/resources/${JSON.parse(body).resourceId}`)
  return passThrough(res.status, body)
})
