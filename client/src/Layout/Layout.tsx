import { ReactElement, useMemo, useState } from 'react';
import { DownIcon, LogoutIcon } from '@nds/icon-library';

import { VITE_CLASSIC_VIEW_URL, VITE_LOGOUT_REQUEST } from '@/config';
import { jwtDecode } from 'jwt-decode';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { toggleView } from '@/pages/Calendar/services/settingService';

// const organizations = [
//   {
//     value: 'ac613219-db6d-4c3e-8701-2526161f89b0',
//     label: 'Staging_QA',
//   },
//   {
//     value: '111d965f-b84d-48a8-9e44-661b067bf016',
//     label: 'Welina Staging',
//   },
// ];

// const qaOrganizations = [
//   {
//     value: 'f218882c-cc70-4d3c-a11e-ac0e6f83899e',
//     label: 'Staging_QA',
//   },
//   {
//     value: 'd7852ea7-2536-4093-9ec8-c77acca30259',
//     label: 'Welina Staging',
//   },
// ];

// Sidebar hidden for now. Can be enabled later.
// const sidebarItems = [
//   {
//     icon: HomeIcon,
//     label: 'Dashboard',
//     path: '/dashboard',
//   },
//   {
//     icon: CalendarEditIcon,
//     label: 'Schedule',
//     path: '/',
//   },
// ];
interface DecodedPayload {
  ExernalStaffId: string;
}

