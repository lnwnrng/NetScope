import * as React from 'react'
import { cn } from '../../lib/utils'

interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'outline'
}

function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  return (
    <div
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
        variant === 'default' && 'bg-blue-600/20 text-blue-400',
        variant === 'outline' && 'border border-[#1F2937] text-gray-400',
        className
      )}
      {...props}
    />
  )
}

export { Badge }
