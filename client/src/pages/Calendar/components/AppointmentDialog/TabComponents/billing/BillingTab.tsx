 
import { ReactElement, useMemo, useEffect, useState, useContext } from 'react';
import { useFormContext } from 'react-hook-form';
import { BillingClientCard } from './BillingClientCard';
import { Loader2 } from 'lucide-react';
import { LayoutContext } from '@/pages/Calendar/contextProvider/LayoutProvider';
import {
  runAuthorizationValidation,
  AuthorizationServiceMap,
} from '@/pages/Calendar/components/AppointmentDialog/utils/authorizationUtils';
import { getAppointmentBilling } from '@/pages/Calendar/services/billingService';

interface BillingTabProps {
  mode: 'create' | 'edit';
  appointmentId?: string;
}

interface SelectedAuthorization {
  clientId: string;
  clientAuthorizationId: string;
  [key: string]: unknown;
}

export default function BillingTab({
  mode,
  appointmentId,
}: BillingTabProps): ReactElement {
  const { watch, setValue } = useFormContext();

  const { selectedOrganization } = useContext(LayoutContext);

  const [isLoading, setIsLoading] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [clientAuthorizationService, setClientAuthorizationService] =
    useState<AuthorizationServiceMap>(new Map());

  const selectedAuthorizations =
    watch('appointmentInfo.clientAuthorizationIds') || [];
  const selectedClients = watch('appointmentInfo.client') || [];
  const selectedService = watch('appointmentInfo.service');
  const appointmentDate = watch('appointmentInfo.startDate');

  useEffect(() => {
    const loadBillingForEdit = async (): Promise<void> => {
      if (
        mode !== 'edit' ||
        !appointmentId ||
        !selectedOrganization ||
        isInitialized
      ) {
        return;
      }

      try {
        setIsLoading(true);

        const { clientBilling } = await getAppointmentBilling(
          appointmentId,
          selectedOrganization,
        );

        clientBilling.forEach((billing, index) => {
          const prefix = `billing.clients.${index}`;

          setValue(`${prefix}.clientId`, billing.clientId);
          setValue(`${prefix}.payerId`, billing.payerId);

          setValue(`${prefix}.billingCode`, billing.billingCode);
          setValue(`${prefix}.billingMinutes`, Number(billing.billingMinutes));
          setValue(`${prefix}.units`, Number(billing.units));

          setValue(`${prefix}.distance`, billing.distance);
          setValue(`${prefix}.rate`, billing.rate);
          setValue(`${prefix}.charge`, billing.charge);

          // Insurance fields
          setValue(`${prefix}.placeOfService`, billing.placeOfService);
          setValue(`${prefix}.serviceFacility`, billing.serviceFacility);
          setValue(`${prefix}.renderingProvider`, billing.renderingProvider);

          setValue(`${prefix}.modifier1`, billing.modifier1);
          setValue(`${prefix}.modifier2`, billing.modifier2);
          setValue(`${prefix}.modifier3`, billing.modifier3);
          setValue(`${prefix}.modifier4`, billing.modifier4);
        });

        setIsInitialized(true);
      } catch (error) {
        console.error('Failed to prefill billing data', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadBillingForEdit();
  }, [mode, appointmentId, selectedOrganization, isInitialized]);

  // 🔹 Build a grouped map of selected clientAuthorizationIds
  const authsByClient = useMemo(() => {
    const grouped: Record<string, SelectedAuthorization[]> = {};

    (selectedAuthorizations as SelectedAuthorization[]).forEach((auth) => {
      if (!grouped[auth.clientId]) {
        grouped[auth.clientId] = [];
      }
      grouped[auth.clientId].push(auth);
    });

    return grouped;
  }, [selectedAuthorizations]);

  // 🔹 Fetch / recompute authorization services specifically for Billing
  useEffect(() => {
    const loadAuthForBilling = async (): Promise<void> => {
      try {
        // no clients or no org → clear map
        if (!selectedOrganization || !selectedClients.length) {
          setClientAuthorizationService(new Map());
          return;
        }

        const { clientAuthorizationServices } =
          await runAuthorizationValidation({
            appointmentDate: appointmentDate || new Date(),
            selectedOrganization,
            selectedService: selectedService || null,
            selectedClients,
            allAuthorizationServices: new Map(),
            clientAuthorizationServices: new Map(),
          });

        setClientAuthorizationService(clientAuthorizationServices);
      } catch (error) {
        console.error(
          'Failed to load authorization services for billing:',
          error,
        );
        setClientAuthorizationService(new Map());
      }
    };

    loadAuthForBilling();
  }, [
    selectedOrganization,
    selectedService,
    appointmentDate,
    // stringify clients array so effect runs only when they actually change
    JSON.stringify(selectedClients),
  ]);

  // 🔹 Build client list with REAL authorization details
  const clientsWithAuth = useMemo(() => {
    return selectedClients
      .map((client: { id: string; clientName?: string; alias?: string }) => {
        const clientAuths = authsByClient[client.id] || [];
        const firstAuth = clientAuths[0];

        if (!firstAuth) return null;

        // 🔑 Get all auths for this client from the Map
        const clientAuthList = clientAuthorizationService.get(client.id) || [];

        // match by clientAuthorizationId (correct key)
        const authDetails = clientAuthList.find(
          (auth) =>
            auth.clientAuthorizationId === firstAuth.clientAuthorizationId,
        );

        if (!authDetails) {
          return {
            clientId: client.id,
            clientName: client.clientName || client.alias,
            authorization: null,
          };
        }

        // ensure payerServiceRateInfo exists; if not, add dummy one
        const enhancedAuthDetails = {
          ...authDetails,
          payerServiceRateInfo:
            authDetails.payerServiceRateInfo &&
            authDetails.payerServiceRateInfo.length
              ? authDetails.payerServiceRateInfo
              : [
                  {
                    payerId: authDetails.payerId,
                    serviceId: authDetails.services?.[0]?.serviceId ?? '',
                    payerBillingCode: '99213',
                    payerUnitSize: 'Hour',
                    payerRate: 150.5,
                  },
                ],
        };

        return {
          clientId: client.id,
          clientName: client.clientName || client.alias,
          authorization: enhancedAuthDetails,
        };
      })
      .filter(Boolean);
  }, [selectedClients, authsByClient, clientAuthorizationService]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-cpl-primary-blue" />
        <p className="text-cpl-text-medium-dark text-sm mt-2">
          Loading billing information...
        </p>
      </div>
    );
  }

  if (!clientsWithAuth.length) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center p-6">
        <p className="text-cpl-text-medium-dark text-sm">
          Please select Client, Service, and Authorization in the Appointment
          Info tab to enable billing.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 p-3 py-4 w-full max-w-[781px]">
      {clientsWithAuth.map((clientAuth, index?: number) => (
        <BillingClientCard
          key={clientAuth.clientId}
          clientAuth={clientAuth}
          index={index}
          mode={mode}
        />
      ))}
    </div>
  );
}
