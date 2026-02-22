/* eslint-disable */
import useTimelineResizer from '../slotResizing/useTimelineResizer';
import { RefObject, useEffect, useCallback } from 'react';
import FullCalendar from '@fullcalendar/react';
import { CalendarViewType } from '..';

/**
 * Hook to manage timeline resizing functionality
 */
export const useTimelineResize = (
  calendarRef: RefObject<FullCalendar>,
  currentView: CalendarViewType,
  selectedResourcesLength: number,
  updateSlotMinWidth: (value: number) => void,
) => {
  // Initialize timeline slot resizers
  const { initializeResizeHandles } = useTimelineResizer(
    calendarRef,
    updateSlotMinWidth,
    [currentView, selectedResourcesLength],
  );

  // Re-initialize resizers when view changes or after calendar renders
  useEffect(() => {
    if (calendarRef.current) {
      // Small delay to ensure calendar is fully rendered
      const timer = setTimeout(() => {
        initializeResizeHandles();
      }, 200);

      return () => clearTimeout(timer);
    }
  }, [
    calendarRef.current,
    currentView,
    selectedResourcesLength,
    initializeResizeHandles,
  ]);

  // Handle initialization after date changes or view mount
  const handleReinitializeResizers = useCallback(() => {
    setTimeout(() => {
      initializeResizeHandles();
    }, 100);
  }, [initializeResizeHandles]);

  return {
    handleReinitializeResizers,
  };
};
