import { QueryClient } from '@tanstack/react-query';
import { fetchStaff, fetchClients } from '../services/staffService';
import { alphabeticalSort } from '../utils/calendar.utils';
import {
  ClientResponse,
  GetOptionsProps,
  StaffResponse,
} from '../components/User/types';
import { PAGE_SIZE } from '../contextProvider/CrmProvider';

export const fetchStaffData = async (
  queryClient: QueryClient,
  organizationId: string,
  {
    page = 1,
    pageSize = PAGE_SIZE,
    search = '',
    append = false,
  }: GetOptionsProps,
  setStaff: (value: React.SetStateAction<StaffResponse>) => void,
): Promise<void> => {
  if (!append && page === 1) {
    const existingStaff: StaffResponse = queryClient.getQueryData([
      'staff',
      organizationId,
      search,
    ]);
    if (existingStaff) {
      setStaff({ ...existingStaff });
      return;
    }
  }

  setStaff((prevStaff) => ({ ...prevStaff, isLoading: true }));

  try {
    const staffData = await fetchStaff(organizationId, page, pageSize, search);
    setStaff((prevStaff) => {
      const combinedStaffs = append
        ? [...(prevStaff?.staffs || []), ...staffData.staffs]
        : staffData.staffs;
      const sortedStaffs = alphabeticalSort(combinedStaffs, 'staffName');
      const hasMore = staffData.staffs.length === pageSize;

      const result = {
        ...staffData,
        staffs: sortedStaffs,
        hasMore,
        isLoading: false,
      };

      if (!append && page === 1) {
        queryClient.setQueryData(['staff', organizationId, search], result);
      }

      return result;
    });
  } catch (err) {
    console.error('Error fetching staff:', err);
  } finally {
    setStaff((prev) => ({ ...prev, isLoading: false }));
  }
};

export const fetchClientData = async (
  queryClient: QueryClient,
  organizationId: string,
  {
    page = 1,
    pageSize = PAGE_SIZE,
    search = '',
    appointmentDate = null,
    append = false,
  }: GetOptionsProps,
  setClients: (value: React.SetStateAction<ClientResponse>) => void,
): Promise<void> => {
  if (!append && page === 1 && !appointmentDate) {
    const existingClients: ClientResponse = queryClient.getQueryData([
      'clients',
      organizationId,
      search,
    ]);
    if (existingClients) {
      setClients({ ...existingClients });
      return;
    }
  }

  setClients((prevClients) => ({ ...prevClients, isLoading: true }));

  try {
    const clientData = await fetchClients(
      organizationId,
      page,
      pageSize,
      search,
      appointmentDate,
    );
    setClients((prevClients) => {
      const combinedClients = append
        ? [...(prevClients?.clients || []), ...clientData.clients]
        : clientData.clients;
      const sortedClients = alphabeticalSort(combinedClients, 'clientName');
      const hasMore = clientData.clients.length === pageSize;

      const result = {
        ...clientData,
        clients: sortedClients,
        hasMore,
        isLoading: false,
      };

      if (!append && page === 1) {
        queryClient.setQueryData(['clients', organizationId, search], result);
      }
      return result;
    });
  } catch (err) {
    console.error('Error fetching clients:', err);
  } finally {
    setClients((prevClients) => ({ ...prevClients, isLoading: false }));
  }
};
