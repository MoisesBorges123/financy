import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { Layout } from './components/layout'
import { useToken } from './lib/session'
import { LoginPage, SignUpPage } from './pages/auth'
import { CategoriesPage } from './pages/categories'
import { DashboardPage } from './pages/dashboard'
import { ProfilePage } from './pages/profile'
import { TransactionsPage } from './pages/transactions'

export function App() {
  const token = useToken()

  return (
    <BrowserRouter>
      <Routes>
        {token ? (
          <Route element={<Layout />}>
            <Route index element={<DashboardPage />} />
            <Route path="transacoes" element={<TransactionsPage />} />
            <Route path="categorias" element={<CategoriesPage />} />
            <Route path="perfil" element={<ProfilePage />} />
          </Route>
        ) : (
          <>
            <Route index element={<LoginPage />} />
            <Route path="cadastro" element={<SignUpPage />} />
          </>
        )}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
