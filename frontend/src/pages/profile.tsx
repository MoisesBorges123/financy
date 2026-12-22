import { zodResolver } from '@hookform/resolvers/zod'
import { LogOut, Mail, UserRound } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router'
import { z } from 'zod'
import { Button, Card, Input, Message } from '../components/ui'
import { type User, useMe, useUpdateProfile } from '../lib/data'
import { initials } from '../lib/format'
import { logout } from '../lib/session'

function ProfileForm({ user }: { user: User }) {
  const navigate = useNavigate()
  const update = useUpdateProfile()
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(z.object({ name: z.string().trim().min(1, 'Informe o nome') })),
    defaultValues: { name: user.name },
  })

  return (
    <Card className="mx-auto flex w-full max-w-md flex-col gap-8 p-6 md:p-8">
      <div className="flex flex-col items-center gap-6 text-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-gray-300 text-2xl font-medium">
          {initials(user.name)}
        </span>
        <div className="w-full wrap-anywhere">
          <h1 className="text-xl font-semibold">{user.name}</h1>
          <p className="text-gray-500">{user.email}</p>
        </div>
      </div>
      <hr className="border-gray-200" />
      <form
        noValidate
        onSubmit={handleSubmit(({ name }) => update.mutate(name))}
        className="flex flex-col gap-8"
      >
        <div className="flex flex-col gap-4">
          <Input
            label="Nome completo"
            icon={UserRound}
            error={formState.errors.name?.message}
            {...register('name')}
          />
          <Input
            label="E-mail"
            icon={Mail}
            value={user.email}
            helper="O e-mail não pode ser alterado"
            disabled
            readOnly
          />
        </div>
        <div className="flex flex-col gap-4">
          {update.error && <p role="alert" className="text-sm text-danger">{update.error.message}</p>}
          {update.isSuccess && <p role="status" className="text-sm text-green-dark">Alterações salvas.</p>}
          <Button type="submit" disabled={update.isPending}>
            Salvar alterações
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              logout()
              navigate('/')
            }}
          >
            <LogOut size={18} className="text-danger" /> Sair da conta
          </Button>
        </div>
      </form>
    </Card>
  )
}

export function ProfilePage() {
  const { data: user, error } = useMe()
  if (error) return <Message error>{error.message}</Message>
  if (!user) return <Message>Carregando…</Message>
  return <ProfileForm user={user} />
}
