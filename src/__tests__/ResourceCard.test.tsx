import { render, screen } from '@testing-library/react'
import ResourceCard from '@/components/ResourceCard'

const resource = {
  id: 1,
  title: 'AI Workshop',
  venue: 'CS Lab 1',
  startsAt: '2027-02-05T10:00:00+05:00',
  capacity: 20,
  seatsLeft: 5,
}

describe('ResourceCard', () => {
  it('shows how many seats are left', () => {
    render(<ResourceCard resource={resource} />)
    expect(screen.getByText('5 of 20 seats left')).toBeInTheDocument()
    expect(screen.queryByText('Fully booked')).not.toBeInTheDocument()
  })

  it('shows "Fully booked" when no seats are left', () => {
    render(<ResourceCard resource={{ ...resource, seatsLeft: 0 }} />)
    expect(screen.getByText('Fully booked')).toBeInTheDocument()
    expect(screen.queryByText(/seats left/)).not.toBeInTheDocument()
  })
})
