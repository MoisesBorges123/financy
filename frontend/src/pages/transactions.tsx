import clsx from 'clsx'
import { ChevronLeft, ChevronRight, Plus, Search, SquarePen, Trash } from 'lucide-react'
import { useDeferredValue, useState } from 'react'
import { CategoryIcon, Tag, TypeIcon } from '../components/category'
import { PageHeader } from '../components/layout'
import { ConfirmDialog } from '../components/modal'
import { TransactionModal } from '../components/transaction-modal'
import { Button, Card, IconButton, Input, Message, Select } from '../components/ui'
import {
  type Transaction,
  type TransactionType,
  useCategories,
  useDeleteTransaction,
  useSummary,
  useTransactions,
} from '../lib/data'
import { currentMonth, formatDate, formatMoney, formatMonth } from '../lib/format'

const PER_PAGE = 10

// Mobile: cartão empilhado. A partir de lg: colunas de tabela.
const columns = 'lg:grid lg:grid-cols-[minmax(0,1fr)_6rem_11rem_7rem_10rem_6rem] lg:items-center lg:gap-4'

export function TransactionsPage() {
  const [search, setSearch] = useState('')
  const [type, setType] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [month, setMonth] = useState(currentMonth)
  const [page, setPage] = useState(1)
  const [editing, setEditing] = useState<Transaction | 'new'>()
  const [deleting, setDeleting] = useState<Transaction>()

  const deferredSearch = useDeferredValue(search.trim())
  const list = useTransactions(
    {
      search: deferredSearch || undefined,
      type: (type || undefined) as TransactionType | undefined,
      categoryId: categoryId || undefined,
      month: month || undefined,
    },
    page,
    PER_PAGE,
  )
  const { data: categories = [] } = useCategories()
  const { data: summary } = useSummary(currentMonth())
  const remove = useDeleteTransaction()

  const total = list.data?.total ?? 0
  const pages = Math.max(1, Math.ceil(total / PER_PAGE))
  // Após excluir o último item de uma página, volta para a anterior.
  if (!list.isPlaceholderData && list.data && page > pages) setPage(pages)

  const first = Math.max(1, Math.min(page - 1, pages - 2))
  const numbers = Array.from({ length: Math.min(3, pages) }, (_, index) => first + index)
  const months = [...new Set([currentMonth(), ...(summary?.months ?? [])])].sort().reverse()

  const filtered = (set: (value: string) => void) => (value: string) => {
    set(value)
    setPage(1)
  }

  return (
    <div className="flex flex-col gap-6 md:gap-8">
      <PageHeader title="Transações" subtitle="Gerencie todas as suas transações financeiras">
        <Button size="sm" onClick={() => setEditing('new')}>
          <Plus size={16} /> Nova transação
        </Button>
      </PageHeader>

      <Card className="grid gap-4 p-4 sm:grid-cols-2 md:p-6 lg:grid-cols-4">
        <Input
          label="Buscar"
          icon={Search}
          placeholder="Buscar por descrição"
          value={search}
          onChange={(event) => filtered(setSearch)(event.target.value)}
        />
        <Select
          label="Tipo"
          value={type}
          onChange={filtered(setType)}
          options={[
            { value: '', label: 'Todos' },
            { value: 'INCOME', label: 'Entrada' },
            { value: 'EXPENSE', label: 'Saída' },
          ]}
        />
        <Select
          label="Categoria"
          value={categoryId}
          onChange={filtered(setCategoryId)}
          options={[
            { value: '', label: 'Todas' },
            ...categories.map(({ id, title }) => ({ value: id, label: title })),
          ]}
        />
        <Select
          label="Período"
          value={month}
          onChange={filtered(setMonth)}
          options={[
            { value: '', label: 'Todo o período' },
            ...months.map((value) => ({ value, label: formatMonth(value) })),
          ]}
        />
      </Card>

      <Card className="overflow-hidden">
        <div
          aria-hidden
          className={clsx(
            'hidden border-b border-gray-200 px-6 py-5 text-xs font-medium tracking-wider text-gray-500 uppercase',
            columns,
          )}
        >
          <span>Descrição</span>
          <span className="text-center">Data</span>
          <span className="text-center">Categoria</span>
          <span className="text-center">Tipo</span>
          <span className="text-right">Valor</span>
          <span className="text-right">Ações</span>
        </div>

        {list.isPending && <Message>Carregando…</Message>}
        {list.error && <Message error>{list.error.message}</Message>}
        {list.data && total === 0 && <Message>Nenhuma transação encontrada.</Message>}

        <ul>
          {list.data?.items.map((item) => (
            <li
              key={item.id}
              className={clsx(
                'flex flex-col gap-3 border-b border-gray-200 px-4 py-4 lg:min-h-18 lg:px-6',
                columns,
              )}
            >
              <div className="flex min-w-0 items-center gap-4">
                <CategoryIcon category={item.category} />
                <p className="min-w-0 font-medium wrap-anywhere lg:truncate">{item.description}</p>
              </div>
              {/* No mobile os detalhes ficam em uma linha; no desktop viram colunas. */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 lg:contents">
                <span className="text-sm text-gray-600 lg:text-center">{formatDate(item.date)}</span>
                <span className="flex min-w-0 lg:justify-center">
                  <Tag category={item.category} />
                </span>
                <span
                  className={clsx(
                    'flex items-center gap-2 text-sm font-medium lg:justify-center',
                    item.type === 'INCOME' ? 'text-green-dark' : 'text-red-dark',
                  )}
                >
                  <TypeIcon type={item.type} />
                  {item.type === 'INCOME' ? 'Entrada' : 'Saída'}
                </span>
              </div>
              <div className="flex items-center justify-between lg:contents">
                <span className="text-sm font-semibold lg:text-right">
                  {item.type === 'INCOME' ? '+' : '-'} {formatMoney(item.amountInCents)}
                </span>
                <span className="flex justify-end gap-2">
                  <IconButton
                    icon={Trash}
                    label={`Excluir ${item.description}`}
                    danger
                    onClick={() => {
                      remove.reset()
                      setDeleting(item)
                    }}
                  />
                  <IconButton
                    icon={SquarePen}
                    label={`Editar ${item.description}`}
                    onClick={() => setEditing(item)}
                  />
                </span>
              </div>
            </li>
          ))}
        </ul>

        {list.data && (
        <div className="flex flex-col items-center gap-3 px-6 py-5 sm:flex-row sm:justify-between">
          <p className="text-sm text-gray-700">
            {total === 0 ? 0 : (page - 1) * PER_PAGE + 1} a {Math.min(page * PER_PAGE, total)} |{' '}
            {total} {total === 1 ? 'resultado' : 'resultados'}
          </p>
          <nav aria-label="Paginação" className="flex gap-2">
            <IconButton
              icon={ChevronLeft}
              label="Página anterior"
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
            />
            {numbers.map((number) => (
              <button
                key={number}
                type="button"
                aria-current={number === page ? 'page' : undefined}
                onClick={() => setPage(number)}
                className={clsx(
                  'size-8 rounded-lg text-sm font-medium',
                  number === page
                    ? 'bg-brand-base text-white'
                    : 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-200',
                )}
              >
                {number}
              </button>
            ))}
            <IconButton
              icon={ChevronRight}
              label="Próxima página"
              disabled={page >= pages}
              onClick={() => setPage(page + 1)}
            />
          </nav>
        </div>
        )}
      </Card>

      {editing && (
        <TransactionModal
          transaction={editing === 'new' ? undefined : editing}
          onClose={() => setEditing(undefined)}
        />
      )}
      {deleting && (
        <ConfirmDialog
          title="Excluir transação"
          description={`Excluir "${deleting.description}"? Essa ação não pode ser desfeita.`}
          pending={remove.isPending}
          error={remove.error?.message}
          onClose={() => setDeleting(undefined)}
          onConfirm={() => remove.mutate(deleting.id, { onSuccess: () => setDeleting(undefined) })}
        />
      )}
    </div>
  )
}
