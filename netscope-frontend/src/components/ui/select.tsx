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
        'flex items-center justify-between rounded border border-[#1F2937] bg-[#111827] px-3 text-sm text-gray-300 focus:outline-none',
        className
      )}
    >
      {children}
      <ChevronDown size={12} className="ml-1 text-gray-500" />
    </button>
  )
}

function SelectValue({ placeholder }: SelectValueProps) {
  const ctx = React.useContext(SelectContext)!
  return <span>{ctx.value || placeholder || ''}</span>
}

function SelectContent({ children, className }: SelectContentProps) {
  const ctx = React.useContext(SelectContext)!
  if (!ctx.open) return null
  return (
    <>
      <div className="fixed inset-0 z-40" onClick={() => ctx.setOpen(false)} />
      <div
        className={cn(
          'absolute left-0 top-full z-50 mt-1 min-w-full rounded border border-[#1F2937] bg-[#111827] py-1 shadow-lg',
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
        'cursor-pointer px-3 py-1.5 text-sm text-gray-300 hover:bg-[#1F2937]',
        ctx.value === value && 'text-blue-400',
        className
      )}
    >
      {children}
    </div>
  )
}

export { Select, SelectTrigger, SelectValue, SelectContent, SelectItem }
