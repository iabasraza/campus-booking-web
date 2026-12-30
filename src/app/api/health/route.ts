import { NextResponse } from 'next/server'
import { apiFetch } from '@/lib/api'
import { withLog } from '@/lib/with-log'

export const dynamic = 'force-dynamic'

export const GET = withLog('health', async (req, { correlationId }) => {
  const up = await apiFetch('/resources?limit=1', {
    cache: 'no-store',
    signal: AbortSignal.timeout(3000),
    correlationId,
  }).then(
    (res) => res.ok,
    () => false,
  )

  return NextResponse.json(
    {
      status: up ? 'ok' : 'degraded',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      dependencies: { api: up ? 'up' : 'down' },
    },
    { status: up ? 200 : 503 },
  )
})
