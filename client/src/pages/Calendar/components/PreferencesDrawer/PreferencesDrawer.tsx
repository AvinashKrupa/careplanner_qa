/* eslint-disable max-lines-per-function */
import { CalendarPreferences } from '../types/calendarPreferences.types';
import { FC, useState, useContext, useEffect } from 'react';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { CloseIcon, CrossIcon } from '@nds/icon-library';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { LayoutContext } from '../../contextProvider/LayoutProvider';
import { BillableToggle } from './components/BillableToggle';
import { TimeRangeSelector } from './components/TimeRangeSelector';
import { StatusFilter } from './components/StatusFilter';
import { AppointmentFilter } from './components/AppointmentFilter';
import { useNavigate } from 'react-router-dom';

interface PreferencesDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const DEFAULT_PREFERENCES: CalendarPreferences = {
  billable: true,
  timeRange: {
    from: '00:00',
    to: '23:00',
  },
  appointmentTypes: {
    service: true,
    nonService: true,
    breakTime: true,
    driveTime: true,
    unavailable: true,
  },

  appointmentState: {
    completed: true,
    incomplete: true,
    excludeCancelled: true,
  },
  layout: 'grid',
  weekType: 'workWeek',
};
const isDefaultPreferences = (prefs: CalendarPreferences): boolean => {
  return JSON.stringify(prefs) === JSON.stringify(DEFAULT_PREFERENCES);
};
export const PreferencesDrawer: FC<PreferencesDrawerProps> = ({
  open,
  onOpenChange,
}) => {
  const navigate = useNavigate();
  const { calendarPreferences, setCalendarPreferences, setIsFilterActive } =
    useContext(LayoutContext);
  const [preferences, setPreferences] = useState<CalendarPreferences>(() => ({
    ...DEFAULT_PREFERENCES,
    ...calendarPreferences,
    appointmentTypes: {
      ...DEFAULT_PREFERENCES.appointmentTypes,
      ...calendarPreferences?.appointmentTypes,
    },
    status: {
      ...DEFAULT_PREFERENCES.status,
      ...calendarPreferences?.status,
    },
  }));

  const [appliedFilters, setAppliedFilters] = useState<string[]>([
    'Service',
    'Grid View',
    'Working Days View',
  ]);

  const [expandedSections, setExpandedSections] = useState({
    appliedFilters: true,
    timeRange: true,
    appointments: true,
    status: true,
    layout: true,
    view: true,
  });

  const toggleSection = (section: keyof typeof expandedSections): void => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  useEffect(() => {
    if (calendarPreferences) {
      setPreferences((prev) => ({
        ...prev,
        ...calendarPreferences,
        appointmentState: {
          ...DEFAULT_PREFERENCES.appointmentState,
          ...calendarPreferences.appointmentState,
        },
      }));
    }
  }, [calendarPreferences]);

  const handleApply = (): void => {
    setCalendarPreferences(preferences);
    const filtersApplied = !isDefaultPreferences(preferences);
    setIsFilterActive(filtersApplied);
    const filters: string[] = [];

    /* -------- Appointment Types -------- */
    Object.entries(preferences.appointmentTypes).forEach(([key, value]) => {
      if (value) {
        filters.push(
          key.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase()),
        );
      }
    });

    /* -------- Status -------- */
    if (preferences.status.active) filters.push('Active');
    if (preferences.status.cancelled) filters.push('Cancelled');

    /* -------- Layout -------- */
    filters.push(preferences.layout === 'grid' ? 'Grid View' : 'Timeline View');

    /* -------- Week Type -------- */
    filters.push(
      preferences.weekType === 'workWeek'
        ? 'Working Days View'
        : 'Full Week View',
    );

    setAppliedFilters(filters);
    onOpenChange(false);

    navigate(preferences.layout === 'timeline' ? '/timeline' : '/');
  };

  const removeFilter = (filter: string): void => {
    setAppliedFilters((prev) => prev.filter((f) => f !== filter));

    if (filter === 'Active' || filter === 'Cancelled') {
      setPreferences((prev) => ({
        ...prev,
        status: DEFAULT_PREFERENCES.status,
      }));
    } else if (
      [
        'Service',
        'Non Service',
        'Break Time',
        'Drive Time',
        'Unavailable',
      ].includes(filter)
    ) {
      setPreferences((prev) => ({
        ...prev,
        appointmentTypes: DEFAULT_PREFERENCES.appointmentTypes,
      }));
    } else if (filter === 'Grid View' || filter === 'Timeline View') {
      setPreferences((prev) => ({
        ...prev,
        layout: DEFAULT_PREFERENCES.layout,
      }));
    } else if (filter === 'Working Days View' || filter === 'Full Week View') {
      setPreferences((prev) => ({
        ...prev,
        weekType: DEFAULT_PREFERENCES.weekType,
      }));
    }

    setTimeout(() => {
      setCalendarPreferences(preferences);
      setIsFilterActive(!isDefaultPreferences(preferences));
    }, 0);
  };

  return (
    <Drawer open={open} onOpenChange={onOpenChange} direction="right">
      <DrawerContent className="max-w-[350px] h-full bg-white">
        <DrawerHeader className="border-b border-cpl-secondary-grey-mediem px-6 py-4 bg-cpl-secondary-grey-light">
          <div className="flex items-center justify-between">
            <DrawerTitle className="text-lg font-semibold text-cpl-text-dark">
              Filters
            </DrawerTitle>
            <DrawerClose asChild>
              <button className="p-1 hover:bg-cpl-secondary-grey-mediem rounded-sm transition-colors">
                <CloseIcon
                  color="var(--color-cpl-primary-greyish-blue)"
                  height={'32px'}
                  width={'32px'}
                />
              </button>
            </DrawerClose>
          </div>
        </DrawerHeader>

        <div className="flex-1 overflow-y-auto p-6">
          {/* Billable Toggle */}
          <BillableToggle
            billable={preferences.billable}
            onChange={(value) =>
              setPreferences((prev) => ({ ...prev, billable: value }))
            }
          />

          {/* Applied Filters */}
          <div className="mb-6 border-b border-gray-200 border-dotted pb-6">
            <div className="flex items-center justify-between mb-3">
              <button
                onClick={() => toggleSection('appliedFilters')}
                className="flex items-center gap-2 text-sm font-semibold text-gray-900 hover:text-gray-700 justify-between w-full"
              >
                <div>Applied Filters</div>
                <div>
                  {expandedSections.appliedFilters ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </div>
              </button>
            </div>
            {expandedSections.appliedFilters && (
              <div className="flex flex-wrap gap-2">
                {appliedFilters.map((filter) => (
                  <div
                    key={filter}
                    className="inline-flex items-center gap-1 px-3 py-1 text-xs bg-cpl-secondary-light-grey border border-cpl-secondary-light-grey rounded-full text-cpl-primary"
                  >
                    <span>{filter}</span>
                    <button
                      onClick={() => removeFilter(filter)}
                      className="hover:bg-cpl-secondary-light-grey rounded-full p-0.5 transition-colors"
                    >
                      <CrossIcon
                        width={12}
                        height={12}
                        color="var(--color-cpl-primary)"
                      />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Time Range */}
          <TimeRangeSelector
            timeRange={preferences.timeRange}
            onChange={(field, value) =>
              setPreferences((prev) => ({
                ...prev,
                timeRange: { ...prev.timeRange, [field]: value },
              }))
            }
            isExpanded={expandedSections.timeRange}
            onToggle={() => toggleSection('timeRange')}
          />

          {/* Appointments */}
          <AppointmentFilter
            appointmentTypes={preferences.appointmentTypes}
            onChange={(field, value) =>
              setPreferences((prev) => ({
                ...prev,
                appointmentTypes: { ...prev.appointmentTypes, [field]: value },
              }))
            }
            isExpanded={expandedSections.appointments}
            onToggle={() => toggleSection('appointments')}
          />

          {/* Status */}
          <StatusFilter
            status={preferences.status}
            onChange={(field, value) =>
              setPreferences((prev) => ({
                ...prev,
                status: {
                  ...prev.status,
                  [field]: value,
                },
              }))
            }
            isExpanded={expandedSections.status}
            onToggle={() => toggleSection('status')}
          />

          {/* Layout */}
          <div className="mb-6 border-b border-gray-200 border-dotted pb-6">
            <button
              onClick={() => toggleSection('layout')}
              className="flex items-center gap-2 text-sm font-semibold text-gray-900 hover:text-gray-700 mb-3 justify-between w-full"
            >
              <div>Layout</div>
              {expandedSections.layout ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
            {expandedSections.layout && (
              <RadioGroup
                value={preferences.layout}
                onValueChange={(value) =>
                  setPreferences((prev) => ({
                    ...prev,
                    layout: value as 'grid' | 'timeline',
                  }))
                }
              >
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="grid" id="grid" />
                    <Label
                      htmlFor="grid"
                      className={`text-sm cursor-pointer ${
                        preferences.layout === 'grid'
                          ? '!text-cpl-text-dark'
                          : 'font-normal !text-cpl-secondary-grey-very-dark'
                      }`}
                    >
                      Grid View
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="timeline" id="timeline" />
                    <Label
                      htmlFor="timeline"
                      className={`text-sm cursor-pointer ${
                        preferences.layout === 'timeline'
                          ? '!text-cpl-text-dark'
                          : 'font-normal !text-cpl-secondary-grey-very-dark'
                      }`}
                    >
                      Timeline View
                    </Label>
                  </div>
                </div>
              </RadioGroup>
            )}
          </div>

          {/* Calendar Week Type */}
          <div className="mb-6">
            <button
              onClick={() => toggleSection('view')}
              className="flex items-center gap-2 text-sm font-semibold text-gray-900 hover:text-gray-700 mb-3 justify-between w-full"
            >
              <div>Week type view</div>
              {expandedSections.view ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
            {expandedSections.view && (
              <RadioGroup
                value={preferences.weekType}
                onValueChange={(value) =>
                  setPreferences((prev) => ({
                    ...prev,
                    weekType: value as 'workWeek' | 'fullWeek',
                  }))
                }
              >
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="workWeek" id="workWeek" />
                    <Label
                      htmlFor="workWeek"
                      className={`text-sm cursor-pointer ${
                        preferences.weekType === 'workWeek'
                          ? '!text-cpl-text-dark'
                          : 'font-normal !text-cpl-secondary-grey-very-dark'
                      }`}
                    >
                      Working Days View
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="fullWeek" id="fullWeek" />
                    <Label
                      htmlFor="fullWeek"
                      className={`text-sm cursor-pointer ${
                        preferences.weekType === 'fullWeek'
                          ? '!text-cpl-text-dark'
                          : 'font-normal !text-cpl-secondary-grey-very-dark'
                      }`}
                    >
                      Full Week View
                    </Label>
                  </div>
                </div>
              </RadioGroup>
            )}
          </div>
        </div>

        <div className="border-t border-cpl-secondary-grey-mediem p-6 bg-cpl-secondary-grey-light">
          <Button
            onClick={handleApply}
            className="w-full px-12 py-2.5 rounded-sm transition-colors"
          >
            Apply Filters
          </Button>
        </div>
      </DrawerContent>
    </Drawer>
  );
};
