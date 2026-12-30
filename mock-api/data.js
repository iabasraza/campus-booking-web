// In-memory data. Everything resets when the server restarts.
import { randomBytes, scryptSync } from 'node:crypto'

function makeUser(id, username, role) {
  const salt = randomBytes(16)
  return { id, username, role, salt, hash: scryptSync('pass1234', salt, 64) }
}

export const users = [makeUser(1, 'student1', 'student'), makeUser(2, 'staff1', 'staff')]

// [title, venue, start (Pakistan time), capacity, seats left]
const events = [
  ['AI Workshop', 'CS Lab 1', '2027-02-05T10:00', 30, 0],
  ['Web Security Seminar', 'Auditorium A', '2027-02-12T14:00', 100, 2],
  ['Cloud Computing Bootcamp', 'CS Lab 2', '2027-02-19T09:00', 40, 25],
  ['Career Fair', 'Main Hall', '2027-02-26T11:00', 300, 180],
  ['Hackathon Kickoff', 'Innovation Center', '2027-03-05T17:00', 80, 46],
  ['Robotics Showcase', 'Engineering Block', '2027-03-12T13:00', 60, 33],
  ['Research Poster Day', 'Library Gallery', '2027-03-19T10:00', 120, 97],
  ['Open Source Meetup', 'Seminar Room 3', '2027-03-26T16:00', 35, 12],
  ['Data Science Talk', 'Auditorium B', '2027-04-02T15:00', 150, 88],
  ['Mobile App Workshop', 'CS Lab 1', '2027-04-09T10:00', 30, 9],
  ['Entrepreneurship Panel', 'Main Hall', '2027-04-16T14:00', 200, 143],
  ['Photography Walk', 'Central Lawn', '2027-04-23T08:00', 25, 18],
  ['Game Development Jam', 'Innovation Center', '2027-05-07T09:00', 50, 21],
  ['Alumni Networking Night', 'Banquet Hall', '2027-05-14T19:00', 90, 54],
]

export const resources = events.map(([title, venue, start, capacity, seatsLeft], i) => ({
  id: i + 1,
  title,
  venue,
  startsAt: `${start}:00+05:00`,
  capacity,
  seatsLeft,
}))

export const bookings = []
