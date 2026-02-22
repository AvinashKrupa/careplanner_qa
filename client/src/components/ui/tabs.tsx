import { useState, ReactNode, createContext, useContext } from 'react';
import { cn } from '@/lib/utils';

type TabsContextType = {
  activeTab: string;
  setActiveTab: (value: string) => void;
};

export const TabsContext = createContext<TabsContextType | undefined>(
  undefined,
);

type TabsProps = {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  children: ReactNode;
  className?: string;
};

export function Tabs({
  value,
  defaultValue,
  onValueChange,
  children,
  className,
}: TabsProps) {
  // Support controlled and uncontrolled usage
  const isControlled = value !== undefined && onValueChange !== undefined;
  const [internalTab, setInternalTab] = useState(defaultValue || '');

  const activeTab = isControlled ? value! : internalTab;
  const setActiveTab = isControlled ? onValueChange! : setInternalTab;

  return (
    <TabsContext.Provider value={{ activeTab, setActiveTab }}>
      <div className={`w-full ${className}`}>{children}</div>
    </TabsContext.Provider>
  );
}

export function TabsList({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex justify-between rounded-md p-1 gap-2 ${className}`}>
      {children}
    </div>
  );
}

export function TabsTrigger({
  value,
  children,
  disabled = false,
  className,
}: {
  value: string;
  children: ReactNode;
  disabled?: boolean;
  className?: string;
}) {
  const context = useContext(TabsContext);
  if (!context) throw new Error('TabsTrigger must be used inside Tabs');

  const { activeTab, setActiveTab } = context;

  const isActive = activeTab === value;

  return (
    <button
      className={cn(
        'p-[10px] text-sm font-normal rounded-[4px] transition-colors flex gap-2 mb-1 text-nowrap',
        isActive
          ? 'border border-cpl-primary-blue shadow-[1px_1px_6px_0px_#00000017] bg-cpl-light-blue-bg-color'
          : 'bg-white',
        className,
      )}
      onClick={() => setActiveTab(value)}
      disabled={disabled}
      type="button"
    >
      {children}
    </button>
  );
}

export function TabsContent({
  value,
  children,
  className,
}: {
  value: string;
  children: ReactNode;
  className?: string;
}) {
  const context = useContext(TabsContext);
  if (!context) throw new Error('TabsContent must be used inside Tabs');

  const isActive = context.activeTab === value;

  return <div className={cn(className, !isActive && 'hidden')}>{children}</div>;
}
