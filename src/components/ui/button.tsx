import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/src/lib/utils';
import { useLiquidSurface } from '@/src/components/LiquidGlassProvider';
import { LiquidAccentPreset } from '@/src/lib/liquidGlassMath';

const buttonVariants = cva(
  'liquid-glass-button inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-950 disabled:pointer-events-none disabled:opacity-50 cursor-pointer shrink-0',
  {
    variants: {
      variant: {
        default:
          'bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500',
        accent:
          'bg-violet-600 text-white hover:bg-violet-700 active:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-500',
        secondary:
          'bg-slate-100 text-slate-900 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700',
        outline:
          'border border-slate-200 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800',
        ghost:
          'text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100',
        destructive:
          'bg-red-600 text-white hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-500',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-9 px-3 text-xs',
        lg: 'h-11 px-6 text-base',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

function mapVariantToAccent(
  variant: VariantProps<typeof buttonVariants>['variant']
): LiquidAccentPreset {
  switch (variant) {
    case 'default':
      return 'primary';
    case 'accent':
      return 'accent';
    case 'destructive':
      return 'destructive';
    case 'secondary':
      return 'secondary';
    case 'outline':
    case 'ghost':
    default:
      return 'neutral';
  }
}

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  disableLiquid?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'default', asChild = false, disableLiquid = false, ...props }, ref) => {
    const innerRef = React.useRef<HTMLButtonElement>(null);
    React.useImperativeHandle(ref, () => innerRef.current as HTMLButtonElement);

    const isGhost = variant === 'ghost';
    useLiquidSurface(innerRef, {
      tier: 'button',
      radius: size === 'lg' ? 12 : 9,
      accent: mapVariantToAccent(variant),
      disabled: disableLiquid || asChild || isGhost || Boolean(props.disabled),
    });

    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        data-liquid-variant={variant || 'default'}
        className={cn(buttonVariants({ variant, size, className }))}
        ref={innerRef}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

export { buttonVariants };
