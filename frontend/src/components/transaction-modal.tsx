import { zodResolver } from '@hookform/resolvers/zod'
import clsx from 'clsx'
import { CircleArrowDown, CircleArrowUp } from 'lucide-react'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { type Transaction, useCategories, useSaveTransaction } from '../lib/data'
import { Modal } from './modal'
import { Button, Input, Select } from './ui'

const schema = z.object({
  type: z.enum(['EXPENSE', 'INCOME']),
  description: z.string().trim().min(1, 'Informe a descrição'),
  date: z.string().min(1, 'Informe a data'),
  amountInCents: z
    .number()
    .positive('Informe o valor')
    .max(2_000_000_000, 'Valor muito alto'),
  categoryId: z.string(),
})

const amount = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2 })

const types = [
  { value: 'EXPENSE', label: 'Despesa', icon: CircleArrowDown, active: 'border-red-base', color: 'text-red-base' },
  { value: 'INCOME', label: 'Receita', icon: CircleArrowUp, active: 'border-green-base', color: 'text-green-base' },
] as const

export function TransactionModal({
  transaction,
  onClose,
}: {
  transaction?: Transaction
  onClose: () => void
}) {
  const { data: categories = [] } = useCategories()
  const save = useSaveTransaction(transaction?.id)
  const { register, control, handleSubmit, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      type: transaction?.type ?? 'EXPENSE',
      description: transaction?.description ?? '',
      date: transaction?.date ?? '',
      amountInCents: transaction?.amountInCents ?? 0,
      categoryId: transaction?.category?.id ?? '',
    },
  })
  const { errors } = formState

  const submit = handleSubmit((values) =>
    save.mutate({ ...values, categoryId: values.categoryId || null }, { onSuccess: onClose }),
  )

  return (
    <Modal
      title={transaction ? 'Editar transação' : 'Nova transação'}
      description="Registre sua despesa ou receita"
      onClose={onClose}
    >
      <form onSubmit={submit} noValidate className="flex flex-col gap-6">
        <fieldset className="grid grid-cols-2 rounded-xl border border-gray-200 p-2">
          <legend className="sr-only">Tipo</legend>
          {types.map(({ value, label, icon: Icon, active, color }) => (
            <label key={value} className="cursor-pointer">
              <input type="radio" value={value} className="peer sr-only" {...register('type')} />
              <Controller
                control={control}
                name="type"
                render={({ field }) => (
                  <span
                    className={clsx(
                      'flex items-center justify-center gap-3 rounded-lg border px-3 py-3 peer-focus-visible:ring-2',
                      field.value === value
                        ? [active, 'bg-gray-100 font-medium']
                        : 'border-transparent text-gray-600',
                    )}
                  >
                    <Icon size={16} className={field.value === value ? color : 'text-gray-400'} />
                    {label}
                  </span>
                )}
              />
            </label>
          ))}
        </fieldset>

        <div className="flex flex-col gap-4">
          <Input
            label="Descrição"
            placeholder="Ex. Almoço no restaurante"
            error={errors.description?.message}
            {...register('description')}
          />
          <div className="grid gap-4 min-[400px]:grid-cols-2">
            <Input label="Data" type="date" error={errors.date?.message} {...register('date')} />
            <Controller
              control={control}
              name="amountInCents"
              render={({ field }) => (
                <Input
                  label="Valor"
                  prefix="R$"
                  inputMode="numeric"
                  value={amount.format(field.value / 100)}
                  onChange={(event) =>
                    field.onChange(Number(event.target.value.replace(/\D/g, '').slice(0, 12)))
                  }
                  onBlur={field.onBlur}
                  error={errors.amountInCents?.message}
                />
              )}
            />
          </div>
          <Controller
            control={control}
            name="categoryId"
            render={({ field }) => (
              <Select
                label="Categoria"
                placeholder="Selecione"
                value={field.value}
                onChange={field.onChange}
                options={categories.map(({ id, title }) => ({ value: id, label: title }))}
              />
            )}
          />
        </div>

        {save.error && (
          <p role="alert" className="text-sm text-danger">
            {save.error.message}
          </p>
        )}
        <Button type="submit" disabled={save.isPending}>
          Salvar
        </Button>
      </form>
    </Modal>
  )
}
