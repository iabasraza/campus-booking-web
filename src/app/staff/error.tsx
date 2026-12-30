'use client'

export default function StaffError() {
  return (
    <div role="alert" className="rounded-lg border border-red-300 bg-red-50 p-6">
      <h1 className="text-xl font-bold text-red-800">Reservations could not be loaded</h1>
      <p className="mt-2 text-red-800">The booking service is not responding. Please try again.</p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="mt-4 rounded-md bg-red-700 px-4 py-2 font-medium text-white hover:bg-red-800"
      >
        Try again
      </button>
    </div>
  )
}
