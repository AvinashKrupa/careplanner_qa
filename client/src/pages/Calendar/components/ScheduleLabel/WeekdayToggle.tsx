import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export default function WeekdayToggle({ setHideWeekends }) {
  const [activeView, setActiveView] = useState<'weekdays' | 'fullweek'>(
    'fullweek',
  );

  return (
    <div className="flex items-center space-x-4">
      {/* Toggle Buttons for Weekdays and Full Week */}
      <div className="flex space-x-2">
        <Button
          variant={activeView === 'weekdays' ? 'default' : 'outline'}
          size="sm"
          style={{
            backgroundColor: activeView === 'weekdays' ? '#43495E' : 'white',
          }}
          className="rounded-none"
          onClick={() => {
            setActiveView('weekdays');
            setHideWeekends(true);
          }}
        >
          Weekdays
        </Button>
        <Button
          variant={activeView === 'fullweek' ? 'default' : 'outline'}
          style={{
            backgroundColor: activeView === 'fullweek' ? '#43495E' : 'white',
          }}
          size="sm"
          className="rounded-none"
          onClick={() => {
            setActiveView('fullweek');
            setHideWeekends(false);
          }}
        >
          Full Week
        </Button>
      </div>

      {/* Dropdown Menu */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="rounded-none">
            <span className="text-lg">⋮</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem>Option 1</DropdownMenuItem>
          <DropdownMenuItem>Option 2</DropdownMenuItem>
          <DropdownMenuItem>Option 3</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
