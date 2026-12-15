import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';
const variants = cva('inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed', {
 variants: { variant: { default:'bg-teal-800 text-white hover:bg-teal-900', outline:'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50' } },defaultVariants:{variant:'default'}
});
type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof variants> & {asChild?:boolean};
export const Button = React.forwardRef<HTMLButtonElement, Props>(({className,variant,asChild,...props},ref)=>{
 const Component = asChild ? Slot : 'button';
 return <Component ref={ref} className={cn(variants({variant}),className)} {...props}/>;
});
Button.displayName='Button';
