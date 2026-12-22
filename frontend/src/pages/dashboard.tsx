import { ChevronRight, CircleArrowDown, CircleArrowUp, Plus, Wallet } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { CategoryIcon, Tag, TypeIcon } from '../components/category'
import { TransactionModal } from '../components/transaction-modal'
import { Card, Message } from '../components/ui'
import { useCategories, useSummary, useTransactions } from '../lib/data'
import { currentMonth, formatDate, formatMoney } from '../lib/format'

const label = 'text-xs font-medium tracking-wider text-gray-500 uppercase'
const link = 'flex items-center gap-1 text-sm font-medium text-brand-base hover:underline'

export function DashboardPage() {
  const [creating, setCreating] = useState(false)
  const summary = useSummary(currentMonth())
  const recent = useTransactions({}, 1, 5)
  const categories = useCategories()

  const stats = [
    { title: 'Saldo total', icon: Wallet, color: 'text-purple-base', value: summary.data?.balanceInCents },
    { title: 'Receitas do mês', icon: CircleArrowUp, color: 'text-brand-base', value: summary.data?.monthIncomeInCents },
    { title: 'Despesas do mês', icon: CircleArrowDown, color: 'text-red-base', value: summary.data?.monthExpenseInCents },
  ]
  const top = [...(categories.data ?? [])]
    .sort((a, b) => b.transactionCount - a.transactionCount)
    .slice(0, 5)
  const error = summary.error ?? recent.error ?? categories.error

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <h1 className="sr-only">Dashboard</h1>
      {error && <Message error>{error.message}</Message>}

      <div className="grid gap-4 md:grid-cols-3 md:gap-6">
        {stats.map(({ title, icon: Icon, color, value }) => (
          <Card key={title} className="flex flex-col gap-4 p-6">
            <h2 className="flex items-center gap-3">
              <Icon size={20} className={color} />
              <span className={label}>{title}</span>
            </h2>
            <p className="text-[28px] leading-8 font-bold wrap-anywhere">
              {value === undefined ? '—' : formatMoney(value)}
            </p>
          </Card>
        ))}
      </div>

      <div className="grid items-start gap-4 md:gap-6 lg:grid-cols-3">
        <Card className="min-w-0 overflow-hidden lg:col-span-2">
          <div className="flex items-center justify-between border-b border-gray-200 py-5 pr-3 pl-4 md:pl-6">
            <h2 className={label}>Transações recentes</h2>
            <Link to="/transacoes" className={link}>
              Ver todas <ChevronRight size={20} />
            </Link>
          </div>
          {recent.isPending && <Message>Carregando…</Message>}
          {recent.data?.total === 0 && <Message>Nenhuma transação registrada.</Message>}
          <ul>
            {recent.data?.items.map((item) => (
              <li
                key={item.id}
                className="flex min-h-20 items-center gap-3 border-b border-gray-200 px-4 py-3 md:gap-4 md:px-6"
              >
                <CategoryIcon category={item.category} />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 font-medium wrap-anywhere sm:line-clamp-1">{item.description}</p>
                  <p className="text-sm text-gray-600">{formatDate(item.date)}</p>
                </div>
                <div className="hidden w-32 justify-center sm:flex">
                  <Tag category={item.category} />
                </div>
                <p className="flex items-center justify-end gap-2 text-sm font-semibold whitespace-nowrap md:w-32">
                  {item.type === 'INCOME' ? '+' : '-'} {formatMoney(item.amountInCents)}
                  <TypeIcon type={item.type} />
                </p>
              </li>
            ))}
          </ul>
          <div className="flex justify-center px-6 py-5">
            <button type="button" className={link} onClick={() => setCreating(true)}>
              <Plus size={20} /> Nova transação
            </button>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between border-b border-gray-200 px-4 py-5 md:px-6">
            <h2 className={label}>Categorias</h2>
            <Link to="/categorias" className={link}>
              Gerenciar <ChevronRight size={20} />
            </Link>
          </div>
          {categories.data?.length === 0 && <Message>Nenhuma categoria criada.</Message>}
          <ul className="flex flex-col gap-5 p-4 empty:hidden md:p-6">
            {top.map((category) => (
              <li key={category.id} className="flex items-center gap-2 text-sm">
                <span className="flex min-w-0 flex-1">
                  <Tag category={category} />
                </span>
                <span className="whitespace-nowrap text-gray-600">
                  {category.transactionCount} {category.transactionCount === 1 ? 'item' : 'itens'}
                </span>
                <span className="min-w-22 text-right font-semibold whitespace-nowrap">
                  {formatMoney(category.totalInCents)}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {creating && <TransactionModal onClose={() => setCreating(false)} />}
    </div>
  )
}
