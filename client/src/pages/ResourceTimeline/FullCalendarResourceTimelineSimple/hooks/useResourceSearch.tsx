import { useState, useEffect, useRef, useContext } from 'react';
import { debounce } from 'lodash';
import { Staff, Client } from '@/pages/Calendar/components/User/types';
import { ResourceOption, ResourceType } from '../eventManagement';
import { CRMContext } from '@/pages/Calendar/contextProvider/CrmProvider';
import { useOrganization } from '@/hooks/useOrganization';

export function useResourceSearch(): {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  searchResults: ResourceOption[];
  selectedResources: ResourceOption[];
  selectResource: (resource: ResourceOption) => void;
  removeResource: (resource: string) => void;
  clearResources: () => void;
  isLoading: boolean;
} {
  const organizationId = useOrganization().organizationId;
  const [searchQuery, setSearchQuery] = useState('');
  const { staff, clients, getStaffs, getClients, getTeams, teams } =
    useContext(CRMContext);
  const [selectedResources, setSelectedResources] = useState<ResourceOption[]>(
    [],
  );
  const [searchResults, setSearchResults] = useState<ResourceOption[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Create a stable ref for the debounced function
  const debouncedSearchRef = useRef<any>(null);

  // Convert staff to resource options
  const mapStaffToOptions = (staffs: Staff[]): ResourceOption[] => {
    return staffs.map((staff) => ({
      id: staff.staffId,
      label: staff.staffName,
      type: 'Staff' as ResourceType,
      color: '#3788d8', // Default color for staff
    }));
  };

  // Convert clients to resource options
  const mapClientsToOptions = (clients: Client[]): ResourceOption[] => {
    return clients.map((client) => ({
      id: client.clientId,
      label: client.clientName,
      type: 'Client' as ResourceType,
      color: '#ff8800', // Default color for clients
      businessHours: {
        startTime: '08:00',
        endTime: '17:00',
      },
    }));
  };

  const mapTeamsToOptions = (
    teams: { id: string; name: string }[],
  ): ResourceOption[] => {
    return teams.map((team) => ({
      id: team.id,
      label: team.name,
      type: 'Teams' as ResourceType,
      color: '#34A853', // Default color for teams
    }));
  };

  // Initialize the debounced function only once
  useEffect(() => {
    // Create the actual search function that will be debounced
    const searchResources = async (query: string): Promise<void> => {
      if (query.length < 1) {
        setSearchResults([]);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);

      try {
        // Get staff and clients matching the query
        Promise.all([
          getStaffs({
            search: query,
            pageSize: 10,
            page: 1,
          }),
          getClients({
            search: query,
            pageSize: 10,
            page: 1,
          }),
          getTeams(query),
        ]);
      } catch (error) {
        console.error('Error performing resource search:', error);
      } finally {
        setIsLoading(false);
      }
    };

    // Create the debounced version of our search function with a 500ms delay
    debouncedSearchRef.current = debounce(searchResources, 500);

    // Cleanup function
    return () => {
      // Cancel any pending debounced calls when component unmounts
      if (debouncedSearchRef.current?.cancel) {
        debouncedSearchRef.current.cancel();
      }
    };
  }, []); // Only recreate when these dependencies change

  useEffect(() => {
    // Combine results
    const staffOptions = mapStaffToOptions(staff.staffs || []);
    const clientOptions = mapClientsToOptions(clients.clients || []);
    const teamOptions = mapTeamsToOptions(teams || []);

    // Filter out already selected resources
    const selectedIds = selectedResources.map((r) => r.id);
    const filteredStaffOptions = staffOptions.filter(
      (option) => !selectedIds.includes(option.id),
    );
    const filteredClientOptions = clientOptions.filter(
      (option) => !selectedIds.includes(option.id),
    );
    const filteredTeamsOptions = teamOptions.filter(
      (option) => !selectedIds.includes(option.id),
    );

    // Combine and sort results
    const combined = [
      ...filteredStaffOptions,
      ...filteredClientOptions,
      ...filteredTeamsOptions,
    ];
    setSearchResults(combined);
  }, [staff, clients?.clients, selectedResources, teams]);

  // Trigger the debounced search when query changes
  useEffect(() => {
    // Don't search if query is too short
    if (searchQuery.length < 1) {
      setSearchResults([]);
      return;
    }

    // Only set loading state for queries that will actually trigger a search
    if (searchQuery.length >= 1) {
      setIsLoading(true);
    }

    // Use the debounced search function from our ref
    if (debouncedSearchRef.current) {
      debouncedSearchRef.current(searchQuery);
    }
  }, [searchQuery]);

  // Handle resource selection
  const selectResource = (resource: ResourceOption): void => {
    setSelectedResources((prev) => {
      const isAlreadySelected = prev.some((r) => r.id === resource.id);
      if (isAlreadySelected) {
        return [...prev];
      }
      return [...prev, resource];
    });

    // Clear search results after selection
    setSearchQuery('');
    setSearchResults([]);
  };

  // Handle resource removal
  const removeResource = (resourceId: string): void => {
    setSelectedResources((prev) => prev.filter((r) => r.id !== resourceId));
  };

  // Clear all selected resources
  const clearResources = (): void => {
    setSelectedResources([]);
  };

  useEffect(() => {
    clearResources();
  }, [organizationId]);

  return {
    searchQuery,
    setSearchQuery,
    searchResults,
    selectedResources,
    selectResource,
    removeResource,
    clearResources,
    isLoading,
  };
}
