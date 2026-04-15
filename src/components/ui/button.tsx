import * as React from 'react'
import { cn } from '../../lib/utils'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'outline' | 'ghost' | 'primary'
  size?: 'sm' | 'md' | 'lg'
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'md', ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center rounded-md font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 disabled:opacity-50 disabled:pointer-events-none',
          {
            'bg-white border border-gray-300 hover:bg-gray-50 text-gray-700': variant === 'default' || variant === 'outline',
            'hover:bg-gray-100 text-gray-700': variant === 'ghost',
            'bg-blue-600 hover:bg-blue-700 text-white border border-blue-600': variant === 'primary',
          },
          {
            'text-xs px-2 py-1 h-7': size === 'sm',
            'text-sm px-3 py-1.5 h-8': size === 'md',
            'text-sm px-4 py-2 h-10': size === 'lg',
          },
          className
        )}
        {...props}
      />
    )
  }
)
Button.displayName = 'Button'
