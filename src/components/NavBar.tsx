import Link from 'next/link'

const links = [
  { href: '/resources', label: 'Events' },
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/staff', label: 'Staff' },
  { href: '/login', label: 'Log in' },
]

export default function NavBar() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4"
      >
        <Link href="/" className="text-lg font-bold text-indigo-700">
          Campus Booking
        </Link>
        <ul className="flex flex-wrap gap-4 text-sm font-medium">
          {links.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="hover:text-indigo-700">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}
