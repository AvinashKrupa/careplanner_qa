import { FC, useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronDown } from 'lucide-react';
import { CalendarView } from '../Scheduler/types';

// Define custom view options
export const customViewOptions = [
  { id: 'custom2Day', label: '2 Days' },
  { id: 'custom3Day', label: '3 Days' },
  { id: 'custom4Day', label: '4 Days' },
  { id: 'custom5Day', label: '5 Days' },
  { id: 'custom6Day', label: '6 Days' },
  { id: 'custom7Day', label: '7 Days' },
  { id: 'custom2Week', label: '2 Weeks' },
  { id: 'custom3Week', label: '3 Weeks' },
  { id: 'custom4Week', label: '4 Weeks' },
];

export interface CustomViewOption {
  id: string;
  label: string;
}

interface CustomViewDropdownProps {
  currentView: string;
  onViewChange: (view: CalendarView) => void;
  className?: string;
}

const SimpleCustomViewDropdown: FC<CustomViewDropdownProps> = ({
  currentView,
  onViewChange,
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Find the current selected view label
  const currentViewLabel =
    customViewOptions.find((option) => option.id === currentView)?.label ||
    'Custom';

  // Check if a custom view is selected
  const isCustomViewSelected = currentView.startsWith('custom');

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleOptionClick = (optionId: string) => {
    onViewChange(optionId as CalendarView);
    setIsOpen(false);
  };

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <Button
        variant="outline"
        onClick={() => setIsOpen(!isOpen)}
        className={`min-w-[100px] h-[28px] rounded-[2px] border border-solid px-[12px] py-[6px] 
        text-sm flex items-center justify-center gap-1
        ${
          isCustomViewSelected
            ? 'bg-white border-[#1B1E28] text-black'
            : 'bg-[#f5f5f5] border-gray-300 text-black'
        }`}
      >
        <span>{currentViewLabel}</span>
        <ChevronDown
          className={`h-3 w-3 opacity-70 transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </Button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-1 w-[120px] rounded-md bg-white shadow-lg border z-[9999] p-1">
          {customViewOptions.map((option) => (
            <div
              key={option.id}
              onClick={() => handleOptionClick(option.id)}
              className={`text-sm px-3 py-1.5 cursor-pointer rounded-sm hover:bg-gray-50 ${
                currentView === option.id
                  ? 'bg-gray-100 font-medium text-black'
                  : 'text-gray-700'
              }`}
            >
              {option.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SimpleCustomViewDropdown;
