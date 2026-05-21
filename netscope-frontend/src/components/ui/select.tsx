import * as React from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '../../lib/utils'

interface SelectProps {
  value: string
  onValueChange: (value: string) => void
  children: React.ReactNode
  className?: string
}

interface SelectTriggerProps {
  children: React.ReactNode
  className?: string
}

interface SelectContentProps {
  children: React.ReactNode
  className?: string
}

interface SelectItemProps {
  value: string
  children: React.ReactNode
  className?: string
}

interface SelectValueProps {
  placeholder?: string
  children?: React.ReactNode
}

const SelectContext = React.createContext<{
  value: string
  onValueChange: (v: string) => void
  open: boolean
  setOpen: (o: boolean) => void
} | null>(null)

function Select({ value, onValueChange, children }: SelectProps) {
  const [open, setOpen] = React.useState(false)
  return (
    <SelectContext.Provider value={{ value, onValueChange, open, setOpen }}>
      <div className="relative">{children}</div>
    </SelectContext.Provider>
  )
}

function SelectTrigger({ children, className }: SelectTriggerProps) {
  const ctx = React.useContext(SelectContext)!
  return (
    <button
      onClick={() => ctx.setOpen(!ctx.open)}
      className={cn(
        'flex items-center gap-1 rounded-lg border border-line bg-subtle px-3 text-sm text-ink hover:border-line-strong focus:outline-none focus:border-accent overflow-hidden transition-colors',
        className
      )}
    >
      <span className="flex-1 min-w-0 truncate text-left">{children}</span>
      <ChevronDown size={12} className="text-muted shrink-0" />
    </button>
  )
}

function SelectValue({ placeholder, children }: SelectValueProps) {
  const ctx = React.useContext(SelectContext)!
  // If consumer passed children, render them (lets parent show a friendly
  // label instead of the raw value). Otherwise fall back to the value/placeholder.
  if (children !== undefined && children !== null && children !== '') {
    return <>{children}</>
  }
  return <>{ctx.value || placeholder || ''}</>
}

function SelectContent({ children, className }: SelectContentProps) {
  const ctx = React.useContext(SelectContext)!
  if (!ctx.open) return null
  return (
    <>
      <div className="fixed inset-0 z-40" onClick={() => ctx.setOpen(false)} />
      <div
        className={cn(
          'absolute left-0 top-full z-50 mt-1.5 min-w-full max-w-[420px] rounded-xl border border-line bg-surface py-1 shadow-[0_10px_40px_rgba(24,24,27,0.12)] max-h-72 overflow-y-auto',
          className
        )}
      >
        {children}
      </div>
    </>
  )
}

function SelectItem({ value, children, className }: SelectItemProps) {
  const ctx = React.useContext(SelectContext)!
  return (
    <div
      onClick={() => { ctx.onValueChange(value); ctx.setOpen(false) }}
      className={cn(
        'cursor-pointer px-3 py-1.5 text-sm text-ink-soft hover:bg-subtle truncate',
        ctx.value === value && 'bg-accent-soft text-accent',
        className
      )}
    >
      {children}
    </div>
  )
}

export { Select, SelectTrigger, SelectValue, SelectContent, SelectItem }
