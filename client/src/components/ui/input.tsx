import * as React from 'react';
import { DownIcon } from '@nds/icon-library';

import { cn } from '@/lib/utils';

interface CustomInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  parentClasses?: string;
}

function Input({
  className,
  type,
  parentClasses = '',
  ...props
}: CustomInputProps) {
  return (
    <div
      className={cn(
        'relative',
        type === 'number' ? 'w-full' : '',
        parentClasses,
      )}
    >
      <input
        type={type}
        data-slot="input"
        className={cn(
          'border-input file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground flex h-9 w-full min-w-0 rounded-[4px] border bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm placeholder:md:text-sm',
          'focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]',
          'aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive',
          type === 'number' ? 'pr-8' : '', // Add padding for custom arrows
          className,
        )}
        {...props}
      />
      {type === 'number' && !props.disabled && (
        <div className="absolute right-2 top-0 flex h-full flex-col items-center justify-center">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              props.onChange?.({
                target: {
                  ...props,
                  value: String(Number(props.value || 0) + 1),
                },
              });
            }}
            className="rotate-180"
          >
            <DownIcon
              width={16}
              height={16}
              color="var(--color-cpl-primary-dark-greyish-blue)"
            />
          </button>
          <button
            type="button"
            className="flex items-center justify-center"
            onClick={(e) => {
              e.preventDefault();
              props.onChange?.({
                target: {
                  ...props,
                  value: String(Number(props.value || 0) - 1),
                },
              });
            }}
          >
            <DownIcon
              width={16}
              height={16}
              color="var(--color-cpl-primary-dark-greyish-blue)"
            />
          </button>
        </div>
      )}
    </div>
  );
}

export { Input };
