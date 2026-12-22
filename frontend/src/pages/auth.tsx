import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { LogIn, Lock, Mail, UserRound, UserRoundPlus } from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import { z } from 'zod'
import logo from '../assets/logo.svg'
import { Button, buttonClass, Card, Input } from '../components/ui'
import { gql } from '../lib/api'
import { login } from '../lib/session'

const email = z.string().trim().pipe(z.email('E-mail inválido'))

function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children: ReactNode
}) {
  return (
    <main className="flex flex-col items-center gap-8 px-4 py-8 md:p-12">
      <img src={logo} alt="Financy" className="h-8 w-33.5" />
      <Card className="flex w-full max-w-md flex-col gap-8 p-6 md:p-8">
        <div className="text-center">
          <h1 className="text-xl font-bold">{title}</h1>
          <p className="text-gray-600">{subtitle}</p>
        </div>
        {children}
      </Card>
    </main>
  )
}

function Alternative({ question, children }: { question: string; children: ReactNode }) {
  return (
    <>
      <div className="flex items-center gap-3 text-sm text-gray-500">
        <span className="h-px flex-1 bg-gray-300" />
        ou
        <span className="h-px flex-1 bg-gray-300" />
      </div>
      <div className="flex flex-col gap-4">
        <p className="text-center text-sm text-gray-600">{question}</p>
        {children}
      </div>
    </>
  )
}

export function LoginPage() {
  const [notice, setNotice] = useState('')
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(
      z.object({
        email,
        password: z.string().min(1, 'Informe a senha'),
        remember: z.boolean(),
      }),
    ),
    defaultValues: { email: '', password: '', remember: false },
  })
  const signIn = useMutation({
    mutationFn: async ({ remember, ...input }: { email: string; password: string; remember: boolean }) => {
      const data = await gql<{ signIn: { token: string } }>(
        'mutation ($input: SignInInput!) { signIn(input: $input) { token } }',
        { input },
      )
      login(data.signIn.token, remember)
    },
  })

  return (
    <AuthLayout title="Fazer login" subtitle="Entre na sua conta para continuar">
      <form
        noValidate
        onSubmit={handleSubmit((values) => signIn.mutate(values))}
        className="flex flex-col gap-6"
      >
        <div className="flex flex-col gap-4">
          <Input
            label="E-mail"
            type="email"
            autoComplete="email"
            icon={Mail}
            placeholder="mail@exemplo.com"
            error={formState.errors.email?.message}
            {...register('email')}
          />
          <Input
            label="Senha"
            type="password"
            autoComplete="current-password"
            icon={Lock}
            placeholder="Digite sua senha"
            error={formState.errors.password?.message}
            {...register('password')}
          />
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <label className="flex items-center gap-2 text-gray-700">
              <input type="checkbox" className="size-4 accent-brand-base" {...register('remember')} />
              Lembrar-me
            </label>
            <button
              type="button"
              className="font-medium text-brand-base hover:underline"
              onClick={() => setNotice('A recuperação de senha ainda não está disponível.')}
            >
              Recuperar senha
            </button>
          </div>
          {notice && <p role="status" className="text-sm text-gray-500">{notice}</p>}
        </div>
        {signIn.error && <p role="alert" className="text-sm text-danger">{signIn.error.message}</p>}
        <Button type="submit" disabled={signIn.isPending}>
          Entrar
        </Button>
        <Alternative question="Ainda não tem uma conta?">
          <Link to="/cadastro" className={buttonClass('outline')}>
            <UserRoundPlus size={18} /> Criar conta
          </Link>
        </Alternative>
      </form>
    </AuthLayout>
  )
}

export function SignUpPage() {
  const navigate = useNavigate()
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(
      z.object({
        name: z.string().trim().min(1, 'Informe o nome'),
        email,
        password: z.string().min(8, 'A senha deve ter no mínimo 8 caracteres'),
      }),
    ),
    defaultValues: { name: '', email: '', password: '' },
  })
  const signUp = useMutation({
    mutationFn: async (input: { name: string; email: string; password: string }) => {
      const data = await gql<{ signUp: { token: string } }>(
        'mutation ($input: SignUpInput!) { signUp(input: $input) { token } }',
        { input },
      )
      login(data.signUp.token, false)
      navigate('/')
    },
  })

  return (
    <AuthLayout title="Criar conta" subtitle="Comece a controlar suas finanças ainda hoje">
      <form
        noValidate
        onSubmit={handleSubmit((values) => signUp.mutate(values))}
        className="flex flex-col gap-6"
      >
        <div className="flex flex-col gap-4">
          <Input
            label="Nome completo"
            autoComplete="name"
            icon={UserRound}
            placeholder="Seu nome completo"
            error={formState.errors.name?.message}
            {...register('name')}
          />
          <Input
            label="E-mail"
            type="email"
            autoComplete="email"
            icon={Mail}
            placeholder="mail@exemplo.com"
            error={formState.errors.email?.message}
            {...register('email')}
          />
          <Input
            label="Senha"
            type="password"
            autoComplete="new-password"
            icon={Lock}
            placeholder="Digite sua senha"
            helper="A senha deve ter no mínimo 8 caracteres"
            error={formState.errors.password?.message}
            {...register('password')}
          />
        </div>
        {signUp.error && <p role="alert" className="text-sm text-danger">{signUp.error.message}</p>}
        <Button type="submit" disabled={signUp.isPending}>
          Cadastrar
        </Button>
        <Alternative question="Já tem uma conta?">
          <Link to="/" className={buttonClass('outline')}>
            <LogIn size={18} /> Fazer login
          </Link>
        </Alternative>
      </form>
    </AuthLayout>
  )
}
