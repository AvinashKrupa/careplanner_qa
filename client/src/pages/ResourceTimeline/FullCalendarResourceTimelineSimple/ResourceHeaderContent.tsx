import * as React from 'react';
import { useEffect, useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Input } from '@/components/ui/input';
import { X, Search, Loader2 } from 'lucide-react';
import { UserIcon, UsersIcon } from '@nds/icon-library';
import { ResourceOption } from './eventManagement';

interface ResourceHeaderContentProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  searchResults: ResourceOption[];
  selectResource: (resource: ResourceOption) => void;
  isLoading: boolean;
}

/**
 * ResourceHeaderContent - A component for the header of the resource area in FullCalendar
 * Provides search functionality and displays selected resources as tags
 */
const ResourceHeaderContent: React.FC<ResourceHeaderContentProps> = ({
  searchQuery,
  setSearchQuery,
  searchResults,
  selectResource,
  isLoading,
}) => {
  const [open, setOpen] = useState(false);
  const searchInputRef = useRef<HTMLDivElement>(null);
  const [dropdownPosition, setDropdownPosition] = useState({
    top: 0,
    left: 0,
    width: 0,
  });

  // Function to calculate and update dropdown position
  const updateDropdownPosition = (): void => {
    if (searchInputRef.current) {
      const rect = searchInputRef.current.getBoundingClientRect();
      setDropdownPosition({
        top: rect.bottom + window.scrollY + 4, // Add a small gap
        left: rect.left + window.scrollX,
        width: rect.width,
      });
    }
  };

  // Update position when the dropdown opens or window resizes
  useEffect(() => {
    if (open) {
      updateDropdownPosition();

      // Add resize listener to update position if window size changes
      window.addEventListener('resize', updateDropdownPosition);

      // Cleanup
      return () => {
        window.removeEventListener('resize', updateDropdownPosition);
      };
    }
  }, [open, searchQuery]);

  return (
    <div className="h-full w-full">
      {/* Custom search input */}
      <div className="relative h-full" ref={searchInputRef}>
        <div className="relative h-full">
          <Input
            parentClasses="h-full"
            placeholder="Search Client/Staff"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 h-full text-cpl-Secondary-grey-dark text-xs rounded-none border-b border-t-0 border-l-0 border-r-0 border-cpl-secondary-light-grey"
            onFocus={() => setOpen(true)}
          />
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          {searchQuery && (
            <X
              className="absolute right-2.5 top-1/2 -translate-y-1/2  text-black cursor-pointer hover:text-black h-[16px] w-[16px]"
              onClick={() => setSearchQuery('')}
            />
          )}
        </div>
      </div>

      {/* Search results dropdown in a portal */}
      {open &&
        (searchQuery.length >= 1 || isLoading) &&
        createPortal(
          <div
            className="fixed bg-white border border-gray-200 rounded-md shadow-lg overflow-hidden max-h-[300px] overflow-y-auto"
            style={{
              zIndex: 10000,
              top: `${dropdownPosition.top}px`,
              left: `${dropdownPosition.left}px`,
              width: `${dropdownPosition.width}px`,
            }}
          >
            {isLoading ? (
              <div className="flex items-center justify-center py-4">
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                <span className="text-sm text-gray-500">Searching...</span>
              </div>
            ) : searchResults.length === 0 ? (
              <div className="py-3 px-4 text-sm text-gray-500 text-center">
                No results found
              </div>
            ) : (
              <>
                {searchResults
                  .filter((item) => item.type === 'Staff')
                  .map((staff) => (
                    <div
                      key={staff.id}
                      className="flex items-center px-4 py-2 hover:bg-gray-50 cursor-pointer"
                      onClick={() => {
                        selectResource(staff);
                        setOpen(false);
                      }}
                    >
                      <div className="flex-shrink-0 w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center mr-3">
                        <UsersIcon
                          width={16}
                          height={16}
                          color="var(--color-cpl-primary-dark-greyish-blue)"
                        />
                      </div>
                      <span className="text-sm">{staff.label}</span>
                    </div>
                  ))}

                {searchResults
                  .filter((item) => item.type === 'Client')
                  .map((client) => (
                    <div
                      key={client.id}
                      className="flex items-center px-4 py-2 hover:bg-gray-50 cursor-pointer"
                      onClick={() => {
                        selectResource(client);
                        setOpen(false);
                      }}
                    >
                      <div className="flex-shrink-0 w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center mr-3">
                        <UserIcon
                          width={16}
                          height={16}
                          color="var(--color-cpl-primary-dark-greyish-blue)"
                        />
                      </div>
                      <span className="text-sm">{client.label}</span>
                    </div>
                  ))}
              </>
            )}
          </div>,
          document.body,
        )}

      {/* Add click outside handler */}
      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-[9990]"
            onClick={() => setOpen(false)}
          />,
          document.body,
        )}
    </div>
  );
};

export default ResourceHeaderContent;
