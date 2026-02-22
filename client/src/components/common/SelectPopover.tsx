import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { DownIcon } from '@nds/icon-library';
import { PopoverPortal } from '@radix-ui/react-popover';

interface ISelectPopover {
  value: string;
  onchange: (option: any) => void;
  options: any[];
}

const SelectPopover = ({ onchange, options, value }: ISelectPopover) => {
  const [container, setContainer] = useState(null);

  return (
    <>
      <Popover>
        <PopoverTrigger className="gap-1">
          <Button
            variant={'outline'}
            type="button"
            className={cn(
              'w-[100%] justify-start text-left font-normal rounded-full cursor-pointer text-white bg-cpl-primary-blue  hover:text-white',
              !value && 'text-muted-foreground',
            )}
          >
            {value || 'Select an option'}
            <div className="flex gap-1 items-center">
              |
              <DownIcon width={'16px'} height={'16px'} color="white" />
            </div>
          </Button>
        </PopoverTrigger>
        <PopoverPortal container={container}>
          <PopoverContent className="w-auto p-0 bg-white border">
            <div className="bg-white px-3 z-auto">
              {options.map((option) => (
                <div
                  className="py-2 border-b-2 last:border-b-0 cursor-pointer text-sm"
                  key={option.value}
                  onClick={() => {
                    onchange(option);
                  }}
                >
                  {option.label}
                </div>
              ))}
            </div>
          </PopoverContent>
        </PopoverPortal>
      </Popover>
      <div ref={setContainer} />
    </>
  );
};

export default SelectPopover;
