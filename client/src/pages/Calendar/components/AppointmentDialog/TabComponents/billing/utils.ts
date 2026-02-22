import { CalendarAppointment } from '@/pages/Calendar/eventTypes';

/**
 * Safely calculate minutes difference between two time formats.
 * Supports:
 * - "HH:MM"
 * - "HH:MM AM/PM"
 * - { hour, minute }
 * - Date object
 */
export const getMinutesDifference = (
  startTime: Date,
  endTime: Date,
): number => {
  if (!startTime || !endTime) return 0;

  let sHour, sMin, eHour, eMin;

  // CASE 1 → "02:22 PM", "10:30 AM", etc.
  if (typeof startTime === 'string') {
    const match = startTime.match(/(\d+):(\d+)\s*(AM|PM)?/i);
    if (match) {
      sHour = parseInt(match[1]);
      sMin = parseInt(match[2]);
      const ampm = match[3]?.toUpperCase();

      if (ampm === 'PM' && sHour < 12) sHour += 12;
      if (ampm === 'AM' && sHour === 12) sHour = 0;
    }
  }

  if (typeof endTime === 'string') {
    const match = endTime.match(/(\d+):(\d+)\s*(AM|PM)?/i);
    if (match) {
      eHour = parseInt(match[1]);
      eMin = parseInt(match[2]);
      const ampm = match[3]?.toUpperCase();

      if (ampm === 'PM' && eHour < 12) eHour += 12;
      if (ampm === 'AM' && eHour === 12) eHour = 0;
    }
  }

  // CASE 2 → { hour, minute }
  if (typeof startTime === 'object' && 'hour' in startTime) {
    sHour = startTime.hour;
    sMin = startTime.minute || 0;
  }

  if (typeof endTime === 'object' && 'hour' in endTime) {
    eHour = endTime.hour;
    eMin = endTime.minute || 0;
  }

  // CASE 3 → Date object
  if (startTime instanceof Date) {
    sHour = startTime.getHours();
    sMin = startTime.getMinutes();
  }

  if (endTime instanceof Date) {
    eHour = endTime.getHours();
    eMin = endTime.getMinutes();
  }

  // Missing data
  if (sHour == null || eHour == null) return 0;

  const start = sHour * 60 + sMin;
  const end = eHour * 60 + eMin;

  return Math.max(end - start, 0);
};

/**
 * Convert unit size string to minutes
 * @param unitSize - e.g., "Hour", "30 Minutes", "15 Minutes"
 * @returns Minutes as number
 */
export const convertUnitSizeToMinutes = (unitSize: string): number => {
  const normalized = unitSize.toLowerCase().trim();

  if (normalized === 'hour' || normalized === '1 hour') {
    return 60;
  }

  // Extract number from strings like "30 minutes", "15 minutes"
  const match = normalized.match(/(\d+)\s*min/);
  if (match) {
    return parseInt(match[1], 10);
  }

  // Default to 60 if can't parse
  return 60;
};

/**
 * Calculate units based on billing minutes and unit size
 * @param billingMinutes - Total billing minutes
 * @param unitSizeInMinutes - Size of each unit in minutes
 * @returns Number of units
 */
export const calculateUnits = (
  billingMinutes: number,
  unitSizeInMinutes: number,
): number => {
  if (!billingMinutes || !unitSizeInMinutes || unitSizeInMinutes === 0)
    return 0;
  return Math.ceil(billingMinutes / unitSizeInMinutes);
};

/**
 * Calculate total charge
 * @param units - Number of units
 * @param rate - Rate per unit
 * @returns Total charge
 */
export const calculateCharge = (units: number, rate: number): number => {
  if (!units || !rate) return 0;
  return units * rate;
};

export const buildBillingPayload = (
  billing: unknown | undefined,
  appointment: CalendarAppointment | null,
  isRecurring: boolean,
) => {
  const billingClients = (billing as { clients?: any[] })?.clients;
  if (!billingClients?.length || !appointment?.clients?.length) {
    return null;
  }

  // Build client maps and get available IDs
  const clientNameMap = new Map<string, string>();
  const clientIdMap = new Map<string, string>();
  const availableClientIds: string[] = [];

  appointment.clients.forEach((c) => {
    const clientId = c.id || c.clientId || '';
    const clientName = c.clientName || '';
    if (clientId) {
      clientNameMap.set(clientId, clientName);
      availableClientIds.push(clientId);
      if (clientName) clientIdMap.set(clientName, clientId);
    }
  });

  const usedClientIds = new Set(
    billingClients.map((b: any) => b.clientId).filter(Boolean),
  );

  // Helper to resolve clientId for a billing entry
  const resolveClientId = (b: any): string => {
    if (b.clientId) return b.clientId;
    if (b.clientName) {
      const found = clientIdMap.get(b.clientName);
      if (found) return found;
    }
    if (appointment.clients.length === 1) {
      return (
        appointment.clients[0]?.id || appointment.clients[0]?.clientId || ''
      );
    }
    const unused = availableClientIds.find((id) => !usedClientIds.has(id));
    return unused || availableClientIds[0] || '';
  };

  return {
    isRecurring,
    clientBilling: billingClients.map((b: any) => {
      const clientId = resolveClientId(b);
      usedClientIds.add(clientId);

      return {
        clientId: clientId || '',
        clientName: clientNameMap.get(clientId) || b.clientName || '',
        payerId: b.payerId,
        billingCode: b.billingCode,
        payerChargeRate: b.rate?.toString() ?? '',
        ...(b.placeOfService && { placeOfService: b.placeOfService }),
        ...(b.serviceFacility && { serviceFacility: b.serviceFacility }),
        ...(b.renderingProvider && { renderingProvider: b.renderingProvider }),
        ...(b.modifier1 && { modifier1: b.modifier1 }),
        ...(b.modifier2 && { modifier2: b.modifier2 }),
        ...(b.modifier3 && { modifier3: b.modifier3 }),
        ...(b.modifier4 && { modifier4: b.modifier4 }),
        billingMinutes: String(b.billingMinutes ?? ''),
        units: String(b.units ?? ''),
        distance: Number(b.distance ?? 0),
        rate: Number(b.rate ?? 0),
        charge: Number(b.charge ?? 0),
      };
    }),
  };
};
