// Example usage with first section open by default:
// import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';
//
// <Accordion type="single" collapsible defaultValue="item-1">
//   <AccordionItem value="item-1">
//     <AccordionTrigger>Section 1</AccordionTrigger>
//     <AccordionContent>
//       Content for section 1.
//     </AccordionContent>
//   </AccordionItem>
//   <AccordionItem value="item-2">
//     <AccordionTrigger>Section 2</AccordionTrigger>
//     <AccordionContent>
//       Content for section 2.
//     </AccordionContent>
//   </AccordionItem>
// </Accordion>

import * as React from 'react';
import * as AccordionPrimitive from '@radix-ui/react-accordion';
import { cn } from '@/lib/utils';

const Accordion = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Root>
>(({ className, ...props }, ref) => (
  <AccordionPrimitive.Root
    ref={ref}
    className={cn('w-full', className)}
    {...props}
  />
));
Accordion.displayName = 'Accordion';

const AccordionItem = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Item>
>(({ className, ...props }, ref) => (
  <AccordionPrimitive.Item ref={ref} className={cn('', className)} {...props} />
));
AccordionItem.displayName = 'AccordionItem';

type AccordionTriggerProps = React.ComponentPropsWithoutRef<
  typeof AccordionPrimitive.Trigger
> & {
  icon?: React.ReactNode; // Pass a custom icon component
  iconPosition?: 'left' | 'right'; // Set icon position (left/right)
  hideIcon?: boolean; // Optionally hide the icon
  triggerClassName?: string; // Additional class for the trigge
  anotherActions?: React.ReactNode; // Additional actions to render alongside the trigger
};

const AccordionTrigger = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Trigger>,
  AccordionTriggerProps
>(
  (
    {
      className,
      triggerClassName,
      children,
      icon,
      iconPosition = 'right',
      hideIcon = false,
      anotherActions = null,
      ...props
    },
    ref,
  ) => (
    <AccordionPrimitive.Header
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        width: '100%',
      }}
    >
      <AccordionPrimitive.Trigger
        ref={ref}
        className={cn(
          'flex items-center gap-2 py-4 font-medium transition-all [&[data-state=open]>svg]:rotate-180 cursor-pointer',
          className,
          triggerClassName,
        )}
        {...props}
      >
        {iconPosition === 'left' &&
          !hideIcon &&
          (icon || (
            <svg
              className="h-4 w-4 transition-transform duration-200 mr-2"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          ))}
        {children}
        {iconPosition === 'right' &&
          !hideIcon &&
          (icon || (
            <svg
              className="h-4 w-4 transition-transform duration-200 ml-2"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          ))}
      </AccordionPrimitive.Trigger>
      {anotherActions && <div>{anotherActions}</div>}
    </AccordionPrimitive.Header>
  ),
);
AccordionTrigger.displayName = 'AccordionTrigger';

const AccordionContent = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Content>
>(({ className, children, ...props }, ref) => (
  <AccordionPrimitive.Content
    ref={ref}
    className={cn(
      'overflow-hidden text-sm transition-all data-[state=open]:animate-accordion-down data-[state=closed]:animate-accordion-up',
      className,
    )}
    {...props}
  >
    <div className="pb-4 pt-0">{children}</div>
  </AccordionPrimitive.Content>
));
AccordionContent.displayName = 'AccordionContent';

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };
