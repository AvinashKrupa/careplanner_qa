import React from 'react';
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerClose,
} from '@/components/ui/drawer';
import { Button } from '@/components/ui/button';

interface MoreEventsProps {
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  overlappingAppointments: Array<{
    id: string;
    title: string;
    start: Date;
    end: Date;
    extendedProps?: {
      appointmentType?: string;
      backgroundColor?: string;
    };
  }>;
  eventDateLabel: string;
}
const MoreEvents: React.FC<MoreEventsProps> = ({
  drawerOpen,
  setDrawerOpen,
  overlappingAppointments,
  eventDateLabel,
}) => {
  return (
    <Drawer open={drawerOpen} onOpenChange={setDrawerOpen}>
      <DrawerContent
        className="fixed top-0 right-0 h-full w-96 bg-white shadow-lg ml-auto border-l border-gray-200"
        style={{ transition: 'transform 0.3s ease-in-out', maxHeight: '90vh' }}
      >
        <DrawerHeader className="px-4">
          <DrawerTitle className="flex items-center justify-between w-full">
            <span>{eventDateLabel}</span>
            <DrawerClose asChild>
              <Button
                variant="ghost"
                size="sm"
                className="text-gray-600 hover:text-gray-800 rounded-lg border-2 border-black"
              >
                ✕
              </Button>
            </DrawerClose>
          </DrawerTitle>
        </DrawerHeader>
        <div className="p-4 space-y-3 overflow-y-auto h-[calc(100%-64px)] items-center justify-center">
          {[...(overlappingAppointments || [])].map((event, index) => {
            const iconSrc =
              index % 3 === 0
                ? '/svg/car.svg'
                : index % 3 === 1
                  ? '/svg/block.svg'
                  : '/svg/document-text.svg';

            return (
              <div
                key={event.id}
                className="flex items-start space-x-4 border p-3 shadow-sm"
                style={{
                  backgroundColor:
                    index % 3 === 0
                      ? '#F2F3FF'
                      : index % 3 === 1
                        ? '#F2FFF8'
                        : '#FFF2F2',
                  borderLeft:
                    index % 3 === 0
                      ? '6px solid #C0CFFF'
                      : index % 3 === 1
                        ? '6px solid #79C887'
                        : '6px solid #FFC0C0',
                  borderRadius: '6px',
                }}
              >
                <div
                  className="flex-shrink-0 rounded-full flex items-center justify-center"
                  style={{
                    backgroundColor:
                      event.extendedProps?.appointmentType ||
                      'rgb(242, 243, 255)',
                    width: '24px',
                    height: '24px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <img src={iconSrc} alt="Event Icon" className="w-4 h-4" />
                </div>
                <div>
                  <p
                    className="text-sm font-medium text-gray-900"
                    style={{ marginLeft: '-10px' }}
                  >
                    {event.title}
                  </p>
                  <p className="text-xs text-gray-500 flex items-center space-x-1">
                    <img
                      src="/svg/clock.svg"
                      alt="Clock Icon"
                      className="text-gray-400 flex-shrink-0 mr-2"
                      style={{ marginLeft: '-30px', width: 12, height: 12 }}
                    />
                    <span>
                      {new Date(event.start).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: true,
                      })}
                      {' - '}
                      {new Date(event.end).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: true,
                      })}
                      {' | '}
                      {new Date(event.start).toLocaleDateString([], {
                        month: '2-digit',
                        day: '2-digit',
                      })}
                    </span>
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </DrawerContent>
    </Drawer>
  );
};

export default MoreEvents;