export default function Layout({
  children,
}: {
  children: ReactElement;
}): ReactElement {
  // Sidebar hidden for now. Can be enabled later.
  // const [isCollapsed, setIsCollapsed] = useState(true);
  const decoded = useMemo<DecodedPayload | null>(() => {
  const token = sessionStorage.getItem('authToken');
  return token ? jwtDecode<DecodedPayload>(token) : null;
}, []);
  const [viewMode, setViewMode] = useState<'classic' | 'modern'>('modern');
  const classicViewUrl = useMemo(() => {
    return VITE_CLASSIC_VIEW_URL;
  }, []);

  // let orgs = organizations;
  // if (VITE_REACT_APP_ENVIRONMENT === 'qa') {
  //   orgs = qaOrganizations;
  // }

const handleClassicView = async (): Promise<void> => {
  try {
    const response = await toggleView(true);
    if (response?.status === 200 && decoded) {
      setViewMode('classic');

        // Clear session storage
        sessionStorage.removeItem('authToken');
        sessionStorage.removeItem('userId');

        // Redirect to classic view
        window.location.href = `${classicViewUrl}/${decoded.ExernalStaffId}`;
    }
  } catch (error) {
    console.error('Failed to switch to classic view', error);
  }
};

  const handleLogout = (): void => {
    sessionStorage.removeItem('authToken');
    sessionStorage.removeItem('userId');
    window.location.href = VITE_LOGOUT_REQUEST;
  };

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Top Bar */}
      <div className="flex items-center bg-cpl-secondary-blue-light border-b border-cpl-secondary-grey-mediem top-0 z-10 h-[56px]">
        <div className="flex items-center gap-4 p-2 ml-3">
          <div className="flex items-center gap-6">
            {/* Sidebar hidden for now. Can be enabled later. */}
            {/* <button
              type="button"
              aria-label="Toggle Sidebar"
              onClick={() => setIsCollapsed((prev) => !prev)}
              className="cursor-pointer mx-4"
            >
              <MenuIcon
                width={24}
                height={24}
                color="var(--color-cpl-primary-dark-greyish-blue)"
              />
            </button> */}
            <h2 className="flex items-baseline font-reem-kufi font-bold text-lg text-cpl-primary-dark-greyish-blue">
              <span>Schedule</span>
              <span className="ml-1 text-[20px] font-semibold text-cpl-primary-blue leading-none">
                2.0
              </span>
            </h2>
          </div>
        </div>
        <div className="border-r p-2 h-full border-cpl-secondary-grey-mediem" />
        {/* Search Bar and Organization Select */}

        <div className="flex items-center gap-4 ml-auto mr-6">
          {/* View Toggle */}
          <div className="flex items-center">
            <button
              type="button"
              onClick={handleClassicView}
              className={`border border-cpl-secondary-grey-mediem rounded-s-[4px] p-[7.6px] text-[13px] leading-[20px] transition
              ${viewMode === 'classic'
                  ? 'text-white bg-cpl-primary-blue font-semibold'
                  : 'text-cpl-text-medium-dark bg-white font-medium'
                }`}
            >
              Classic view
            </button>

            <button
              type="button"
              onClick={() => setViewMode('modern')}
              className={`border border-cpl-primary-blue rounded-e-[4px] p-[7.6px] text-[13px] leading-[20px] transition
              ${viewMode === 'modern'
                  ? 'text-white bg-cpl-primary-blue font-semibold'
                  : 'text-cpl-text-medium-dark bg-white font-medium'
                }`}
            >
              Modern view
            </button>
          </div>
          {/* Profile */}
          <Popover>
            <PopoverTrigger asChild>
              <div
                className="
                flex items-center gap-2 cursor-pointer select-none
                px-2 py-1 rounded
                text-[12px] font-semibold bg-cpl-status-draft-bg
              "
              >
                <span className="whitespace-nowrap">
                  {decoded?.FirstName} {decoded?.LastName}
                </span>

                <DownIcon
                  width={14}
                  height={14}
                  color="var(--color-cpl-primary-dark-greyish-blue)"
                />
              </div>
            </PopoverTrigger>

            <PopoverContent
              align="end"
              className="p-0 w-auto shadow-md rounded-md"
            >
              {/* User Info */}
              <div className="px-3 py-2 border-b whitespace-nowrap">
                <p className="text-[12px] font-semibold text-cpl-primary-dark-greyish-blue leading-tight">
                  {decoded?.FirstName} {decoded?.LastName}
                </p>
                <p className="text-[11px] text-cpl-secondary-grey-dark">
                  {decoded?.email}
                </p>
              </div>

              {/* Logout */}
              <button
                type="button"
                onClick={handleLogout}
                className="
                flex items-center gap-2 w-full px-3 py-2
                text-[12px] font-medium text-red-600
                hover:bg-red-50 transition
                whitespace-nowrap
              "
              >
                <LogoutIcon width={14} height={14} />
                Logout
              </button>
            </PopoverContent>
          </Popover>
        </div>
      </div>

      <div className="flex overflow-hidden flex-1 min-h-screen">
        {/* Sidebar hidden for now. Can be enabled later. */}
        {/* {!isScreenView && (
          <div
            className={`${isCollapsed ? 'w-18' : 'w-44'} transition-all duration-300 flex flex-col gap-4 border-r border-cpl-secondary-grey-mediem bg-cpl-secondary-blue-light p-2`}
          >
            {sidebarItems.map(({ icon: Icon, label, path }) => (
              <button
                key={label}
                className={`relative flex items-center gap-1 px-4 py-2 w-full justify-start hover:bg-white ${pathname === path ? 'bg-white' : ''} rounded-[4px] cursor-pointer`}
              >
                {pathname === path ? (
                  <div className="absolute top-1/2 left-0 -translate-1/2 py-2 h-[28px] w-1 rounded-sm bg-cpl-primary-dark-greyish-blue" />
                ) : null}
                <Icon
                  width={24}
                  height={24}
                  color="var(--color-cpl-primary-dark-greyish-blue)"
                />
                {isCollapsed ? null : (
                  <span
                    className={`
                    whitespace-nowrap transition-all duration-200 inline-block
                    ${
                      isCollapsed
                        ? 'opacity-0 translate-x-[-12px] pointer-events-none w-0'
                        : 'opacity-100 translate-x-0 w-auto'
                    }
                  `}
                    style={{
                      transitionProperty: 'opacity, transform, width',
                    }}
                  >
                    {label}
                  </span>
                )}
              </button>
            ))}
          </div>
        )} */}
        <div className="flex-1 bg-cpl-secondary-blue-light">{children}</div>
      </div>
    </div>
  );
}
