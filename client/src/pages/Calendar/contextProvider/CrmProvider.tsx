import type { FC } from 'react';
import { createContext, useContext, useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  fetchServices,
  fetchStatusType,
  getDefaultEarningCode,
  getEarningCodeByStaffId,
} from '../services/staffService';
import { fetchStaffData, fetchClientData } from '../hooks/useCrmData';
import {
  ClientResponse,
  CRMContextType,
  CRMProviderProps,
  GetOptionsProps,
  IDefaultEarningCodes,
  IEarningCode,
  IServicesType,
  IStatusType,
  StaffResponse,
  User,
} from '../components/User/types';
import {
  getOrganizationSystemSettings,
  OrganizationSystemSetting,
} from '../services/settingService';
import { useOrganization } from '@/hooks/useOrganization';
import { getCustomFieldConfigs } from '../services/customFieldService';
import { FieldsType } from '../components/AppointmentDialog/TabComponents/documents/documentForms/types';
import { CustomFieldConfig } from '../components/AppointmentDialog/TabComponents/customField/cutomFieldType';
import { LayoutContext } from './LayoutProvider';

const teamsConst = [
  { id: '15', name: 'Team Alpha', selected: false },
  { id: '16', name: 'Team Beta', selected: false },
  { id: '17', name: 'Team Gamma', selected: false },
];

export const PAGE_SIZE = 10;

export const CRMContext = createContext<CRMContextType | undefined>(undefined);

// Interface for parsed organization configuration
interface OrganizationConfiguration {
  staffSignatureRequirement: string | null;
  isVerificationTimeSyncEnabled: boolean;
  settings: OrganizationSystemSetting[];
}

