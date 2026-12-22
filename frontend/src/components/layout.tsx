import clsx from 'clsx'
import { Link, NavLink, Outlet } from 'react-router'
import logo from '../assets/logo.svg'
import { useMe } from '../lib/data'
import { initials } from '../lib/format'

const links = [
  { to: '/', label: 'Dashboard' },
  { to: '/transacoes', label: 'Transações' },
  { to: '/categorias', label: 'Categorias' },
]

export function Layout() {
  const { data: user } = useMe()

  return (
    <>
      <header className="border-b border-gray-200 bg-white px-4 py-4 md:px-12">
        {/* Mobile: navegação na segunda linha. Desktop: centralizada. */}
        <div className="mx-auto grid max-w-7xl grid-cols-2 items-center gap-y-3 md:grid-cols-[1fr_auto_1fr]">
          <Link to="/" className="justify-self-start">
            <img src={logo} alt="Financy" className="h-6 w-25" />
          </Link>
          <nav className="order-last col-span-2 flex justify-center gap-5 text-sm md:order-none md:col-span-1">
            {links.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end
                className={({ isActive }) =>
                  clsx(isActive ? 'font-semibold text-brand-base' : 'text-gray-600')
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
          <Link
            to="/perfil"
            aria-label="Perfil"
            className="flex size-9 items-center justify-center justify-self-end rounded-full bg-gray-300 text-sm font-medium"
          >
            {user && initials(user.name)}
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-7xl p-4 md:p-12">
        <Outlet />
      </main>
    </>
  )
}

export function PageHeader({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="text-gray-600">{subtitle}</p>
      </div>
      {children}
    </div>
  )
}
