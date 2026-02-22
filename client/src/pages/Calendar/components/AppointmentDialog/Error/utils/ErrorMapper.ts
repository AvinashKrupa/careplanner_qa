// utils/errorMapper.ts
import { uniqueByMessage } from '@/lib/utils';
import { ErrorItem } from '../context/ValidationRules/types';
import { ErrorsByTab, FieldError, Severity } from '../types/errors';

/**
 * Map backend errors to a structure keyed by tab and also set RHF field errors.
 *
 * Contract: backendErrors is an array of { path: 'tab.field', message, severity }
 * Example: { path: 'appointment.clientName', message: 'required', severity: 'error' }
 */
export function mapErrorsToTabs(backendErrors: ErrorItem[] = []): ErrorsByTab {
  const tabs: ErrorsByTab = {};

  backendErrors.forEach((err) => {
    const tab = err.tab;
    // const field = rest.join('.') || undefined;
    const severity = getSeverityById(err.severity);

    if (!tabs[tab]) {
      tabs[tab] = { errors: [], warnings: [] };
    }

    const bucket =
      severity === 'warning' ? tabs[tab].warnings : tabs[tab].errors;

    bucket.push({ message: err.message, fields: err.fields });
  });

  return tabs;
}

export const getBorderClassForError = (err?: FieldError): string => {
  if (!err) return 'border-cpl-input-bg';

  // if type is present, use it to decide
  if (err.type === 'error') return 'border-cpl-error-secondary';
  if (err.type === 'warning') return 'border-cpl-warning-border';

  // fallback: if any message exists, treat as error
  if (err.message) return 'border-cpl-error-secondary';

  return 'border-cpl-input-bg';
};

export const mergeErrorsByTab = (
  prev: ErrorsByTab,
  incoming: ErrorsByTab,
): ErrorsByTab => {
  const result: ErrorsByTab = { ...prev };

  Object.entries(incoming).forEach(([tab, bucket]) => {
    const prevBucket = prev[tab] || { errors: [], warnings: [] };

    result[tab] = {
      errors: uniqueByMessage([
        ...(prevBucket.errors || []),
        ...(bucket.errors || []),
      ]),
      warnings: uniqueByMessage([
        ...(prevBucket.warnings || []),
        ...(bucket.warnings || []),
      ]),
    };
  });

  return result;
};

export const getSeverityById = (id: number): Severity => {
  switch (id) {
    case 1:
      return 'warning';
    case 2:
      return 'error';
    case 3:
      return 'warning';
    case 4:
      return 'warning';
    default:
      break;
  }
};
