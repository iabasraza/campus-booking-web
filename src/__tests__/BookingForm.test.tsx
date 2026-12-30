import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import BookingForm from '@/components/BookingForm'
import BookingList from '@/components/BookingList'

// Only fetch is faked, so the real queries, mutation and rollback code run.
const fetchMock = jest.fn()
let queryClient: QueryClient

beforeEach(() => {
  fetchMock.mockReset()
  global.fetch = fetchMock
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
})

afterEach(() => queryClient.clear())

// The parts of a Response that the hooks use.
const reply = (status: number, body: unknown) => ({
  ok: status < 300,
  status,
  json: async () => body,
})

// A promise the test resolves when it wants the "server" to answer.
function deferred() {
  let resolve!: (value: unknown) => void
  const promise = new Promise((r) => (resolve = r))
  return { promise, resolve }
}

const fullEvent = {
  id: 1,
  title: 'AI Workshop',
  venue: 'CS Lab 1',
  startsAt: '2027-02-05T10:00:00+05:00',
  capacity: 30,
  seatsLeft: 0,
}
const events = { data: [fullEvent], meta: { page: 1, limit: 100, total: 1, totalPages: 1 } }

const savedBooking = {
  id: 7,
  resourceId: 2,
  resourceTitle: 'Career Fair',
  userId: 1,
  username: 'student1',
  seats: 2,
  status: 'confirmed',
  createdAt: '2027-01-10T09:00:00Z',
}

const renderWithQuery = (ui: React.ReactElement) =>
  render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>)

it('asks for an event and sends no request when submitted empty', async () => {
  fetchMock.mockResolvedValue(reply(200, events))
  renderWithQuery(<BookingForm />)
  await screen.findByRole('option', { name: /AI Workshop/ })
  fetchMock.mockClear() // forget the request that loaded the event list

  fireEvent.click(screen.getByRole('button', { name: 'Reserve' }))

  expect(screen.getByRole('alert')).toHaveTextContent('Please choose an event')
  // Give a mutation the chance to start before checking that none did.
  await act(async () => {})
  expect(fetchMock).not.toHaveBeenCalled()
})

it('shows the reservation at once and rolls it back when the API answers 409', async () => {
  const post = deferred()
  const refetch = deferred()
  let listRequests = 0

  fetchMock.mockImplementation((url: string, init?: RequestInit) => {
    if (init?.method === 'POST') return post.promise
    if (url.startsWith('/api/resources')) return Promise.resolve(reply(200, events))
    listRequests += 1
    // The second load of the list is held back. Until it arrives, only the rollback in
    // onError can remove the temporary row.
    return listRequests === 1
      ? Promise.resolve(reply(200, { data: [savedBooking] }))
      : refetch.promise
  })

  renderWithQuery(
    <>
      <BookingList />
      <BookingForm />
    </>,
  )
  await screen.findByText('Career Fair')
  await screen.findByRole('option', { name: /AI Workshop/ })

  fireEvent.change(screen.getByLabelText('Event'), { target: { value: '1' } })
  fireEvent.click(screen.getByRole('button', { name: 'Reserve' }))

  // Optimistic: the row is there before the server has answered.
  expect(await screen.findByText(/Saving…/)).toBeInTheDocument()
  expect(screen.getAllByRole('listitem')).toHaveLength(2)

  await act(async () => {
    post.resolve(reply(409, { error: { status: 409, message: 'No seats left' } }))
  })

  // Rolled back to exactly the list from before.
  await waitFor(() => expect(screen.queryByText(/Saving…/)).not.toBeInTheDocument())
  expect(screen.getAllByRole('listitem')).toHaveLength(1)
  expect(screen.getByRole('listitem')).toHaveTextContent('Career Fair')

  await act(async () => {
    refetch.resolve(reply(200, { data: [savedBooking] }))
  })
  expect(await screen.findByRole('alert')).toHaveTextContent('No seats left')
})