export const CRMProvider: FC<CRMProviderProps> = ({ children }) => {
  const { organizationId } = useOrganization();
  const { selectedOrganization } = useContext(LayoutContext);

  const [staff, setStaff] = useState<StaffResponse>({
    staffs: [],
    pageNumber: 0,
    pageSize: 0,
    totalCount: 0,
    hasMore: true,
    isLoading: false,
  });

  const [clients, setClients] = useState<ClientResponse>({
    clients: [],
    pageNumber: 0,
    pageSize: 0,
    totalCount: 0,
    hasMore: true,
  });
  const [services, setServices] = useState<IServicesType[]>([]);
  const [statusType, setStatusType] = useState<IStatusType[]>([]);
  const [teams, setTeams] = useState(teamsConst);
  const [selectedStaffIds, setSelectedStaffIds] = useState<string[]>([]);
  const [selectedClientsIds, setSelectedClientsIds] = useState<string[]>([]);
  const [selectedTeamsIds, setSelectedTeamsIds] = useState<string[]>([]);
  const [staffSearch, setStaffSearch] = useState<string>('');
  const [clientSearch, setClientSearch] = useState<string>('');
  const [defaultEarningCodes, setDefaultEarningCodes] =
    useState<IDefaultEarningCodes | null>(null);
  const token = sessionStorage.getItem('authToken');

  const isAuthorized = !!token;

  // Single state for organization configuration (parsed from system settings API)
  const [organizationConfiguration, setOrganizationConfiguration] =
    useState<OrganizationConfiguration | null>(null);

  const queryClient = useQueryClient();

  const [customFieldConfigs, setCustomFieldConfigs] = useState<
    CustomFieldConfig[] | null
  >(null);

  const isSelectedOrNot = (
    activeTab: 'Staff' | 'Client' | 'Teams',
    user: User,
  ): boolean => {
    switch (activeTab) {
      case 'Staff':
        return selectedStaffIds.includes('' + user.id);

      case 'Client':
        return selectedClientsIds.includes('' + user.id);

      case 'Teams':
        return selectedTeamsIds.includes('' + user.id);

      default:
        return false;
    }
  };
  /**
   * getTeams - Returns teams filtered by search query (case-insensitive)
   * @param {string} query - The search query
   * @returns {Array} - Filtered teams
   */
  const getTeams = (query = ''): void => {
    const lowerQuery = query.trim().toLowerCase();
    if (!lowerQuery) return;
    setTeams([
      ...teams.filter((team) => team.name.toLowerCase().includes(lowerQuery)),
    ]);
  };

  const getStaffs = async (options: GetOptionsProps): Promise<void> => {
    await fetchStaffData(queryClient, organizationId, options, setStaff);
  };

  const getClients = async (options: GetOptionsProps = {}): Promise<void> => {
    await fetchClientData(queryClient, organizationId, options, setClients);
  };

  useEffect(() => {
    if (!isAuthorized) return;

    getStaffs({});
    getClients({});

    // Single API call for all organization system settings
    getOrganizationSystemSettings(organizationId)
      .then((settings) => {
        // Parse staff signature requirement setting
        const signatureSetting = settings.find(
          (s) =>
            s.settingName ===
              'Staff Signature is Required to Complete Appointments' &&
            !s.isDeleted,
        );

        // Parse verification time sync setting
        const syncSetting = settings.find(
          (s) =>
            s.settingName === 'Sync Verification Time to Appointment Time' &&
            !s.isDeleted,
        );

        // Set organization configuration with parsed values
        setOrganizationConfiguration({
          staffSignatureRequirement:
            signatureSetting?.settingValue || 'All Appointments',
          isVerificationTimeSyncEnabled:
            syncSetting?.settingValue?.toLowerCase() === 'on',
          settings: settings,
        });
      })
      .catch((error) => {
        console.error('Failed to load organization system settings:', error);
        setOrganizationConfiguration({
          staffSignatureRequirement: 'All Appointments',
          isVerificationTimeSyncEnabled: false,
          settings: [],
        });
      });

    fetchCustomFieldConfigs('Schedule Appointment');
  }, [queryClient, organizationId]);

  useEffect(() => {
    if (!isAuthorized) return;

    const fetchServicesAndStatus = async (): Promise<void> => {
      try {
        const [servicesData, statusTypeData] = await Promise.all([
          fetchServices(organizationId),
          fetchStatusType(organizationId),
        ]);
        setServices(servicesData);
        setStatusType(statusTypeData);
      } catch (error) {
        console.error('Error fetching services or status types:', error);
      }
    };

    fetchServicesAndStatus();
  }, [organizationId]);

  const getEarningCodeByStaffIdLocal = async (
    staffId: string,
  ): Promise<IEarningCode[]> => {
    return getEarningCodeByStaffId(organizationId, staffId);
  };

  const fetchCustomFieldConfigs = async (
    module: string,
  ): Promise<CustomFieldConfig[]> => {
    const queryKey = ['customFieldConfigs', organizationId, module];

    const data = await queryClient.fetchQuery({
      queryKey,
      queryFn: async () => {
        const res = await getCustomFieldConfigs(organizationId, module);
        if (!res.success) {
          throw new Error(res.message || 'Failed to load custom fields');
        }
        return res.data;
      },
      staleTime: 5 * 60 * 1000,
    });
    const updatedData: CustomFieldConfig[] = data.map((f) => ({
      id: f.customFieldId,
      name: f.fieldName,
      type: f.fieldType as FieldsType,
      settings: {
        required: f.settings.required,
        customListId: f.settings.customListId,
        textFormat: f.settings.textFormat,
        alwaysSync: f.settings.alwaysSync,
        defaultValue: f.settings.defaultValue,
        showClear: f.fieldType === 'singleSelectDropdown',
      },
      values: [],
    }));
    setCustomFieldConfigs(updatedData);
    return updatedData;
  };

  useEffect(() => {
    const loadDefaultEarningCodes = async (): Promise<void> => {
      try {
        const response = await getDefaultEarningCode(selectedOrganization);

        if (response?.length > 0) {
          setDefaultEarningCodes(response[0]);
        }
      } catch (error) {
        console.log('error', error);
      }
    };

    if (selectedOrganization) {
      loadDefaultEarningCodes();
    }
  }, [selectedOrganization]);

  return (
    <CRMContext.Provider
      value={{
        staff,
        clients,
        services,
        customFieldConfigs,
        statusType,
        teams,
        selectedStaffIds,
        setSelectedStaffIds,
        selectedClientsIds,
        setSelectedClientsIds,
        selectedTeamsIds,
        setSelectedTeamsIds,
        isSelectedOrNot,
        getStaffs,
        getClients,
        clientSearch,
        staffSearch,
        setClientSearch,
        setStaffSearch,
        getTeams,
        organizationConfiguration,
        getEarningCodeByStaffIdLocal,
        fetchCustomFieldConfigs,
        defaultEarningCodes,
      }}
    >
      {children}
    </CRMContext.Provider>
  );
};
