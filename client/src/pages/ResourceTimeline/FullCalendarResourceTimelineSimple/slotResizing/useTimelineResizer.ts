/* eslint-disable */
import { useEffect, useRef } from 'react';
import './TimelineResizer.css';

// CSS selectors for timeline elements
const SELECTORS = {
  TIMELINE_SLOT: '.fc-timeline-slot',
  TIMELINE_SLOT_RESIZER: '.fc-timeline-slot-resizer',
  COL_HEADER_CELL: '.fc-timeline-header .fc-col-header-cell',
  TIME_HEADER_CELL: '.fc-timeline-slots th',
  RESIZING_CLASS: 'fc-timeline-slot-resizing',
};

// Type definitions for element references
type TimelineElements = {
  contentSlot: HTMLElement;
  columnHeader: HTMLElement | null;
  timeHeader: HTMLElement | null;
};

/**
 * Custom hook to add resize handles to FullCalendar timeline slots
 *
 * @param calendarRef - Reference to the FullCalendar component
 * @param setSlotMinWidth - Function to update slot width state
 * @param dependencies - Array of dependencies that should trigger re-initialization
 */
const useTimelineResizer = (
  calendarRef: React.RefObject<any>,
  setSlotMinWidth: (width: number) => void,
  dependencies: any[] = [],
) => {
  // Keep track of starting width for accurate resizing
  const startWidthRef = useRef(0);
  const startXRef = useRef(0);
  const currentSlotRef = useRef<HTMLElement | null>(null);

  /**
   * Find all related timeline elements (content slot, column header, time header)
   * @param slotDate - The date attribute of the slot
   */
  const findTimelineElements = (
    slotDate: string | null,
  ): TimelineElements | null => {
    if (!slotDate || !currentSlotRef.current) return null;

    return {
      contentSlot: currentSlotRef.current,
      columnHeader: document.querySelector(
        `${SELECTORS.COL_HEADER_CELL}[data-date="${slotDate}"]`,
      ) as HTMLElement,
      timeHeader: document.querySelector(
        `${SELECTORS.TIME_HEADER_CELL}[data-date="${slotDate}"]`,
      ) as HTMLElement,
    };
  };

  /**
   * Apply width to a timeline element
   * @param element - The HTML element to apply width to
   * @param width - The width in pixels
   */
  const applyElementWidth = (
    element: HTMLElement | null,
    width: string | number,
  ) => {
    if (!element) return;

    const widthPx = typeof width === 'number' ? `${width}px` : width;

    element.style.width = widthPx;
    element.style.minWidth = widthPx;
    element.setAttribute('data-custom-width', 'true');
    element.setAttribute(
      'data-custom-width-value',
      typeof width === 'number' ? width.toString() : width.replace('px', ''),
    );
  };

  /**
   * Apply CSS class to a timeline element
   * @param element - The HTML element to apply class to
   * @param className - The class name to add/remove
   * @param add - Whether to add or remove the class
   */
  const applyElementClass = (
    element: HTMLElement | null,
    className: string,
    add: boolean,
  ) => {
    if (!element) return;

    if (add) {
      element.classList.add(className);
    } else {
      element.classList.remove(className);
    }
  };

  /**
   * Initialize resize handles on timeline slots
   */
  const initializeResizeHandles = () => {
    if (!calendarRef.current) return;

    // Wait for the next render cycle to ensure timeline slots are rendered
    setTimeout(() => {
      // Clean up any existing resizers first
      document
        .querySelectorAll(SELECTORS.TIMELINE_SLOT_RESIZER)
        .forEach((el) => el.remove());

      // Add resizers to each content slot
      const slots = document.querySelectorAll(SELECTORS.TIMELINE_SLOT);
      slots.forEach((slot) => {
        const slotDate = slot.getAttribute('data-date');
        if (!slotDate) return; // Skip slots without dates

        // Create resizer element for content slot
        const resizer = document.createElement('div');
        resizer.className = 'fc-timeline-slot-resizer';
        slot.appendChild(resizer);
        resizer.addEventListener('mousedown', startResize);

        // Apply custom width if previously set
        const customWidth = (slot as HTMLElement).getAttribute(
          'data-custom-width-value',
        );
        if (customWidth) {
          const elements = findTimelineElements(slotDate);
          if (elements) {
            applyElementWidth(elements.contentSlot, customWidth);
            applyElementWidth(elements.columnHeader, customWidth);
            applyElementWidth(elements.timeHeader, customWidth);
          }
        }
      });

      // Add resizers to each time header cell for resizing from headers
      const timeHeaders = document.querySelectorAll(SELECTORS.TIME_HEADER_CELL);
      timeHeaders.forEach((header) => {
        const slotDate = header.getAttribute('data-date');
        if (!slotDate) return; // Skip headers without dates

        // Create resizer element for time header
        const headerResizer = document.createElement('div');
        headerResizer.className =
          'fc-timeline-slot-resizer fc-timeline-header-resizer';
        header.appendChild(headerResizer);
        headerResizer.addEventListener('mousedown', (e) => {
          // Find matching content slot and set it as current for resize operations
          const matchingSlot = document.querySelector(
            `${SELECTORS.TIMELINE_SLOT}[data-date="${slotDate}"]`,
          );
          if (matchingSlot) {
            // Store current header for visual reference
            const headerElement = header as HTMLElement;
            headerElement.dataset.isHeaderResizing = 'true';

            // Trigger resize using the matched content slot as reference
            startResize(e, matchingSlot as HTMLElement);
          }
        });
      });

      // Sync widths from slots to headers (in case headers were recreated)
      document
        .querySelectorAll(
          `${SELECTORS.TIMELINE_SLOT}[data-custom-width="true"]`,
        )
        .forEach((slot) => {
          const slotDate = slot.getAttribute('data-date');
          const customWidth = slot.getAttribute('data-custom-width-value');

          if (slotDate && customWidth) {
            // Find and update column headers
            const columnHeader = document.querySelector(
              `${SELECTORS.COL_HEADER_CELL}[data-date="${slotDate}"]`,
            );
            applyElementWidth(columnHeader as HTMLElement, customWidth);

            // Find and update time headers
            const timeHeader = document.querySelector(
              `${SELECTORS.TIME_HEADER_CELL}[data-date="${slotDate}"]`,
            );
            applyElementWidth(timeHeader as HTMLElement, customWidth);
          }
        });
    }, 200);
  };

  /**
   * Start the resize operation
   * @param e - The mouse down event
   * @param targetSlot - Optional target slot for header resizing
   */
  const startResize = (e: MouseEvent, targetSlot?: HTMLElement) => {
    e.preventDefault();
    const resizer = e.target as HTMLElement;
    const slot = targetSlot || (resizer.parentElement as HTMLElement);
    if (!slot) return;

    // Store current slot and its initial dimensions
    currentSlotRef.current = slot;
    startWidthRef.current = slot.offsetWidth;
    startXRef.current = e.clientX;

    // Add resizing class and highlighting
    resizer.classList.add('resizing');

    const slotDate = slot.getAttribute('data-date');
    const elements = findTimelineElements(slotDate);

    if (elements) {
      // Add highlighting class to all related elements
      applyElementClass(elements.contentSlot, SELECTORS.RESIZING_CLASS, true);
      applyElementClass(elements.columnHeader, SELECTORS.RESIZING_CLASS, true);
      applyElementClass(elements.timeHeader, SELECTORS.RESIZING_CLASS, true);
    }

    // Add global event listeners
    document.addEventListener('mousemove', handleResize);
    document.addEventListener('mouseup', stopResize);
  };

  /**
   * Handle the resize operation
   * @param e - The mouse move event
   */
  const handleResize = (e: MouseEvent) => {
    if (!currentSlotRef.current) return;

    const diff = e.clientX - startXRef.current;
    const newWidth = Math.max(50, startWidthRef.current + diff);
    const slotDate = currentSlotRef.current.getAttribute('data-date');

    const elements = findTimelineElements(slotDate);
    if (elements) {
      // Apply the new width to all related elements
      applyElementWidth(elements.contentSlot, newWidth);
      applyElementWidth(elements.columnHeader, newWidth);
      applyElementWidth(elements.timeHeader, newWidth);
    }
  };

  /**
   * Stop the resize operation
   */
  const stopResize = () => {
    if (!currentSlotRef.current) return;

    // Get elements associated with the current slot
    const slotDate = currentSlotRef.current.getAttribute('data-date');
    const elements = findTimelineElements(slotDate);

    if (elements) {
      // Remove resizing class from resizer
      const resizer = elements.contentSlot.querySelector(
        SELECTORS.TIMELINE_SLOT_RESIZER,
      );
      if (resizer) {
        resizer.classList.remove('resizing');
      }

      // Remove resizing class from header resizer
      if (elements.timeHeader) {
        const headerResizer = elements.timeHeader.querySelector(
          SELECTORS.TIMELINE_SLOT_RESIZER,
        );
        if (headerResizer) {
          headerResizer.classList.remove('resizing');
        }

        // Clear header resizing flag
        elements.timeHeader.removeAttribute('data-is-header-resizing');
      }

      // Remove highlighting from all elements
      applyElementClass(elements.contentSlot, SELECTORS.RESIZING_CLASS, false);
      applyElementClass(elements.columnHeader, SELECTORS.RESIZING_CLASS, false);
      applyElementClass(elements.timeHeader, SELECTORS.RESIZING_CLASS, false);
    }

    // Clean up global event listeners
    document.removeEventListener('mousemove', handleResize);
    document.removeEventListener('mouseup', stopResize);
    currentSlotRef.current = null;
  };

  // Initialize resize handles and register event listeners
  useEffect(() => {
    initializeResizeHandles();

    // Re-initialize when view changes or other dependencies change
    const calendar = calendarRef.current?.getApi();
    if (calendar) {
      calendar.on('viewDidMount', initializeResizeHandles);
      calendar.on('datesSet', initializeResizeHandles);
    }

    return () => {
      // Clean up event listeners
      const calendar = calendarRef.current?.getApi();
      if (calendar) {
        calendar.off('viewDidMount', initializeResizeHandles);
        calendar.off('datesSet', initializeResizeHandles);
      }
      document.removeEventListener('mousemove', handleResize);
      document.removeEventListener('mouseup', stopResize);
    };
  }, [calendarRef.current, ...dependencies]);

  return { initializeResizeHandles };
};

export default useTimelineResizer;
