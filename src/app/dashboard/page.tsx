import { Suspense } from 'react'
import Dashboard from '@/components/Dashboard'

// A static shell: all the data is loaded in the browser.
export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <Suspense fallback={<p>Loading…</p>}>
        <Dashboard />
      </Suspense>
    </div>
  )
}
