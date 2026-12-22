import clsx from 'clsx'
import { ArrowUpDown, Plus, SquarePen, Tag as TagIcon, Trash } from 'lucide-react'
import { useState } from 'react'
import { CategoryIcon, COLORS, ICONS, Tag } from '../components/category'
import { CategoryModal } from '../components/category-modal'
import { PageHeader } from '../components/layout'
import { ConfirmDialog } from '../components/modal'
import { Button, Card, IconButton, Message } from '../components/ui'
import { type Category, useCategories, useDeleteCategory, useSummary } from '../lib/data'
import { currentMonth } from '../lib/format'

export function CategoriesPage() {
  const [editing, setEditing] = useState<Category | 'new'>()
  const [deleting, setDeleting] = useState<Category>()
  const { data: categories = [], isPending, error } = useCategories()
  const { data: summary } = useSummary(currentMonth())
  const remove = useDeleteCategory()

  const mostUsed = categories
    .filter((category) => category.transactionCount > 0)
    .sort((a, b) => b.transactionCount - a.transactionCount)[0]

  const stats = [
    { label: 'total de categorias', value: categories.length, icon: TagIcon, color: 'text-gray-700' },
    { label: 'total de transações', value: summary?.transactionCount ?? '—', icon: ArrowUpDown, color: 'text-purple-base' },
    {
      label: 'categoria mais utilizada',
      value: mostUsed?.title ?? '—',
      icon: (mostUsed?.icon && ICONS[mostUsed.icon]) || TagIcon,
      color: (mostUsed?.color && COLORS[mostUsed.color]?.icon) || 'text-gray-700',
    },
  ]

  return (
    <div className="flex flex-col gap-6 md:gap-8">
      <PageHeader title="Categorias" subtitle="Organize suas transações por categorias">
        <Button size="sm" onClick={() => setEditing('new')}>
          <Plus size={16} /> Nova categoria
        </Button>
      </PageHeader>

      <div className="grid gap-4 md:grid-cols-3 md:gap-6">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <Card key={label} className="flex min-w-0 gap-4 p-6">
            <Icon size={24} className={clsx('mt-1 shrink-0', color)} />
            <p className="flex min-w-0 flex-col gap-2">
              <span className="truncate text-[28px] leading-8 font-bold">{value}</span>
              <span className="text-xs font-medium tracking-wider text-gray-500 uppercase">
                {label}
              </span>
            </p>
          </Card>
        ))}
      </div>

      {isPending && <Message>Carregando…</Message>}
      {error && <Message error>{error.message}</Message>}
      {!isPending && !error && categories.length === 0 && (
        <Message>Nenhuma categoria criada.</Message>
      )}

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((category) => (
          <li key={category.id} className="flex min-w-0">
            <Card className="flex w-full min-w-0 flex-col gap-5 p-6">
              <div className="flex items-start justify-between">
                <CategoryIcon category={category} />
                <span className="flex gap-2">
                  <IconButton
                    icon={Trash}
                    label={`Excluir ${category.title}`}
                    danger
                    onClick={() => {
                      remove.reset()
                      setDeleting(category)
                    }}
                  />
                  <IconButton
                    icon={SquarePen}
                    label={`Editar ${category.title}`}
                    onClick={() => setEditing(category)}
                  />
                </span>
              </div>
              <div className="flex flex-1 flex-col gap-1">
                <h2 className="truncate font-semibold">{category.title}</h2>
                <p className="line-clamp-2 min-h-10 text-sm text-gray-600">{category.description}</p>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="flex min-w-0">
                  <Tag category={category} />
                </span>
                <span className="text-sm whitespace-nowrap text-gray-600">
                  {category.transactionCount} {category.transactionCount === 1 ? 'item' : 'itens'}
                </span>
              </div>
            </Card>
          </li>
        ))}
      </ul>

      {editing && (
        <CategoryModal
          category={editing === 'new' ? undefined : editing}
          onClose={() => setEditing(undefined)}
        />
      )}
      {deleting && (
        <ConfirmDialog
          title="Excluir categoria"
          description={`Excluir "${deleting.title}"? As transações dela ficarão sem categoria.`}
          pending={remove.isPending}
          error={remove.error?.message}
          onClose={() => setDeleting(undefined)}
          onConfirm={() => remove.mutate(deleting.id, { onSuccess: () => setDeleting(undefined) })}
        />
      )}
    </div>
  )
}
