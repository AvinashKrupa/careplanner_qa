import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import {
  DriveIcon,
  InfoIcon,
  NonServiceIcon,
  ServiceIcon,
  GroupIcon,
  BreakTimeIcon,
} from '@nds/icon-library';
import { PopoverPortal } from '@radix-ui/react-popover';
import { ReactElement, useState } from 'react';
import { cn } from '@/lib/utils';
import UnavailableIcon from '@/icons/UnavailableIcon';

interface LegendSectionProps {
  title: string;
  children: React.ReactNode;
}

const LegendSection = ({
  title,
  children,
}: LegendSectionProps): ReactElement => (
  <div className="w-full flex items-center gap-2">
    <p className="font-medium text-[11px] text-cpl-primary-dark-greyish-blue">
      {title} :
    </p>
    <div className="flex flex-wrap gap-x-4 gap-y-2">{children}</div>
  </div>
);

interface LegendItemProps {
  icon: React.ReactNode;
  label: string;
}

const LegendItem = ({ icon, label }: LegendItemProps): ReactElement => (
  <div className="flex items-center gap-1.5">
    <div className="flex items-center">{icon}</div>
    <div className="text-[11px] font-medium !text-cpl-primary-greyish-blue">
      {label}
    </div>
  </div>
);

interface StateDotProps {
  className?: string;
  striped?: boolean;
}

const StateDot = ({ className, striped }: StateDotProps): ReactElement => (
  <span
    className={cn('h-[10px] w-[15px] rounded-[4px]', className)}
    style={
      striped
        ? {
            backgroundImage: `repeating-linear-gradient(
      160deg,
      var(--color-cpl-secondary-light-blue-bg),
      var(--color-cpl-secondary-light-blue-bg) 2px,
      var(--color-cpl-primary-blue) 2px,
      var(--color-cpl-primary-blue) 3px
    )`,
            // 'repeating-linear-gradient(45deg,#93c5fd,#93c5fd 2px,#bfdbfe 2px,#bfdbfe 4px)',
          }
        : undefined
    }
  />
);

export const AppointmentLegendPopover = (): JSX.Element => {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);

  return (
    <>
      <Popover>
        <div className="flex items-center">
          <PopoverTrigger asChild>
            <button
              type="button"
              className="inline-flex items-center justify-center shrink-0 p-1 hover:bg-gray-100 rounded"
            >
              <InfoIcon width="18px" height="18px" />
            </button>
          </PopoverTrigger>
        </div>

        <PopoverPortal container={container ?? undefined}>
          <PopoverContent
            className="w-auto p-0 bg-white h-34 overflow-auto"
            side="bottom"
            align="end"
            alignOffset={-50}
            sideOffset={12}
          >
            <div className="popover-caret" />
            <div className="text-[13px] text-cpl-text-dark font-semibold p-2 border-b border-cpl-secondary-light-grey">
              Quick Guide
            </div>
            <div className="space-y-2 text-xs p-2 text-cpl-text-medium-dark">
              {/* Appointment Type */}
              <LegendSection title="Appointment Type">
                <div className="flex items-center gap-2">
                  <LegendItem
                    icon={
                      <ServiceIcon
                        width={24}
                        height={24}
                        color="var(--color-cpl-primary-greyish-blue)"
                      />
                    }
                    label="Service"
                  />{' '}
                  |
                  <LegendItem
                    icon={
                      <NonServiceIcon
                        width={24}
                        height={24}
                        color="var(--color-cpl-primary-greyish-blue)"
                      />
                    }
                    label="Non-Service"
                  />{' '}
                  |
                  <LegendItem
                    icon={
                      <DriveIcon
                        width={24}
                        height={24}
                        color="var(--color-cpl-primary-greyish-blue)"
                      />
                    }
                    label="Drive-Time"
                  />{' '}
                  |
                  <LegendItem
                    icon={
                      <BreakTimeIcon
                        width={24}
                        height={24}
                        color="var(--color-cpl-primary-greyish-blue)"
                      />
                    }
                    label="Break-Time"
                  />{' '}
                  |
                  <LegendItem
                    icon={
                      <UnavailableIcon
                        width={24}
                        height={24}
                        color="var(--color-cpl-primary-greyish-blue)"
                      />
                    }
                    label="Unavailable"
                  />{' '}
                  |
                  <LegendItem
                    icon={
                      <GroupIcon
                        width={24}
                        height={24}
                        color="var(--color-cpl-primary-greyish-blue)"
                      />
                    }
                    label="Group"
                  />
                </div>
              </LegendSection>

              {/* Appointment State */}
              <LegendSection title="Appointment State">
                <div className="flex items-center gap-2">
                  <LegendItem
                    icon={
                      <StateDot className="bg-white border border-cpl-primary-blue" />
                    }
                    label="Incomplete"
                  />{' '}
                  |
                  <LegendItem
                    icon={
                      <StateDot className="bg-cpl-secondary-light-blue-bg" />
                    }
                    label="Complete"
                  />{' '}
                  |
                  <LegendItem
                    icon={<StateDot striped />}
                    label="Partially Complete"
                  />
                </div>
              </LegendSection>

              {/* Appointment Validation */}
              <LegendSection title="Appointment Validation">
                <div className="flex items-center gap-2">
                  <LegendItem
                    icon={
                      <ServiceIcon
                        width={24}
                        height={24}
                        color="var(--color-cpl-error)"
                      />
                    }
                    label="Error/Warning"
                  />{' '}
                  |
                  <LegendItem
                    icon={
                      <ServiceIcon
                        width={24}
                        height={24}
                        color="var(--color-cpl-primary-greyish-blue)"
                      />
                    }
                    label="Created/Completed"
                  />
                </div>
              </LegendSection>
            </div>
          </PopoverContent>
        </PopoverPortal>
      </Popover>

      {/* Portal container anchor */}
      <div ref={setContainer} />
    </>
  );
};
