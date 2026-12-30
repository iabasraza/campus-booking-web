import { apiFetch } from '@/lib/api'
import { passThrough, withLog } from '@/lib/with-log'

// Public, like the API endpoint behind it. Used by the event list in the booking form.
export const GET = withLog('resources.list', async (req, { correlationId }) => {
  const res = await apiFetch(`/resources${req.nextUrl.search}`, {
    cache: 'no-store',
    correlationId,
  })
  return passThrough(res.status, await res.text())
})
