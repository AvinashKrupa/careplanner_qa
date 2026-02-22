/* eslint-disable max-lines-per-function */
import { useState, useEffect, useContext, useRef, useCallback } from 'react';
import { SearchIcon } from '@nds/icon-library';
import { CRMContext, PAGE_SIZE } from '../../contextProvider/CrmProvider';
import { getColorFromId } from '../../utils/color.utils';
import { GetOptionsProps, PaginationState, User } from './types';
import InfiniteScrollList from '@nds/core-ui-components/Components/InfiniteScrollList';
import useDebounce from '@/hooks/useDebounce';
import { Checkbox } from '@/components/ui/checkbox';
import { usePermissions } from '@/pages/Calendar/contextProvider/PermissionProvider';
import { Permissions } from '@/lib/permissions';
import { fetchAllStaff } from '../../services/staffService';
import { useOrganization } from '@/hooks/useOrganization';
import type { Staff } from './types';

const UserContainer: React.FC = () => {
  const context = useContext(CRMContext);

  const {
    staff,
    clients,
    teams,
    selectedClientsIds,
    selectedStaffIds,
    selectedTeamsIds,
    isSelectedOrNot,
    setSelectedClientsIds,
    setSelectedStaffIds,
    setSelectedTeamsIds,
    getStaffs,
    getClients,
  } = context;

  const [activeTab, setActiveTab] = useState<'Staff' | 'Client' | 'Teams'>(
    'Staff',
  );
  const [searchTerm, setSearchTerm] = useState('');
  const [visibleData, setVisibleData] = useState<User[]>([]);
  const [pagination, setPagination] = useState<PaginationState>({
    isLoading: false,
  });

  const listRef = useRef<HTMLDivElement>(null);
  const isSearching = useRef(false);
  const hasInitializedSelection = useRef(false);
  const [completeStaffList, setCompleteStaffList] = useState<Staff[]>([]);

  const { hasPermission } = usePermissions();
  const { organizationId } = useOrganization();

  const canViewMySchedule = hasPermission(Permissions.MY_SCHEDULE);
  const canViewOtherSchedule = hasPermission(Permissions.OTHER_SCHEDULE);
  // const canViewBoth = canViewMySchedule && canViewOtherSchedule;

  const onlyMySchedule = canViewMySchedule && !canViewOtherSchedule;
  const userId = sessionStorage.getItem('userId');
  const loggedInUserName = sessionStorage.getItem('userName');

  const debouncedSearch = useDebounce(searchTerm, 500);

  // Memoized function to get full dataset based on current tab and search
  const getFullData = useCallback(() => {
    let data: User[] = [];

    if (activeTab === 'Staff') {
      data = staff.staffs.map((s) => ({
        id: s.staffId,
        name: s.staffName,
        selected: false,
      }));
    } else if (activeTab === 'Client') {
      data = clients.clients.map((c) => ({
        id: c.clientId,
        name: c.clientName,
        selected: false,
      }));
    } else {
      data = teams;
    }

    return data;
  }, [activeTab, staff.staffs, clients.clients, teams, debouncedSearch]);

  // Fetch complete staff list to find logged-in user
  useEffect(() => {
    if (!organizationId || completeStaffList.length > 0) {
      return;
    }

    const fetchCompleteStaffList = async (): Promise<void> => {
      try {
        const allStaff = await fetchAllStaff(organizationId);
        if (allStaff?.length > 0) {
          setCompleteStaffList(allStaff);
        }
      } catch (error) {
        console.error('Error fetching complete staff list:', error);
      }
    };

    fetchCompleteStaffList();
  }, [organizationId, completeStaffList.length]);

  // Auto-select logged-in user on first load for all users
  useEffect(() => {
    // Skip if already initialized or if user is already selected
    if (
      hasInitializedSelection.current ||
      !userId ||
      !completeStaffList.length ||
      selectedStaffIds.length > 0
    ) {
      return;
    }

    const loggedUser = completeStaffList.find((s) => s.staffId === userId);

    if (loggedUser) {
      setSelectedStaffIds([loggedUser.staffId]);
      hasInitializedSelection.current = true;
    }
  }, [completeStaffList, userId, selectedStaffIds.length, setSelectedStaffIds]);

  // Fetch complete staff list to find logged-in user
  useEffect(() => {
    if (!organizationId || completeStaffList.length > 0) {
      return;
    }

    const fetchCompleteStaffList = async (): Promise<void> => {
      try {
        const allStaff = await fetchAllStaff(organizationId);
        if (allStaff?.length > 0) {
          setCompleteStaffList(allStaff);
        }
      } catch (error) {
        console.error('Error fetching complete staff list:', error);
      }
    };

    fetchCompleteStaffList();
  }, [organizationId, completeStaffList.length]);

  // Auto-select logged-in user on first load for all users
  useEffect(() => {
    if (onlyMySchedule) {
      const loggedUser = completeStaffList.find((s) => s.staffId === userId);

      if (loggedUser) {
        setSelectedStaffIds([loggedUser.staffId]);
        setSelectedClientsIds([]);
      }
    }
  }, [onlyMySchedule, staff]);

  const fetchVisibleDataForActiveTab = async ({
    page,
    append,
    pageSize,
    search = '',
  }: GetOptionsProps): Promise<void> => {
    setPagination((prev) => ({ ...prev, isLoading: true }));
    try {
      if (activeTab === 'Staff') {
        await getStaffs({
          page: page,
          pageSize: pageSize,
          append: append,
          search: search,
        });
      } else if (activeTab === 'Client') {
        await getClients({
          page: page,
          pageSize: pageSize,
          append: append,
          search: search,
        });
      }
    } catch (error) {
      console.error('Error loading more data:', error);
    } finally {
      setPagination((prev) => ({ ...prev, isLoading: false }));
    }
  };

  // Load more data when reaching bottom of list
  const loadMoreData = useCallback(async () => {
    if (pagination.isLoading) return;

    const hasMore =
      activeTab === 'Staff'
        ? staff.hasMore
        : activeTab === 'Client'
          ? clients.hasMore
          : false;

    if (!hasMore) return;

    const nextPage =
      activeTab === 'Staff' ? staff.pageNumber + 1 : clients.pageNumber + 1;

    const currentPage =
      activeTab === 'Staff' ? staff.pageNumber : clients.pageNumber;

    if (nextPage <= currentPage) return;

    fetchVisibleDataForActiveTab({
      page: nextPage,
      pageSize: PAGE_SIZE,
      search: debouncedSearch,
      append: true,
    });
  }, [
    activeTab,
    debouncedSearch,
    pagination.isLoading,
    staff.hasMore,
    staff.pageNumber,
    clients.hasMore,
    clients.pageNumber,
    getStaffs,
    getClients,
  ]);

  // Handle scroll events to trigger loading more data
  const handleScroll = useCallback(() => {
    if (!listRef.current || pagination.isLoading) return;

    const { scrollTop, scrollHeight, clientHeight } = listRef.current;
    const isNearBottom = scrollHeight - (scrollTop + clientHeight) < 100;

    if (isNearBottom) {
      loadMoreData();
    }
  }, [loadMoreData, pagination.isLoading]);

  // Update visible data when underlying data or filters change
  useEffect(() => {
    const dataset = getFullData();
    setVisibleData(dataset);

    if (dataset.length < PAGE_SIZE) {
      if (activeTab === 'Staff' && staff.staffs.length === 0) {
        loadMoreData();
      } else if (activeTab === 'Client' && clients.clients.length === 0) {
        loadMoreData();
      }
    }
  }, [activeTab, staff.staffs, clients.clients, getFullData]);

  // Then set up the effect that uses it
  useEffect(() => {
    const listElement = listRef.current;
    if (listElement) {
      listElement.addEventListener('scrollend', handleScroll);
      return () => {
        listElement.removeEventListener('scrollend', handleScroll);
      };
    }
  }, [handleScroll]);

  // Handle selection logic
  const getSelectedByType = (
    type: 'Staff' | 'Client' | 'Teams',
    id: string,
    selectAll: boolean = false,
  ): void => {
    switch (type) {
      case 'Staff':
        if (selectAll) {
          if (selectedStaffIds.length === staff.staffs.length) {
            setSelectedStaffIds([]);
          } else {
            setSelectedStaffIds(staff.staffs.map((s) => '' + s.staffId));
          }
          break;
        }
        if (selectedStaffIds.includes(id)) {
          setSelectedStaffIds((prev) => prev.filter((p) => p !== id));
        } else {
          setSelectedStaffIds((prev) => [...prev, id]);
        }
        break;

      case 'Client':
        if (selectAll) {
          if (clients?.clients.length === selectedClientsIds.length) {
            setSelectedClientsIds([]);
          } else {
            setSelectedClientsIds(clients?.clients.map((c) => '' + c.clientId));
          }
          break;
        }
        if (selectedClientsIds.includes(id)) {
          setSelectedClientsIds((prev) => prev.filter((p) => p !== id));
        } else {
          setSelectedClientsIds((prev) => [...prev, id]);
        }
        break;

      case 'Teams':
        if (selectAll) {
          if (teams.length === selectedTeamsIds.length) {
            setSelectedTeamsIds([]);
          } else {
            setSelectedTeamsIds(teams.map((s) => s.id));
          }
          break;
        }
        if (selectedTeamsIds.includes(id)) {
          setSelectedTeamsIds((prev) => prev.filter((p) => p !== id));
        } else {
          setSelectedTeamsIds((prev) => [...prev, id]);
        }
        break;

      default:
        break;
    }
  };

  const toggleSelect = (id: string): void => {
    getSelectedByType(activeTab, id);
  };

  const selectAll = (): void => {
    getSelectedByType(activeTab, '', true);
  };

  const isLoadingInitialData =
    (activeTab === 'Staff' &&
      staff.staffs.length === 0 &&
      pagination.isLoading) ||
    (activeTab === 'Client' &&
      clients?.clients.length === 0 &&
      pagination.isLoading);

  const getSearchData = (): void => {
    const options = {
      page: 1,
      pageSize: PAGE_SIZE,
      search: debouncedSearch,
      append: false,
    };
    fetchVisibleDataForActiveTab(options);
  };

  useEffect(() => {
    getSearchData();
  }, [debouncedSearch]);

  if (!context) return <div>Loading...</div>;

  if (onlyMySchedule) {
    const loggedUser = staff?.staffs?.find((s) => s.staffId === userId);

    return (
      <div className="p-2 px-4 bg-white shadow-lg w-full h-[calc(100dvh-350px)] flex flex-col">
        <div className="mt-3">
          <div
            className="flex items-center gap-2 p-2 text-[10px] font-semibold border rounded-[4px]"
            style={{
              borderColor: getColorFromId(loggedUser?.staffId)?.border,
              backgroundColor: getColorFromId(loggedUser?.staffId)?.background,
            }}
          >
            <Checkbox checked={true} disabled className="rounded-[4px]" />
            <span>{loggedInUserName} (You)</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-2 px-4 bg-white shadow-lg w-full h-auto flex flex-col">
      {canViewOtherSchedule && (
        <div className="flex">
          {/* Removed 'Teams' tab for now, can be added later */}
          {['Staff', 'Client'].map((tab) => (
            <button
              key={tab}
              className={`flex-1 py-1 cursor-pointer ${
                activeTab === tab
                  ? 'text-cpl-text-dark font-semibold text-xs border-b-2 border-black'
                  : 'text-cpl-secondary-grey-very-dark font-medium text-[10px]'
              }`}
              onClick={() => {
                setActiveTab(tab as 'Staff' | 'Client' | 'Teams');
                setSearchTerm('');
                if (listRef.current) {
                  listRef.current.scrollTop = 0;
                }
              }}
            >
              {tab}
            </button>
          ))}
        </div>
      )}
      {/* Search Box */}
      {canViewOtherSchedule && (
        <div className="relative py-3">
          <div className="flex items-center border border-cpl-secondary-grey-mediem rounded-[4px] bg-white p-2">
            <SearchIcon
              width={16}
              height={16}
              color="var(--color-cpl-Secondary-grey-dark)"
            />
            <input
              type="text"
              placeholder="Search Here"
              className="w-full pl-2 bg-transparent text-xs outline-none"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                isSearching.current = e.target.value.length > 0;
              }}
            />
          </div>
        </div>
      )}

      {isLoadingInitialData ? (
        <div className="flex justify-center items-center h-[140px]">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500" />
        </div>
      ) : (
        <>
          {canViewOtherSchedule && (
            <div className="flex justify-between pb-2 text-[10px] font-semibold text-cpl-text-medium-dark">
              <span>
                {activeTab === 'Staff'
                  ? selectedStaffIds.length
                  : activeTab === 'Client'
                    ? selectedClientsIds.length
                    : selectedTeamsIds.length}{' '}
                Selected
              </span>
              <div
                className={`flex items-center gap-2 ${visibleData.length ? 'cursor-pointer' : 'cursor-not-allowed'}`}
              >
                <span>Select All</span>
                <Checkbox
                  checked={
                    visibleData.length > 0 &&
                    (activeTab === 'Staff'
                      ? selectedStaffIds.length === staff.staffs.length
                      : activeTab === 'Client'
                        ? selectedClientsIds.length === clients?.clients.length
                        : selectedTeamsIds.length === teams.length)
                  }
                  onCheckedChange={selectAll}
                  disabled={!visibleData.length}
                  className="rounded-[4px]"
                />
              </div>
            </div>
          )}

          {/* List Container */}
          <div
            ref={listRef}
            className={`space-y-2 ${canViewOtherSchedule ? 'h-[calc(100dvh-460px)]' : 'h-[calc(100dvh-352px)]'}`}
          >
            {visibleData.length ? (
              <>
                <InfiniteScrollList
                  items={visibleData}
                  fetchMore={loadMoreData}
                  hasMore={
                    activeTab === 'Staff' ? staff.hasMore : clients.hasMore
                  }
                  isLoading={
                    activeTab === 'Staff' ? staff.isLoading : clients.isLoading
                  }
                  searchTerm={debouncedSearch}
                  scrollToTop={activeTab}
                  loader={
                    <div className="flex justify-center py-4">
                      <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-blue-500" />
                    </div>
                  }
                  renderItem={(item) => (
                    <div
                      key={item.id}
                      className={`flex cursor-pointer mr-1 items-center gap-2 p-2 text-[10px] font-semibold border rounded-[4px] ${
                        isSelectedOrNot(activeTab, item)
                          ? ' text-cpl-text-dark'
                          : 'bg-white border-cpl-secondary-grey-mediem text-cpl-text-medium-dark'
                      }`}
                      style={
                        isSelectedOrNot(activeTab, item)
                          ? {
                              borderColor: getColorFromId(item.id)?.border,
                              backgroundColor: getColorFromId(item.id)
                                ?.background,
                              color: '#0d0f13',
                            }
                          : {
                              color: 'var(--pl-secondary-grey-mediem)',
                            }
                      }
                    >
                      <Checkbox
                        checked={isSelectedOrNot(activeTab, item) ?? false}
                        onCheckedChange={() => toggleSelect('' + item.id)}
                        id={item.id}
                        className="rounded-[4px]"
                      />
                      <label
                        htmlFor={item.id}
                        className="flex-1 cursor-pointer truncate"
                        style={{
                          color: isSelectedOrNot(activeTab, item)
                            ? 'var(--color-cpl-text-dark)'
                            : 'var(--color-cpl-text-medium-dark)',
                        }}
                      >
                        {item.name}
                        {activeTab === 'Staff' &&
                        String(item.id) === String(userId)
                          ? ' (You)'
                          : ''}
                      </label>
                    </div>
                  )}
                  itemHeight={40}
                  maxHeight={'100%'}
                />
                {pagination.isLoading && (
                  <div className="flex justify-center py-4">
                    <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-blue-500" />
                  </div>
                )}
                {/* Updated to use context's hasMore instead of local state */}
                {activeTab === 'Staff' &&
                  !staff.hasMore &&
                  visibleData.length > 0 && (
                    <div className="text-center text-xs text-cpl-text-dark py-2">
                      No more staff to load
                    </div>
                  )}
                {activeTab === 'Client' &&
                  !clients.hasMore &&
                  visibleData.length > 0 && (
                    <div className="text-center text-xs text-cpl-text-dark py-2">
                      No more clients to load
                    </div>
                  )}
                {activeTab === 'Teams' && visibleData.length > 0 && (
                  <div className="text-center text-xs text-cpl-text-dark py-2">
                    All teams loaded
                  </div>
                )}
              </>
            ) : (
              <div className="text-center text-sm text-cpl-text-dark py-4">
                {debouncedSearch.length
                  ? 'No matching users found'
                  : 'No users available'}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default UserContainer;
