/* eslint-disable max-lines-per-function */
import { useEffect, useRef, useState, useMemo, useContext } from 'react';
import { useFormContext } from 'react-hook-form';
import {
  IClientAuthorizationServices,
  Service,
} from '@/pages/Calendar/components/AppointmentDialog/types';
import { LayoutContext } from '@/pages/Calendar/contextProvider/LayoutProvider';
import { CalendarAppointment } from '@/pages/Calendar/eventTypes';
import { ClientResponse } from '@/pages/Calendar/components/User/types';
import { CRMContext } from '@/pages/Calendar/contextProvider/CrmProvider';
import { ClientOption } from '@/pages/Calendar/appointmentTypes';
import { runAuthorizationValidation } from '@/pages/Calendar/components/AppointmentDialog/utils/authorizationUtils';

interface UseClientServiceHandlerProps {
  mode: 'create' | 'edit';
  appointment: CalendarAppointment | null;
}

export type AuthorizationServiceMap = Map<
  string,
  IClientAuthorizationServices[]
>;

interface UseClientServiceHandlerReturn {
  clientsByService: ClientResponse | null;
  handleClientChange: (
    selectedClientIds: string[],
    clientOptions: ClientOption[],
  ) => Promise<void>;
  handleServiceChange: (serviceValue: string | string[]) => Promise<void>;
  handleDateChange: (date: Date) => Promise<void>;
  serviceOptions: { value: string; label: string }[];
  clientAuthorizationService: AuthorizationServiceMap;
  allAuthorizationServices: AuthorizationServiceMap;
}

