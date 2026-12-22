import clsx from 'clsx'
import {
  BaggageClaim,
  BookOpen,
  BriefcaseBusiness,
  CarFront,
  CircleArrowDown,
  CircleArrowUp,
  Dumbbell,
  Gift,
  HeartPulse,
  House,
  type LucideIcon,
  Mailbox,
  PawPrint,
  PiggyBank,
  ReceiptText,
  ShoppingCart,
  Tag as TagIcon,
  Ticket,
  ToolCase,
  Utensils,
} from 'lucide-react'
import type { TransactionType } from '../lib/data'

export const ICONS: Record<string, LucideIcon> = {
  'briefcase-business': BriefcaseBusiness,
  'car-front': CarFront,
  'heart-pulse': HeartPulse,
  'piggy-bank': PiggyBank,
  'shopping-cart': ShoppingCart,
  ticket: Ticket,
  'tool-case': ToolCase,
  utensils: Utensils,
  'paw-print': PawPrint,
  house: House,
  gift: Gift,
  dumbbell: Dumbbell,
  'book-open': BookOpen,
  'baggage-claim': BaggageClaim,
  mailbox: Mailbox,
  'receipt-text': ReceiptText,
}

export const COLORS: Record<string, { soft: string; text: string; icon: string; solid: string }> = {
  green: { soft: 'bg-green-light', text: 'text-green-dark', icon: 'text-green-base', solid: 'bg-green-base' },
  blue: { soft: 'bg-blue-light', text: 'text-blue-dark', icon: 'text-blue-base', solid: 'bg-blue-base' },
  purple: { soft: 'bg-purple-light', text: 'text-purple-dark', icon: 'text-purple-base', solid: 'bg-purple-base' },
  pink: { soft: 'bg-pink-light', text: 'text-pink-dark', icon: 'text-pink-base', solid: 'bg-pink-base' },
  red: { soft: 'bg-red-light', text: 'text-red-dark', icon: 'text-red-base', solid: 'bg-red-base' },
  orange: { soft: 'bg-orange-light', text: 'text-orange-dark', icon: 'text-orange-base', solid: 'bg-orange-base' },
  yellow: { soft: 'bg-yellow-light', text: 'text-yellow-dark', icon: 'text-yellow-base', solid: 'bg-yellow-base' },
}

const neutral = { soft: 'bg-gray-200', text: 'text-gray-700', icon: 'text-gray-600' }
const palette = (color?: string | null) => (color && COLORS[color]) || neutral

type Style = { icon?: string | null; color?: string | null } | null

export function CategoryIcon({ category }: { category: Style }) {
  const Icon = (category?.icon && ICONS[category.icon]) || TagIcon
  const colors = palette(category?.color)
  return (
    <span className={clsx('flex size-10 shrink-0 items-center justify-center rounded-lg', colors.soft)}>
      <Icon size={16} className={colors.icon} />
    </span>
  )
}

export function Tag({ category }: { category: { title: string; color: string | null } | null }) {
  const colors = palette(category?.color)
  return (
    <span
      className={clsx(
        'inline-block max-w-full truncate rounded-full px-3 py-1 text-sm font-medium',
        colors.soft,
        colors.text,
      )}
    >
      {category?.title ?? 'Sem categoria'}
    </span>
  )
}

export function TypeIcon({ type }: { type: TransactionType }) {
  return type === 'INCOME' ? (
    <CircleArrowUp size={16} className="shrink-0 text-green-base" />
  ) : (
    <CircleArrowDown size={16} className="shrink-0 text-red-base" />
  )
}
