import * as SelectPrimitive from '@radix-ui/react-select'
import clsx from 'clsx'
import { Check, ChevronDown, Eye, EyeClosed, type LucideIcon } from 'lucide-react'
import {
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  useId,
  useState,
} from 'react'

const buttonStyles = {
  solid: 'bg-brand-base text-white hover:bg-brand-dark',
  outline: 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-200',
  danger: 'bg-red-base text-white hover:bg-red-dark',
}

export function buttonClass(variant: keyof typeof buttonStyles = 'solid', size: 'md' | 'sm' = 'md') {
  return clsx(
    'inline-flex items-center justify-center gap-2 rounded-lg font-medium whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-50',
    size === 'md' ? 'h-12 px-4 text-base' : 'h-9 px-3 text-sm',
    buttonStyles[variant],
  )
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof buttonStyles
  size?: 'md' | 'sm'
}

export function Button({ variant, size, className, type = 'button', ...props }: ButtonProps) {
  return <button type={type} className={clsx(buttonClass(variant, size), className)} {...props} />
}

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  icon: LucideIcon
  label: string
  danger?: boolean
}

export function IconButton({ icon: Icon, label, danger, className, ...props }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={clsx(
        'inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-gray-300 bg-white hover:bg-gray-200 disabled:pointer-events-none disabled:opacity-50',
        danger ? 'text-danger' : 'text-gray-700',
        className,
      )}
      {...props}
    >
      <Icon size={16} />
    </button>
  )
}

const boxClass =
  'flex h-12 items-center gap-3 rounded-lg border border-gray-300 bg-white px-3 text-base focus-within:border-brand-base'

type FieldProps = { label: string; error?: string; helper?: string }

function Field({
  id,
  label,
  error,
  helper,
  children,
}: FieldProps & { id: string; children: ReactNode }) {
  return (
    <div className="group flex min-w-0 flex-col gap-2">
      <label
        htmlFor={id}
        className={clsx(
          'text-sm font-medium',
          error ? 'text-danger' : 'text-gray-700 group-focus-within:text-brand-base',
        )}
      >
        {label}
      </label>
      {children}
      {error ? (
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      ) : (
        helper && <p className="text-xs text-gray-500">{helper}</p>
      )}
    </div>
  )
}

type InputProps = InputHTMLAttributes<HTMLInputElement> &
  FieldProps & { icon?: LucideIcon; prefix?: string }

export function Input({
  label,
  error,
  helper,
  icon: Icon,
  prefix,
  type = 'text',
  disabled,
  ...props
}: InputProps) {
  const id = useId()
  const [visible, setVisible] = useState(false)
  const isPassword = type === 'password'

  return (
    <Field id={id} label={label} error={error} helper={helper}>
      <div className={clsx(boxClass, disabled && 'opacity-50')}>
        {Icon && (
          <Icon
            size={16}
            className={clsx(
              'shrink-0',
              error ? 'text-danger' : 'text-gray-400 group-focus-within:text-brand-base',
            )}
          />
        )}
        {prefix && <span className="text-gray-800">{prefix}</span>}
        <input
          id={id}
          type={isPassword && visible ? 'text' : type}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          className="h-full w-full min-w-0 bg-transparent text-gray-800 outline-none placeholder:text-gray-400"
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
            onClick={() => setVisible(!visible)}
            className="text-gray-700"
          >
            {visible ? <Eye size={16} /> : <EyeClosed size={16} />}
          </button>
        )}
      </div>
    </Field>
  )
}

// O Radix não aceita item com valor vazio.
const EMPTY = 'empty'

type SelectProps = FieldProps & {
  value: string
  onChange: (value: string) => void
  options: { value: string; label: string }[]
  placeholder?: string
}

export function Select({ label, error, helper, value, onChange, options, placeholder }: SelectProps) {
  const id = useId()
  const hasEmpty = options.some((option) => option.value === '')

  return (
    <Field id={id} label={label} error={error} helper={helper}>
      <SelectPrimitive.Root
        value={value || (hasEmpty ? EMPTY : '')}
        onValueChange={(next) => onChange(next === EMPTY ? '' : next)}
      >
        <SelectPrimitive.Trigger
          id={id}
          className={clsx(boxClass, 'justify-between text-left data-placeholder:text-gray-400')}
        >
          <span className="truncate">
            <SelectPrimitive.Value placeholder={placeholder} />
          </span>
          <SelectPrimitive.Icon>
            <ChevronDown size={16} className="text-gray-700" />
          </SelectPrimitive.Icon>
        </SelectPrimitive.Trigger>
        <SelectPrimitive.Portal>
          <SelectPrimitive.Content
            position="popper"
            sideOffset={4}
            className="z-50 max-h-64 w-(--radix-select-trigger-width) overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg"
          >
            <SelectPrimitive.Viewport className="p-1">
              {options.map((option) => (
                <SelectPrimitive.Item
                  key={option.value || EMPTY}
                  value={option.value || EMPTY}
                  className="flex cursor-pointer items-center justify-between gap-2 rounded px-2 py-2 text-sm outline-none data-highlighted:bg-gray-100 data-[state=checked]:font-medium"
                >
                  <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                  <SelectPrimitive.ItemIndicator>
                    <Check size={16} className="text-success" />
                  </SelectPrimitive.ItemIndicator>
                </SelectPrimitive.Item>
              ))}
            </SelectPrimitive.Viewport>
          </SelectPrimitive.Content>
        </SelectPrimitive.Portal>
      </SelectPrimitive.Root>
    </Field>
  )
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={clsx('rounded-xl border border-gray-200 bg-white', className)}>{children}</div>
  )
}

export function Message({ error, children }: { error?: boolean; children: ReactNode }) {
  return (
    <p
      role={error ? 'alert' : 'status'}
      className={clsx('p-6 text-center text-sm', error ? 'text-danger' : 'text-gray-500')}
    >
      {children}
    </p>
  )
}
