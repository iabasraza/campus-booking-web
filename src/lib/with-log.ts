// Server only: shared wrapper and helpers for the route handlers.
import { NextResponse, type NextRequest } from 'next/server'
import type { Logger } from 'pino'
import { ApiUnreachableError } from './api'
import { logger } from './logger'
import type { ApiError } from './types'

type Meta = { log: Logger; correlationId: string }
type Context<P> = { params: Promise<P> }

export function fail(status: number, message: string) {
  return NextResponse.json<ApiError>({ error: { status, message } }, { status })
}

// Sends the API's status and JSON body on to the browser unchanged.
export function passThrough(status: number, body: string) {
  return new NextResponse(body, { status, headers: { 'content-type': 'application/json' } })
}

export function withLog<P = Record<string, never>>(
  name: string,
  handler: (req: NextRequest, meta: Meta, context: Context<P>) => Promise<Response>,
) {
  return async (req: NextRequest, context: Context<P>) => {
    const start = Date.now()
    // The middleware has already set this header.
    const correlationId = req.headers.get('x-correlation-id') ?? crypto.randomUUID()
    const log = logger.child({ correlationId, handler: name })
    const { method } = req
    const path = req.nextUrl.pathname
    log.info({ method, path }, 'request received')

    let response: Response
    try {
      response = await handler(req, { log, correlationId }, context)
    } catch (error) {
      log.error({ err: error }, 'request failed')
      response =
        error instanceof ApiUnreachableError
          ? fail(502, error.message)
          : fail(500, 'Something went wrong')
    }

    log.info(
      { method, path, status: response.status, durationMs: Date.now() - start },
      'request completed',
    )
    return response
  }
}
