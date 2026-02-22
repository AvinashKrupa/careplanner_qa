import { useEffect, useMemo } from 'react';
import { AlertCircle, AlertTriangle } from 'lucide-react';
import { useAppointmentDialogError } from '../hooks/useAppointmentDialogError';
import { uniqueBy } from '@/lib/utils';
import { ErrorPanelProps, GlobalErrorItem } from '../../types';

const collectErrors = (
  node: GlobalErrorItem,
  tab: string,
  fieldPath: string[] = [],
  acc: GlobalErrorItem[] = [],
): GlobalErrorItem[] => {
  if (!node || typeof node !== 'object') return acc;

  if ((node as GlobalErrorItem).message) {
    acc.push({
      tab,
      field: fieldPath.join('.'),
      message: String((node as GlobalErrorItem).message),
      type: (node as GlobalErrorItem).type === 'warning' ? 'warning' : 'error',
    });
    return acc;
  }

  if (Array.isArray(node)) {
    node.forEach((item, index) => {
      collectErrors(item, tab, [...fieldPath, String(index)], acc);
    });
    return acc;
  }

  Object.entries(node as Record<string, unknown>).forEach(([key, value]) => {
    collectErrors(value as GlobalErrorItem, tab, [...fieldPath, key], acc);
  });

  return acc;
};

const ErrorPanel = ({
  activeTab,
  formError,
  docFormError,
  setWarningCount,
  setErrorCount,
}: ErrorPanelProps): JSX.Element | null => {
  const { globalErrors } = useAppointmentDialogError();

  /* ---------------------------------------------
     Normalize Provider Errors
  ---------------------------------------------- */

  const providerErrorItems: GlobalErrorItem[] =
    globalErrors?.errors?.map((e) => ({
      tab: e.tab,
      field: e.fields?.[0] ?? '',
      message: e.message,
      type: 'error',
    })) ?? [];

  const providerWarningItems: GlobalErrorItem[] =
    globalErrors?.warnings?.map((w) => ({
      tab: w.tab,
      field: w.fields?.[0] ?? '',
      message: w.message,
      type: 'warning',
    })) ?? [];

  /* ---------------------------------------------
     Collect Form Errors
  ---------------------------------------------- */

  const formErrorItems: GlobalErrorItem[] = [];

  if (formError && typeof formError === 'object') {
    Object.entries(formError).forEach(([tabKey, tabErrors]) => {
      collectErrors(tabErrors as GlobalErrorItem, tabKey, [], formErrorItems);
    });
  }

  const docErrorItems: GlobalErrorItem[] = [];

  if (docFormError && typeof docFormError === 'object') {
    Object.entries(docFormError).forEach(([fieldId, fieldErr]) => {
      if ((fieldErr as GlobalErrorItem)?.message) {
        docErrorItems.push({
          tab: 'documents',
          field: fieldId,
          message: String((fieldErr as GlobalErrorItem).message),
          type:
            (fieldErr as GlobalErrorItem).type === 'warning'
              ? 'warning'
              : 'error',
        });
      }
    });
  }

  /* ---------------------------------------------
     Merge + Deduplicate (Single Source of Truth)
  ---------------------------------------------- */

  const allErrors = useMemo(
    () =>
      uniqueBy(
        [
          ...providerErrorItems,
          ...formErrorItems.filter((e) => e.type === 'error'),
          ...docErrorItems.filter((e) => e.type === 'error'),
        ],
        (e) => `${e.tab}::${e.message}`,
      ),
    [providerErrorItems, formErrorItems, docErrorItems],
  );

  const allWarnings = useMemo(
    () =>
      uniqueBy(
        [
          ...providerWarningItems,
          ...formErrorItems.filter((e) => e.type === 'warning'),
          ...docErrorItems.filter((e) => e.type === 'warning'),
        ],
        (e) => `${e.tab}::${e.message}`,
      ),
    [providerWarningItems, formErrorItems, docErrorItems],
  );

  /* ---------------------------------------------
     Count Per Tab (Always Correct)
  ---------------------------------------------- */

  const errorCounts = {
    appointmentInfo: allErrors.filter((e) => e.tab === 'appointmentInfo')
      .length,
    verification: allErrors.filter((e) => e.tab === 'verification').length,
    documents: allErrors.filter((e) => e.tab === 'documents').length,
    billing: allErrors.filter((e) => e.tab === 'billing').length,
  };

  const warningCounts = {
    appointmentInfo: allWarnings.filter((e) => e.tab === 'appointmentInfo')
      .length,
    verification: allWarnings.filter((e) => e.tab === 'verification').length,
    documents: allWarnings.filter((e) => e.tab === 'documents').length,
    billing: allWarnings.filter((e) => e.tab === 'billing').length,
  };

  /* ---------------------------------------------
     Sync Counts to Parent
  ---------------------------------------------- */

  useEffect(() => {
    setErrorCount?.((prev) => {
      if (
        prev &&
        prev.appointmentInfo === errorCounts.appointmentInfo &&
        prev.verification === errorCounts.verification &&
        prev.documents === errorCounts.documents &&
        prev.billing === errorCounts.billing
      ) {
        return prev;
      }
      return errorCounts;
    });

    setWarningCount?.((prev) => {
      if (
        prev &&
        prev.appointmentInfo === warningCounts.appointmentInfo &&
        prev.verification === warningCounts.verification &&
        prev.documents === warningCounts.documents &&
        prev.billing === warningCounts.billing
      ) {
        return prev;
      }
      return warningCounts;
    });
  }, [errorCounts, warningCounts, setErrorCount, setWarningCount]);

  /* ---------------------------------------------
     Active Tab Data
  ---------------------------------------------- */

  const tabErrors = allErrors.filter((e) => e.tab === activeTab);
  const tabWarnings = allWarnings.filter((e) => e.tab === activeTab);

  if (!tabErrors.length && !tabWarnings.length) return null;

  /* ---------------------------------------------
     UI
  ---------------------------------------------- */

  return (
    <div className="flex flex-col mt-2 w-full">
      {tabErrors.length > 0 && (
        <div className="mt-4 shadow-[1px_1px_10px_0px_#0000001F] rounded-[4px] border-l-4 border-[var(--cpl-error-red-500)] bg-red-50 overflow-hidden px-1 py-3">
          <div className="mb-1 flex items-center gap-2 text-sm font-semibold text-red-700 pl-1">
            <AlertCircle className="h-4 w-4" />
            <span>{`Errors (${tabErrors.length})`}</span>
          </div>
          <ul className="ml-5 list-disc space-y-1 text-xs --cpl-text-medium-dark">
            {tabErrors.map((err, index) => (
              <li key={`${err.tab}-error-${index}`}>{err.message}</li>
            ))}
          </ul>
        </div>
      )}

      {tabWarnings.length > 0 && (
        <div className="border-l-4 rounded-[4px] border-[var(--cpl-warn-orange)] bg-amber-50 py-3 px-1 shadow-[1px_1px_10px_0px_#0000001F]">
          <div className="mb-1 flex items-center gap-2 text-sm font-semibold text-amber-700 pl-1">
            <AlertTriangle className="h-4 w-4" />
            <span>{`Warnings (${tabWarnings.length})`}</span>
          </div>
          <ul className="ml-5 list-disc space-y-1 text-xs --cpl-text-medium-dark">
            {tabWarnings.map((warn, index) => (
              <li key={`${warn.tab}-warning-${index}`}>{warn.message}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default ErrorPanel;
