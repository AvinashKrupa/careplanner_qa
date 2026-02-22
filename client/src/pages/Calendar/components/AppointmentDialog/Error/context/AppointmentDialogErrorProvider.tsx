// context/DialogErrorProvider.tsx
import { createContext, useEffect, useMemo, useState } from 'react';
import { UseFormSetError } from 'react-hook-form';
import { ErrorsByTab, TabBucket } from '../types/errors';
import { mapErrorsToTabs, mergeErrorsByTab } from '../utils/ErrorMapper';
import { adaptApiRuleError } from './ValidationRules/ValidationRuleAdapter';
import { ApiRuleError, ErrorItem, TABNAME } from './ValidationRules/types';

export interface DialogErrorContextValue {
  errorsByTab: ErrorsByTab;
  syncBackendErrorsToTabs: (backendErrors: ApiRuleError[]) => void;
  clearTabErrors: (tab: TABNAME) => void;
  clearAll: () => void;
  globalErrors: TabBucket;
  clearTabErrorsByMessage: (tab: TABNAME, message: string) => void;
  syncErrorsToTab?: (errorItems: ErrorItem[]) => void;
  docFormError: FormErrorNode[];
  setDocFormError: (formError: FormErrorNode[]) => void;
}

export const AppointmentDialogErrorContext = createContext<
  DialogErrorContextValue | undefined
>(undefined);

interface Props {
  children: React.ReactNode;
  setError?: UseFormSetError<unknown>;
}

type FormErrorLeaf = {
  message: string;
  type: string;
  ref?: { name?: string };
};

type FormErrorNode = FormErrorLeaf | { [key: string]: FormErrorNode };

export const AppointmentDialogErrorProvider: React.FC<Props> = ({
  children,
}: Props) => {
  const [errorsByTab, setErrorsByTab] = useState<ErrorsByTab>({});
  const [globalErrors, setGlobalErrors] = useState<TabBucket>({
    errors: [],
    warnings: [],
  });
  const [docFormError, setDocFormError] = useState<FormErrorNode[]>();

  const clearTabErrors = (tab: TABNAME): void => {
    setErrorsByTab((prev) => ({
      ...prev,
      [tab]: { errors: [], warnings: [] },
    }));
  };

  const mapRuleErrorsToErrorItems = (rules: ApiRuleError[]): ErrorItem[] =>
    rules.map((r) => adaptApiRuleError(r));

  const syncBackendErrorsToTabs = (backendErrors: ApiRuleError[]): void => {
    let items: ErrorItem[] = [];

    if (
      Array.isArray(backendErrors) &&
      backendErrors.length &&
      'ruleName' in backendErrors[0]
    ) {
      items = mapRuleErrorsToErrorItems(backendErrors as ApiRuleError[]);
    }

    if (!items.length) return;

    const mapped = mapErrorsToTabs(items);
    setErrorsByTab((prev) => mergeErrorsByTab(prev, mapped));
  };

  const syncErrorsToTab = (errorItems: ErrorItem[]): void => {
    const mapped = mapErrorsToTabs(errorItems);
    setErrorsByTab((prev) => ({ ...prev, ...mapped }));
  };

  const clearTabErrorsByMessage = (tab: string, message: string): void => {
    setErrorsByTab((prev) => ({
      ...prev,
      [tab]: {
        errors: prev[tab]?.errors?.filter((e) => e.message !== message),
        warnings: prev[tab]?.warnings?.filter((w) => w.message !== message),
      },
    }));
  };

  useEffect(() => {
    const aggregated: {
      tab: string;
      severity: 'error' | 'warning';
      fields: string[];
      message: string;
    }[] = [];

    Object.entries(errorsByTab).forEach(([tab, bucket]) => {
      bucket?.errors?.forEach((e) =>
        aggregated.push({
          tab,
          severity: 'error',
          fields: e.fields ?? [],
          message: e.message,
        }),
      );
      bucket?.warnings?.forEach((w) =>
        aggregated.push({
          tab,
          severity: 'warning',
          fields: w.fields ?? [],
          message: w.message,
        }),
      );
    });

    setGlobalErrors({
      errors: aggregated.filter((e) => e.severity === 'error'),
      warnings: aggregated.filter((e) => e.severity === 'warning'),
    });
  }, [errorsByTab]);

  const clearAll = (): void => {
    setErrorsByTab({});
  };

  const value = useMemo(
    () => ({
      errorsByTab,
      syncBackendErrorsToTabs,
      clearTabErrors,
      clearAll,
      globalErrors,
      clearTabErrorsByMessage,
      syncErrorsToTab,
      docFormError,
      setDocFormError,
    }),
    [errorsByTab, globalErrors],
  );

  return (
    <AppointmentDialogErrorContext.Provider value={value}>
      {children}
    </AppointmentDialogErrorContext.Provider>
  );
};
