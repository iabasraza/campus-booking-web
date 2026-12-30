export type Role = 'student' | 'staff'

export type Resource = {
  id: number
  title: string
  venue: string
  startsAt: string
  capacity: number
  seatsLeft: number
}

export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled'

export type Booking = {
  id: number
  resourceId: number
  resourceTitle: string
  userId: number
  username: string
  seats: number
  status: BookingStatus
  createdAt: string
}

export type Page<T> = {
  data: T[]
  meta: { page: number; limit: number; total: number; totalPages: number }
}

export type ApiError = { error: { status: number; message: string } }
