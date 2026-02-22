// ---------------------------------------------
// titleUtils.ts
// ---------------------------------------------

export const formatTimeRange = (startTime: string, endTime: string): string => {
  if (!startTime || !endTime) return '';

  const format = (t: string): string =>
    new Date(t).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });

  return `${format(startTime)} - ${format(endTime)}`;
};

export function generateAutoTitle(data: {
  staffList: { alias: string }[];
  clientList: { alias: string }[];
  serviceName?: string;
  startTime: string;
  endTime: string;
  appointmentType: string;
}): string {
  const staffCount = data.staffList.length;
  const clientCount = data.clientList.length;

  const staffAlias = staffCount === 1 ? data.staffList[0].alias : '';
  const clientAlias = clientCount === 1 ? data.clientList[0].alias : '';
  const serviceName = data.serviceName || '';
  const timeRange = formatTimeRange(data.startTime, data.endTime);
  // -------------------------
  // BREAK TIME
  // -------------------------
  if (data.appointmentType === 'Break Time') {
    if (staffCount > 1) return `Group (Break Time) Time (${timeRange})`;
    return `${staffAlias} (Break Time) Time (${timeRange})`;
  }

  // -------------------------
  // DRIVE TIME
  // -------------------------
  if (data.appointmentType === 'Drive Time') {
    return `${staffAlias} (Drive Time) Time (${timeRange})`;
  }

  // -------------------------
  // UNAVAILABLE
  // -------------------------
  if (data.appointmentType === 'Unavailable') {
    // MULTIPLE → GROUP
    if (staffCount > 1 || clientCount > 1) {
      return `Group (Unavailable) Time (${timeRange})`;
    }

    // ONE STAFF
    if (staffCount === 1) {
      return `${staffAlias} (Unavailable) Time (${timeRange})`;
    }

    // ONE CLIENT
    if (clientCount === 1) {
      return `${clientAlias} (Unavailable) Time (${timeRange})`;
    }

    // DEFAULT → NOTHING SELECTED
    return `(Unavailable) Time (${timeRange})`;
  }

  // -------------------------
  // NORMAL APPOINTMENTS
  // -------------------------

  // GROUP CASE → If more than 1 staff OR more than 1 client
  if (staffCount > 1 || clientCount > 1) {
    if (serviceName) {
      return `Group (${serviceName}) Time (${timeRange})`;
    }
    return `Group Time (${timeRange})`;
  }

  // ONE STAFF + ONE CLIENT + SERVICE
  if (staffCount === 1 && clientCount === 1 && serviceName) {
    return `${staffAlias} - ${clientAlias} (${serviceName}) Time (${timeRange})`;
  }

  if (staffCount === 1 && clientCount === 1) {
    if (serviceName) {
      return `${staffAlias} - ${clientAlias} (${serviceName}) Time (${timeRange})`;
    }
    return `${staffAlias} - ${clientAlias} Time (${timeRange})`;
  }

  // ONE STAFF ONLY (NO CLIENT)
  if (staffCount === 1 && clientCount === 0) {
    if (serviceName) {
      return `${staffAlias} (${serviceName}) Time (${timeRange})`;
    }
    return `${staffAlias} Time (${timeRange})`;
  }

  // ONE CLIENT ONLY (NO STAFF)
  if (clientCount === 1 && staffCount === 0) {
    if (serviceName) {
      return `${clientAlias} (${serviceName}) Time (${timeRange})`;
    }
    return `${clientAlias} Time (${timeRange})`;
  }

  // NO STAFF + NO CLIENT
  if (staffCount === 0 && clientCount === 0) {
    if (serviceName) {
      return `(${serviceName}) Time (${timeRange})`;
    }
    return `Time (${timeRange})`;
  }

  return '';
}
