import { scryptSync, timingSafeEqual } from 'node:crypto'
import express from 'express'
import jwt from 'jsonwebtoken'
import { bookings, resources, users } from './data.js'

const secret =
  process.env.JWT_SECRET ||
  (process.env.NODE_ENV !== 'production' ? 'dev-only-secret' : undefined)
if (!secret) throw new Error('JWT_SECRET is required in production')

// Allowed status changes. Statuses only move forward.
const transitions = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
}

const app = express()
const json = express.json()

function fail(res, status, message) {
  res.status(status).json({ error: { status, message } })
}

// One JSON log line per request.
app.use((req, res, next) => {
  const start = Date.now()
  const { method, path } = req
  res.on('finish', () => {
    console.log(
      JSON.stringify({
        time: new Date().toISOString(),
        correlationId: req.get('x-correlation-id') ?? null,
        method,
        path,
        status: res.statusCode,
        durationMs: Date.now() - start,
      }),
    )
  })
  next()
})

// Checks the token (401) and then the role (403).
function requireRole(role) {
  return (req, res, next) => {
    const [scheme, token] = (req.get('authorization') ?? '').split(' ')
    try {
      if (scheme !== 'Bearer') throw new Error('No token')
      req.user = jwt.verify(token, secret, { algorithms: ['HS256'] })
    } catch {
      return fail(res, 401, 'Missing or invalid token')
    }
    if (req.user.role !== role) return fail(res, 403, `Only ${role} accounts can do this`)
    next()
  }
}

// Turns a query value into an integer in range, or the fallback.
function toInt(value, fallback, max = Number.MAX_SAFE_INTEGER) {
  const n = Number(value)
  return Number.isInteger(n) && n >= 1 && n <= max ? n : fallback
}

const newestFirst = (list) => [...list].sort((a, b) => b.id - a.id)

app.post('/api/v1/auth/login', json, (req, res) => {
  const { username, password } = req.body ?? {}
  if (typeof username !== 'string' || typeof password !== 'string') {
    return fail(res, 422, 'Username and password are required')
  }
  const user = users.find((u) => u.username === username)
  if (!user || !timingSafeEqual(scryptSync(password, user.salt, 64), user.hash)) {
    return fail(res, 401, 'Invalid username or password')
  }
  const profile = { id: user.id, username: user.username, role: user.role }
  res.json({ accessToken: jwt.sign(profile, secret, { expiresIn: '8h' }), user: profile })
})

app.get('/api/v1/resources', (req, res) => {
  const page = toInt(req.query.page, 1)
  const limit = toInt(req.query.limit, 6, 100)
  const q = String(req.query.q ?? '').trim().toLowerCase()
  const found = resources.filter(
    (r) => r.title.toLowerCase().includes(q) || r.venue.toLowerCase().includes(q),
  )
  res.json({
    data: found.slice((page - 1) * limit, page * limit),
    meta: { page, limit, total: found.length, totalPages: Math.ceil(found.length / limit) },
  })
})

app.get('/api/v1/resources/:id', (req, res) => {
  const resource = resources.find((r) => String(r.id) === req.params.id)
  if (!resource) return fail(res, 404, 'Event not found')
  res.json(resource)
})

app.post('/api/v1/bookings', requireRole('student'), json, (req, res) => {
  const { resourceId, seats } = req.body ?? {}
  if (!Number.isInteger(resourceId) || resourceId < 1) {
    return fail(res, 422, 'resourceId must be a positive integer')
  }
  if (!Number.isInteger(seats) || seats < 1 || seats > 10) {
    return fail(res, 422, 'seats must be an integer from 1 to 10')
  }
  const resource = resources.find((r) => r.id === resourceId)
  if (!resource) return fail(res, 404, 'Event not found')
  if (seats > resource.seatsLeft) return fail(res, 409, 'No seats left')

  resource.seatsLeft -= seats
  const booking = {
    id: bookings.length + 1,
    resourceId,
    resourceTitle: resource.title,
    userId: req.user.id,
    username: req.user.username,
    seats,
    status: 'pending',
    createdAt: new Date().toISOString(),
  }
  bookings.push(booking)
  res.status(201).json(booking)
})

app.get('/api/v1/bookings/mine', requireRole('student'), (req, res) => {
  res.json({ data: newestFirst(bookings.filter((b) => b.userId === req.user.id)) })
})

// Extension to the exam contract: staff need a list before they can change a status.
app.get('/api/v1/bookings', requireRole('staff'), (req, res) => {
  res.json({ data: newestFirst(bookings) })
})

app.patch('/api/v1/bookings/:id/status', requireRole('staff'), json, (req, res) => {
  const { status } = req.body ?? {}
  if (!Object.hasOwn(transitions, status)) return fail(res, 422, 'Unknown status')
  const booking = bookings.find((b) => String(b.id) === req.params.id)
  if (!booking) return fail(res, 404, 'Reservation not found')
  if (!transitions[booking.status].includes(status)) {
    return fail(res, 409, `Illegal transition ${booking.status} -> ${status}`)
  }
  booking.status = status
  if (status === 'cancelled') {
    resources.find((r) => r.id === booking.resourceId).seatsLeft += booking.seats
  }
  res.json(booking)
})

app.use((req, res) => fail(res, 404, 'Route not found'))

// Express recognises an error handler by its four arguments.
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err)
  const status = err.status ?? 500
  const message = err.type === 'entity.parse.failed' ? 'Malformed JSON' : 'Request failed'
  fail(res, status, message)
})

// server.js listens locally; on Vercel this default export is the entry point.
export default app
