import { createContext, FC, ReactNode, useState, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { CalendarPreferences } from '../components/PreferencesDrawer/PreferencesDrawer';
import { VITE_REACT_APP_ENVIRONMENT } from '@/config';
import { getUserPreference, saveUserPreference } from '@/pages/Calendar/services/userService';

interface LayoutContextType {
  isScreenView: boolean;
  isSideCalendarOpen: boolean;
  isCalendarPinned: boolean;
  toggleScreenView: () => void;
  toggleIsCalendarPinned: () => void;
  toggleSidePanel: () => void;
  calendarPreferences: CalendarPreferences;
  setCalendarPreferences: (preferences: CalendarPreferences) => void;
  selectedOrganization: string;
  setSelectedOrganization: (orgId: string) => void;
  isFilterActive: boolean;
  setIsFilterActive: (value: boolean) => void;
}

interface LayoutProviderProps {
  children: ReactNode;
}

export const LayoutContext = createContext<LayoutContextType | undefined>(
  undefined,
);

export const LayoutProvider: FC<LayoutProviderProps> = ({ children }) => {
  const [isScreenView, setIsScreenView] = useState<boolean>(false);
  const [isSideCalendarOpen, setIsSideCalendarOpen] = useState<boolean>(false);
  const [isCalendarPinned, setIsCalendarPinned] = useState<boolean>(false);
  const getOrganizationFromSession = (): string => {
    return sessionStorage.getItem('organizationId') || '';
  };
  const userId = sessionStorage.getItem('userId') || '';
  const [isFilterActive, setIsFilterActive] = useState<boolean>(false);

  const [selectedOrganization, setSelectedOrganization] = useState<string>(
    getOrganizationFromSession(),
  );
  const [calendarPreferences, setCalendarPreferences] =
    useState<CalendarPreferences>({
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
        incomplete: true,
        excludeCancelled: true,
      },
      layout: 'grid',
      weekType: 'workWeek',
    });

  const location = useLocation();
  
  /* LOAD USER PREFERENCE */
  useEffect(() => {
    if (!userId) return;

    const loadPreference = async () => {
      try {
        const pref = await getUserPreference(userId);

        if (pref) {
          setIsSideCalendarOpen(pref.expandedView);
          setIsCalendarPinned(pref.calendarPined);
        }
      } catch (error) {
        console.error('Failed to load calendar preference', error);
      }
    };

    loadPreference();
  }, [userId]);

  /* SAVE USER PREFERENCE */
  const persistPreference = useCallback(
    async (
      override?: Partial<{
        expandedView: boolean;
        calendarPined: boolean;
      }>,
    ) => {
      if (!userId) return;

      try {
        await saveUserPreference({
          userId,
          expandedView:
            override?.expandedView ?? isSideCalendarOpen,
          calendarPined:
            override?.calendarPined ?? isCalendarPinned,
        });
      } catch (error) {
        console.error('Failed to save calendar preference', error);
      }
    },
    [userId, isSideCalendarOpen, isCalendarPinned],
  );

  useEffect(() => {
    setCalendarPreferences((prev) => ({
      ...prev,
      layout: location.pathname === '/timeline' ? 'timeline' : 'grid',
    }));
  }, [location.pathname]);

  const toggleScreenView = (): void => {
    setIsScreenView((prev) => !prev);
  };

  const toggleSidePanel = (): void => {
    if (isCalendarPinned) return;

    setIsSideCalendarOpen((prev) => {
      const next = !prev;
      persistPreference({ expandedView: next });
      return next;
    });
  };

  const toggleIsCalendarPinned = (): void => {
    setIsCalendarPinned((prev) => {
      const next = !prev;
      persistPreference({ calendarPined: next });
      return next;
    });
  };

  return (
    <LayoutContext.Provider
      value={{
        isScreenView,
        isSideCalendarOpen,
        isCalendarPinned,
        toggleScreenView,
        toggleIsCalendarPinned,
        toggleSidePanel,
        calendarPreferences,
        setCalendarPreferences,
        selectedOrganization,
        setSelectedOrganization,
        isFilterActive,
        setIsFilterActive,
      }}
    >
      {children}
    </LayoutContext.Provider>
  );
};
