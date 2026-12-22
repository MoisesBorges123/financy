import { zodResolver } from '@hookform/resolvers/zod'
import clsx from 'clsx'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { type Category, useSaveCategory } from '../lib/data'
import { COLORS, ICONS } from './category'
import { Modal } from './modal'
import { Button, Input } from './ui'

const schema = z.object({
  title: z.string().trim().min(1, 'Informe o título'),
  description: z.string().trim(),
  icon: z.string(),
  color: z.string(),
})

const option =
  'flex cursor-pointer items-center justify-center rounded-lg border border-gray-300 has-checked:border-brand-base has-checked:bg-gray-100 has-focus-visible:ring-2'

export function CategoryModal({ category, onClose }: { category?: Category; onClose: () => void }) {
  const save = useSaveCategory(category?.id)
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      title: category?.title ?? '',
      description: category?.description ?? '',
      icon: category?.icon ?? 'briefcase-business',
      color: category?.color ?? 'green',
    },
  })

  const submit = handleSubmit((values) =>
    save.mutate(
      { ...values, description: values.description || null },
      { onSuccess: onClose },
    ),
  )

  return (
    <Modal
      title={category ? 'Editar categoria' : 'Nova categoria'}
      description="Organize suas transações com categorias"
      onClose={onClose}
    >
      <form onSubmit={submit} noValidate className="flex flex-col gap-6">
        <div className="flex flex-col gap-4">
          <Input
            label="Título"
            placeholder="Ex. Alimentação"
            error={formState.errors.title?.message}
            {...register('title')}
          />
          <Input
            label="Descrição"
            placeholder="Descrição da categoria"
            helper="Opcional"
            {...register('description')}
          />
          <fieldset>
            <legend className="mb-2 text-sm font-medium text-gray-700">Ícone</legend>
            <div className="grid grid-cols-4 gap-2 min-[400px]:grid-cols-8">
              {Object.entries(ICONS).map(([name, Icon]) => (
                <label key={name} className={clsx(option, 'h-11 text-gray-500')}>
                  <input
                    type="radio"
                    value={name}
                    aria-label={name}
                    className="sr-only"
                    {...register('icon')}
                  />
                  <Icon size={20} />
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-2 text-sm font-medium text-gray-700">Cor</legend>
            <div className="grid grid-cols-7 gap-2">
              {Object.entries(COLORS).map(([name, { solid }]) => (
                <label key={name} className={clsx(option, 'p-1')}>
                  <input
                    type="radio"
                    value={name}
                    aria-label={name}
                    className="sr-only"
                    {...register('color')}
                  />
                  <span className={clsx('h-5 w-full rounded', solid)} />
                </label>
              ))}
            </div>
          </fieldset>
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
