import {
  fetchClientAuthorizationServices,
  fetchClientsByService,
} from '@/pages/Calendar/services/staffService';
import { IClientAuthorizationServices, Service } from '../types';
import { filterAuthorizations } from '../utils';
import { ClientResponse } from '../../User/types';

export type AuthorizationServiceMap = Map<
  string,
  IClientAuthorizationServices[]
>;

interface ValidationResult {
  allAuthorizationServices: AuthorizationServiceMap;
  clientAuthorizationServices: AuthorizationServiceMap;
  commonServices: Service[];
  clientResults?: ClientResponse;
}

interface ValidationParams {
  appointmentDate: Date;
  selectedOrganization: string;
  selectedService: string | null;
  selectedClients: Array<{ id: string; clientName: string }>;
  allAuthorizationServices: AuthorizationServiceMap;
  clientAuthorizationServices: AuthorizationServiceMap;
}

/**
 * Finds the common services available across all clients
 */
export const findCommonServices = (
  servicesArrays: IClientAuthorizationServices[][],
): Service[] => {
  if (!servicesArrays.length) return [];

  // First, convert each client's services to unique services
  const uniqueServicesPerClient = servicesArrays.map((clientServices) => {
    const serviceMap = new Map<string, Service>();
    clientServices.forEach((auth) => {
      auth.services?.forEach((service) => {
        serviceMap.set(service.serviceId, service);
      });
    });
    return Array.from(serviceMap.values());
  });

  // Find services that exist for all clients
  return uniqueServicesPerClient.reduce((common, clientServices, index) => {
    if (index === 0) return clientServices;

    return common.filter((commonService) =>
      clientServices.some(
        (clientService) => clientService.serviceId === commonService.serviceId,
      ),
    );
  }, [] as Service[]);
};

/**
 * Runs authorization validation when clients change
 * Returns new state objects instead of modifying existing state
 */
export const runAuthorizationValidation = async ({
  appointmentDate,
  selectedOrganization,
  selectedService,
  selectedClients,
  allAuthorizationServices,
  clientAuthorizationServices,
}: ValidationParams): Promise<ValidationResult> => {
  // If no clients selected, return empty maps
  if (!selectedClients.length && !selectedService) {
    return {
      allAuthorizationServices: new Map(),
      clientAuthorizationServices: new Map(),
      commonServices: null,
      clientResults: null,
    };
  }

  // Handle all selected clients
  const newAllAuthServices = new Map(allAuthorizationServices);
  const newClientAuthServices = new Map(clientAuthorizationServices);
  let validServicesArrays: IClientAuthorizationServices[][] = [];
  let clientResults: ClientResponse | undefined;

  // Process each selected client
  for (const client of selectedClients) {
    let clientAuthServices: IClientAuthorizationServices[];
    const existingServices = allAuthorizationServices.get(client.id);

    if (existingServices) {
      clientAuthServices = existingServices;
    } else {
      // Fetch new services if not in map
      const services = await fetchClientAuthorizationServices(
        selectedOrganization,
        client.id,
        new Date(appointmentDate),
      );
      clientAuthServices = services || [];
      // Update all services map
      newAllAuthServices.set(client.id, clientAuthServices);
    }

    // Filter services based on selected service and date
    const filteredServices = selectedService
      ? filterAuthorizations(clientAuthServices, {
          serviceIds: [selectedService],
          date: appointmentDate,
        })
      : filterAuthorizations(clientAuthServices, {
          date: appointmentDate,
        });

    // Update client authorization services map
    newClientAuthServices.set(client.id, filteredServices);

    // Add to valid services if any exist
    if (clientAuthServices.length > 0) {
      validServicesArrays.push(clientAuthServices);
    } else {
      validServicesArrays = [[]];
    }
  }

  // Find common services across all clients with valid services
  const commonServices = findCommonServices(validServicesArrays);

  if (selectedService) {
    clientResults = await fetchClientsByService(
      selectedOrganization,
      selectedService,
      appointmentDate.toISOString(),
    );
  }

  return {
    allAuthorizationServices: newAllAuthServices,
    clientAuthorizationServices: newClientAuthServices,
    commonServices,
    clientResults,
  };
};
