import * as React from 'react';
import { cn } from '@/src/lib/utils';
import { useLiquidSurface } from '@/src/components/LiquidGlassProvider';
import { LiquidAccentPreset } from '@/src/lib/liquidGlassMath';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  liquidAccent?: LiquidAccentPreset;
  liquidRadius?: number;
  disableLiquid?: boolean;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, liquidAccent = 'neutral', liquidRadius = 14, disableLiquid = false, ...props }, ref) => {
    const innerRef = React.useRef<HTMLDivElement>(null);
    React.useImperativeHandle(ref, () => innerRef.current as HTMLDivElement);

    useLiquidSurface(innerRef, {
      tier: 'card',
      radius: liquidRadius,
      accent: liquidAccent,
      disabled: disableLiquid,
    });

    return (
      <div
        ref={innerRef}
        className={cn(
          'liquid-glass-card rounded-xl border border-slate-200/90 bg-white text-slate-900 shadow-xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100',
          className
        )}
        {...props}
      />
    );
  }
);
Card.displayName = 'Card';

export const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('flex flex-col space-y-1.5 p-5 sm:p-6', className)}
    {...props}
  />
));
CardHeader.displayName = 'CardHeader';

export const CardTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn('text-lg font-semibold leading-snug tracking-tight', className)}
    {...props}
  />
));
CardTitle.displayName = 'CardTitle';

export const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn('text-sm text-slate-600 dark:text-slate-400', className)}
    {...props}
  />
));
CardDescription.displayName = 'CardDescription';

export const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn('p-5 pt-0 sm:p-6 sm:pt-0', className)} {...props} />
));
CardContent.displayName = 'CardContent';