export const useClientServiceHandler = ({
  mode,
  appointment,
}: UseClientServiceHandlerProps): UseClientServiceHandlerReturn => {
  const { selectedOrganization } = useContext(LayoutContext);
  const { services } = useContext(CRMContext);
  const { setValue, getValues } = useFormContext();

  const [clientsByService, setClientsByService] =
    useState<ClientResponse | null>(null);

  const [allAuthorizationServices, setAllAuthorizationServices] =
    useState<AuthorizationServiceMap>(new Map());
  const [uniqueServicesByClient, setUniqueServicesByClient] = useState<
    Service[]
  >([]);
  const [clientAuthorizationServices, setClientAuthorizationServices] =
    useState<AuthorizationServiceMap>(new Map());
  const serviceValue = getValues('appointmentInfo.service');
  const clients = getValues('appointmentInfo.client');
  const selectedAuthorizations = getValues(
    'appointmentInfo.clientAuthorizationIds',
  );

  const initializedRef = useRef(false);

  // ✅ 1️⃣ Initialize in edit mode
  useEffect(() => {
    const initialize = async (): Promise<void> => {
      const date: Date = getValues('appointmentInfo.startDate') || new Date();
      if (initializedRef.current || mode !== 'edit' || !appointment) return;
      const clients =
        (appointment?.clients?.length &&
          appointment?.clients?.map((c) => ({
            id: c.clientId,
            clientName: c.clientName,
          }))) ||
        [];
      const serviceValue = appointment?.serviceId;

      // ✅ Step 1: Set initial form values (only client & service)

      runAuthorizationValidation({
        appointmentDate: date,
        selectedOrganization,
        selectedService: serviceValue,
        selectedClients: clients,
        allAuthorizationServices: new Map(),
        clientAuthorizationServices: new Map(),
      }).then(
        ({
          allAuthorizationServices: allAuthorizationServicesResponse,
          clientAuthorizationServices: clientAuthorizationServicesResponse,
          commonServices,
          clientResults,
        }) => {
          setAllAuthorizationServices(allAuthorizationServicesResponse);
          setClientAuthorizationServices(clientAuthorizationServicesResponse);
          setUniqueServicesByClient(commonServices);
          setClientsByService(clientResults);
        },
      );

      // setValue('appointmentInfo.client', clients, {
      //   shouldDirty: false,
      //   shouldValidate: false,
      // });

      // if (serviceValue) {
      //   setValue('appointmentInfo.service', serviceValue, {
      //     shouldDirty: false,
      //     shouldValidate: false,
      //   });
      // }
      if (appointment.clientAuthorizationIds?.length) {
        setValue(
          'appointmentInfo.clientAuthorizationIds',
          appointment.clientAuthorizationIds,
          {
            shouldDirty: false,
            shouldValidate: false,
          },
        );
      }

      initializedRef.current = true;
    };

    initialize();
  }, [mode, selectedOrganization, appointment, getValues, setValue]);

  // ✅ 2️⃣ Handle Client Change
  const handleClientChange = async (
    selectedClientIds: string[],
    clientOptions: ClientOption[],
  ): Promise<void> => {
    let localServiceValue = serviceValue;
    const selectedClients = clientOptions
      .filter((opt) => selectedClientIds.includes(opt.value))
      .map((value) => ({
        id: value.value,
        clientName: value.label,
        aliasName: value.alias || value.label,
      }));

    const date: Date = getValues('appointmentInfo.startDate') || new Date();
    if (selectedClients.length === 0) {
      setValue('appointmentInfo.service', null);
      localServiceValue = null;
    }

    const validationResult = await runAuthorizationValidation({
      appointmentDate: date,
      selectedOrganization,
      selectedService: localServiceValue,
      selectedClients,
      allAuthorizationServices,
      clientAuthorizationServices,
    });

    // Update all states together to ensure synchronization
    setAllAuthorizationServices(validationResult.allAuthorizationServices);
    setClientAuthorizationServices(
      validationResult.clientAuthorizationServices,
    );
    setUniqueServicesByClient(validationResult.commonServices);
    setClientsByService(validationResult.clientResults);
    setValue('appointmentInfo.client', selectedClients, { shouldDirty: true });
    if (selectedClients.length === 0) {
      setValue('appointmentInfo.service', null);
    }
    if (selectedAuthorizations) {
      const updatedAuthorizations = selectedAuthorizations.filter(
        (auth: { clientId: string }) =>
          selectedClients.some((client) => client.id === auth.clientId),
      );
      setValue(
        'appointmentInfo.clientAuthorizationIds',
        [...updatedAuthorizations],
        { shouldDirty: true, shouldValidate: true },
      );
    }
  };

  // ✅ 3️⃣ Handle Service Change
  const handleServiceChange = async (serviceValue: string): Promise<void> => {
    const date: Date = getValues('appointmentInfo.startDate') || new Date();
    const {
      clientResults,
      clientAuthorizationServices: clientAuthorizationServicesResponse,
      allAuthorizationServices: allAuthorizationServicesResponse,
    } = await runAuthorizationValidation({
      appointmentDate: date,
      selectedOrganization,
      selectedService: serviceValue,
      selectedClients: clients,
      allAuthorizationServices,
      clientAuthorizationServices,
    });

    setClientsByService(clientResults);
    setAllAuthorizationServices(allAuthorizationServicesResponse);
    setClientAuthorizationServices(clientAuthorizationServicesResponse);
    setValue('appointmentInfo.service', serviceValue, { shouldDirty: true });
    setValue('appointmentInfo.clientAuthorizationIds', [], {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  // ✅ 3️⃣ Handle Service Change
  const handleDateChange = async (date: Date): Promise<void> => {
    const selectedService = getValues('appointmentInfo.service');
    const selectedClients = getValues('appointmentInfo.client') || [];

    if (!selectedOrganization || !selectedClients.length) {
      // No org or clients selected — just update the date and skip API
      setValue('appointmentInfo.startDate', date, { shouldDirty: true });
      return;
    }

    // 🔁 Run validation with the updated date
    const {
      clientResults,
      commonServices,
      clientAuthorizationServices: clientAuthorizationServicesResponse,
      allAuthorizationServices: allAuthorizationServicesResponse,
    } = await runAuthorizationValidation({
      appointmentDate: date,
      selectedOrganization,
      selectedService,
      selectedClients,
      allAuthorizationServices: new Map(),
      clientAuthorizationServices,
    });

    // ✅ Update all states & form fields together
    setClientsByService(clientResults);
    setAllAuthorizationServices(allAuthorizationServicesResponse);
    setClientAuthorizationServices(clientAuthorizationServicesResponse);
    setUniqueServicesByClient(commonServices);

    setValue('appointmentInfo.startDate', date, { shouldDirty: true });
    if (!commonServices.length) {
      setValue('appointmentInfo.service', null, { shouldDirty: true });
    }
    setValue('appointmentInfo.clientAuthorizationIds', [], {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  // ✅ 4️⃣ Memoized Service Options
  const serviceOptions = useMemo(() => {
    if (uniqueServicesByClient?.length > 0 || clients?.length) {
      return (
        uniqueServicesByClient?.map((service) => ({
          value: service.serviceId,
          label: service.serviceName,
        })) ?? []
      );
    }

    // fallback to global CRMContext services
    if (services?.length > 0) {
      return services.map((service) => ({
        value: service.serviceId,
        label: service.serviceName,
      }));
    }

    return [];
  }, [uniqueServicesByClient, services, clients]);

  return {
    clientsByService,
    handleClientChange,
    handleServiceChange,
    serviceOptions,
    clientAuthorizationService: clientAuthorizationServices,
    allAuthorizationServices,
    handleDateChange,
  };
};
