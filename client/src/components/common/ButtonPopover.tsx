import { ReactElement, ReactNode, useState } from 'react';
import { Button } from '@/components/ui/button';

interface ButtonPopoverProps {
  buttonText: string;
  buttonIcon?: ReactNode;
  buttonVariant?: 'default' | 'outline' | 'ghost' | 'link';
  popoverContent: ReactNode;
  popoverPosition?: 'top' | 'right' | 'bottom' | 'left';
  className?: string;
  indicatorIcon?: ReactNode;
  buttonClassName?: string;
}

export function ButtonPopover({
  buttonText,
  buttonIcon,
  buttonVariant = 'outline',
  popoverContent,
  popoverPosition = 'right',
  className = '',
  indicatorIcon,
  buttonClassName,
}: ButtonPopoverProps): ReactElement {
  const [isOpen, setIsOpen] = useState(false);

  // Position classes mapping
  const positionClasses = {
    top: 'bottom-full mb-2 left-1/2 transform -translate-x-1/2',
    right: 'left-full ml-2 top-1/2 transform -translate-y-1/2',
    bottom: 'top-full mt-2 left-1/2 transform -translate-x-1/2',
    left: 'right-full mr-2 top-1/2 transform -translate-y-1/2',
  };

  // Pointer (triangle) classes mapping
  const pointerClasses = {
    top: 'bottom-[-6px] left-1/2 border-l-8 border-l-transparent border-t-8 border-t-white border-r-8 border-r-transparent',
    right:
      'left-[-6px] top-1/2 border-t-8 border-t-transparent border-r-8 border-r-white border-b-8 border-b-transparent',
    bottom:
      'top-[-6px] left-1/2 border-l-8 border-l-transparent border-b-8 border-b-white border-r-8 border-r-transparent',
    left: 'right-[-6px] top-1/2 border-t-8 border-t-transparent border-l-8 border-l-white border-b-8 border-b-transparent',
  };

  return (
    <div className={`relative inline-block ${className}`}>
      {/* Trigger Button */}
      <Button
        variant={buttonVariant}
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 ${buttonClassName}`}
      >
        {buttonIcon && <span>{buttonIcon}</span>}
        {buttonText}
        {indicatorIcon && <span>{indicatorIcon}</span>}
      </Button>

      {/* Popover Content */}
      {isOpen && (
        <>
          {/* Overlay */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />

          {/* Popover */}
          <div
            className={`absolute z-50 min-w-[200px] bg-white rounded-md shadow-lg border border-gray-200 ${positionClasses[popoverPosition]}`}
          >
            {/* Pointer */}
            <div className={`absolute ${pointerClasses[popoverPosition]}`} />

            {/* Content */}
            <div className="p-4">{popoverContent}</div>
          </div>
        </>
      )}
    </div>
  );
}
