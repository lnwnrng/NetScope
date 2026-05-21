import * as React from 'react'
import { cn } from '../../lib/utils'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'outline' | 'ghost' | 'soft'
  size?: 'default' | 'sm' | 'lg'
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'default', ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center rounded-lg font-medium transition-colors focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50',
          {
            'bg-accent text-white hover:bg-accent-hover': variant === 'default',
            'bg-accent-soft text-accent hover:bg-[#E2E8F0]': variant === 'soft',
            'border border-line-strong bg-surface text-ink-soft hover:bg-subtle': variant === 'outline',
            'bg-transparent text-ink-soft hover:bg-subtle': variant === 'ghost',
          },
          {
            'h-9 px-4 py-2 text-sm': size === 'default',
            'h-7 px-3 text-xs': size === 'sm',
            'h-10 px-6 text-base': size === 'lg',
          },
          className
        )}
        {...props}
      />
    )
  }
)
Button.displayName = 'Button'

export { Button }
