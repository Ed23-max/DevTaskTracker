import { forwardRef } from 'react';
import { cn } from '@/lib/utils';

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  leftIcon?: React.ReactNode;
  invalid?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, leftIcon, invalid, ...props }, ref) => (
    <div className="relative w-full">
      {leftIcon && (
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
          {leftIcon}
        </span>
      )}
      <input
        ref={ref}
        className={cn(
          'flex h-10 w-full rounded-md border bg-input px-3 py-2 text-sm text-foreground shadow-sm transition-colors',
          'placeholder:text-muted-foreground',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:border-primary',
          'disabled:cursor-not-allowed disabled:opacity-50',
          leftIcon && 'pl-9',
          invalid ? 'border-danger focus-visible:ring-danger/50' : 'border-border',
          className,
        )}
        {...props}
      />
    </div>
  ),
);
Input.displayName = 'Input';
