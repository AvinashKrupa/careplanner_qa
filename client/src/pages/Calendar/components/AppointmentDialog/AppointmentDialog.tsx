/* eslint-disable max-lines-per-function */
import { useContext, useEffect, useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FormProvider } from 'react-hook-form';
import { isRecurrenceChanged } from './utils';
import { AppointmentDialogProps } from './types';
import { CloseIcon, ArrowLeftIcon } from '@nds/icon-library';
import EditRecurringAppointment from './EditRecurrencesDialog';
import AppointmentInfo from './TabComponents/appointmentInfo/serviceAppointmentInfo/AppointmentInfo';
import { Client, IStatusType, Staff } from '../User/types';
import AppointmentActionsColumn from './AppointmentActionsColumn';
import useAppointmentHook from '@/hooks/useFormWrapperHook';
import { ConfirmDeleteDialog } from '../AppointmentSummaryDialog/AppointmentSummaryConfirmDeleteDialog';
import { CalendarAppointment } from '../../eventTypes';
import { EditRType } from '../Scheduler/types';
import { recurringTypes } from '../../utils/recurringAppointments.utils';
import AppointmentDeleteRecurringDialog from '../AppointmentSummaryDialog/AppointmentDeleteRecurringDialog';
import DocumentsTab from './TabComponents/documents/DocumentsTab';
import BreakTimeAppointmentInfo from './TabComponents/appointmentInfo/breakTimeAppointmentInfo/BreakTimeAppointmentInfo';
import DriveTimeAppointmentInfo from './TabComponents/appointmentInfo/driveTimeAppointmentInfo/DriveTimeAppointmentInfo';
import UnavailableAppointmentInfo from './TabComponents/appointmentInfo/unavailableAppointmentInfo/UnavailableAppointmentInfo';
import VerificationContent from './TabComponents/verification/VerificationTab';
import CustomFieldContainer from './TabComponents/customField/CustomFieldContainer';
import BillingTab from './TabComponents/billing/BillingTab';
import ErrorPanel from './Error/component/ErrorPanel';
import { useAppointmentDialogError } from './Error/hooks/useAppointmentDialogError';
import { useAppointmentDialogSubmit } from '@/hooks/useAppointmentDialogSubmit';
import { CRMContext } from '../../contextProvider/CrmProvider';

export default function AppointmentDialog({
  onCancel,
  mode,
  initialDate,
  appointment,
  onBack,
  onClose,
  appointmentType,
  selectedRecurringType,
  setSelectedRecurringType,
  onDelete,
  onDynamicFieldsLoaded,
  saveCustomFieldsForAppointment,
  updateVerificationAPI,
}: AppointmentDialogProps): JSX.Element {
  const [selectedStaffOptions, setSelectedStaffOptions] = useState<Staff[]>([]);
  const [selectedClientOptions, setselectedClientOptions] = useState<Client[]>(
    [],
  );
  const [showConfirmDialog, setShowConfirmDialog] = useState<boolean>(false);
  const [recurringDeleteDialogIsOpen, setRecurringDeleteDialogIsOpen] =
    useState<boolean>(false);
  const [isCancelling, setIsCancelling] = useState<boolean>(false);
  const [statusTypeEntry, setStatusTypeEntry] = useState<IStatusType>(null);
  const { statusType } = useContext(CRMContext);
  const { syncBackendErrorsToTabs, globalErrors, docFormError,clearTabErrors } =
    useAppointmentDialogError();

  const handleSubmit = useAppointmentDialogSubmit({
    mode,
    appointment,
    selectedRecurringType,
    saveCustomFieldsForAppointment,
    updateVerificationAPI,
    handleDialogClose: onClose,
    setSelectedRecurringType,
    syncBackendErrorsToTabs,
    clearTabErrors
  });

  const {
    isEditRtypeDialogOpen,
    setIsEditRtypeDialogOpen,
    pendingValues,
    activeTab,
    setActiveTab,
    formMethods,
    tabsConfig,
    customSubmit,
    appointmentVerificationData,
    earningCodesMap,
    setEarningCodesMap,
  } = useAppointmentHook({
    appointment,
    mode,
    selectedRecurringType,
    appointmentType,
    onClose,
    onSubmit: handleSubmit,
    isCancelling,
    statusTypeEntry,
  });

  const isBreakTime = appointmentType === 'Break Time';
  const [tabErrorCounts, setTabErrorCounts] = useState<{
    appointmentInfo: number;
    verification: number;
    documents: number;
    billing: number;
  }>({ appointmentInfo: 0, verification: 0, documents: 0, billing: 0 });

  const [tabWarningCounts, setTabWarningCounts] = useState<{
    appointmentInfo: number;
    verification: number;
    documents: number;
    billing: number;
  }>({ appointmentInfo: 0, verification: 0, documents: 0, billing: 0 });

  const {
    formState: { dirtyFields, errors },
    setValue,
    getValues,
    setError,
  } = formMethods;

  useEffect(() => {
    if (!globalErrors) return;
    const tabErrors = (globalErrors.errors ?? []).filter(
      (e) => e.tab === activeTab,
    );
    const tabWarnings = (globalErrors.warnings ?? []).filter(
      (w) => w.tab === activeTab,
    );

    tabErrors.forEach((err) => {
      if (err?.fields.length < 0) return; // nothing to bind to RHF
      err?.fields.forEach((element) => {
        if (element) {
          setError(`${err.tab}.${element}`, {
            type: 'error',
            message: err.message,
          });
        }
      });
    });

    tabWarnings.forEach((warn) => {
      if (warn?.fields.length < 0) return; // nothing to bind to RHF
      warn?.fields.forEach((element) => {
        if (element) {
          setError(`${warn.tab}.${element}`, {
            type: 'warning',
            message: warn.message,
          });
        }
      });
    });
  }, [globalErrors, activeTab, setError]);

  const handleOnClose = (): void => {
    onClose();
    setShowConfirmDialog(false);
    setRecurringDeleteDialogIsOpen(false);
    setSelectedRecurringType(null);
  };

  const isRecurringAppointment = appointment?.appointmentmetadataid;

  //Handle delete click - show appropriate dialog
  const handleDeleteClick = (): void => {
    if (isRecurringAppointment) {
      setRecurringDeleteDialogIsOpen(true);
    } else {
      setShowConfirmDialog(true);
    }
  };

  const handleCancelClick = (): void => {
    setIsCancelling(true);
    if (isRecurringAppointment) {
      setIsEditRtypeDialogOpen(true);
    } else {
      const values = getValues();
      onCancel({ ...appointment, ...values.appointmentInfo });
    }
  };

  const handleStatusEntry = (status: string): void => {
    const foundStatus = statusType?.find((s) => s.statusId === status);
    setStatusTypeEntry(foundStatus);
  };

  useEffect(() => {
    if (initialDate) {
      setValue('appointmentInfo.startDate', initialDate, {
        shouldDirty: false,
        shouldValidate: false,
        shouldTouch: false,
      });
    }
  }, [initialDate, setValue]);

  return (
    <>
      <div className="w-full mx-auto h-full flex justify-between items-center p-2 border-b border-color-cpl-secondary-light-grey">
        {onBack && (
          <button
            type="button"
            className="flex items-center gap-2"
            onClick={onBack}
          >
            <ArrowLeftIcon
              width={32}
              height={32}
              color="var(--color-cpl-primary-dark-greyish-blue)"
            />
            <h2 className="text-lg font-bold leading-0 text-cpl-primary-dark-greyish-blue">
              {mode === 'edit'
                ? `Edit ${appointment?.appointmentType || appointmentType || ''} Appointment`
                : `Create ${
                    appointmentType === 'Drive Time'
                      ? 'Drive Time'
                      : appointmentType === 'Break Time'
                        ? 'Break Time'
                        : appointmentType === 'Service'
                          ? 'Service'
                          : appointmentType
                  } Appointment`}
            </h2>
          </button>
        )}
        <button onClick={onClose} aria-label="Close">
          <CloseIcon
            color="var(--color-cpl-primary-greyish-blue)"
            height={32}
            width={32}
          />
        </button>
      </div>

      <FormProvider {...formMethods}>
        <form className="w-full flex flex-col p-3 sticky top-0 max-h-[calc(100vh-180px)] overflow-y-auto">
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="flex gap-4"
          >
            {/* Sidebar - Always show for all appointment types */}
            <div className="sticky top-0 self-start p-1 bg-white shadow-[1px_1px_10px_0px_#0000001F] rounded-[4px] h-fit border-color-cpl-secondary-light-grey min-h-[100%] w-full max-w-[219px]">
              <TabsList className="flex-col">
                {tabsConfig
                  .filter((tab) => !tab.hidden)
                  .map(
                    ({
                      value,
                      label,
                      icon: Icon,
                      disabled,
                      description,
                      renderOnAppointmentType,
                    }) => {
                      const isActive = activeTab === value;
                      if (!renderOnAppointmentType?.includes(appointmentType)) {
                        return null;
                      }
                      const tabKey =
                        value === 'appointmentInfo'
                          ? 'appointmentInfo'
                          : value === 'verification'
                            ? 'verification'
                            : value === 'billing'
                              ? 'billing'
                              : value === 'documents'
                                ? 'documents'
                                : undefined;

                      const errorCount = tabErrorCounts[tabKey] ?? 0;
                      const warningCount = tabWarningCounts[tabKey] ?? 0;
                      const hasErrors = errorCount > 0;
                      const hasWarnings = warningCount > 0;

                      return (
                        <TabsTrigger
                          key={value}
                          value={value}
                          disabled={disabled}
                          className={`${disabled ? 'opacity-60' : 'cursor-pointer'}`}
                        >
                          <div className="w-full flex items-center gap-[6px] relative">
                            <Icon
                              width={24}
                              height={24}
                              color={
                                isActive
                                  ? 'var(--color-cpl-primary-blue)'
                                  : 'var(--color-cpl-text-dark)'
                              }
                            />
                            <div className="w-full flex items-start justify-between gap-2">
                              {/* LEFT: label + description */}
                              <div className="flex flex-col items-start">
                                <div
                                  className={`text-xs ${
                                    isActive
                                      ? 'font-semibold text-cpl-primary-blue'
                                      : 'text-cpl-text-dark font-medium'
                                  }`}
                                >
                                  {label}
                                  {hasErrors && (
                                    <span className="inline-flex ml-1 w-[14px] h-[14px] items-center justify-center rounded-full border border-red-500 bg-red-100 text-red-700 text-[9px]">
                                      {errorCount}
                                    </span>
                                  )}
                                  {hasWarnings && (
                                    <span
                                      className={`inline-flex ml-1 w-[14px] h-[14px] items-center justify-center rounded-full border border-amber-500 bg-amber-100 text-amber-700 text-[9px]`}
                                    >
                                      {warningCount}
                                    </span>
                                  )}
                                </div>

                                <p className="text-[10px] capitalize text-cpl-text-medium-dark font-medium">
                                  {description}
                                </p>
                              </div>
                            </div>
                          </div>
                        </TabsTrigger>
                      );
                    },
                  )}
              </TabsList>
            </div>
            <div className="sticky top-0 self-start w-full bg-white rounded-[4px] shadow-[1px_1px_10px_0px_#0000001F] z-10">
              {/* Appointment Info Tab */}
              <TabsContent value="appointmentInfo" className="w-full">
                {['Service', 'Non-Service'].includes(appointmentType) && (
                  <AppointmentInfo
                    mode={mode}
                    appointment={appointment}
                    selectedStaffOptions={selectedStaffOptions}
                    setSelectedStaffOptions={setSelectedStaffOptions}
                    selectedClientOptions={selectedClientOptions}
                    setselectedClientOptions={setselectedClientOptions}
                  />
                )}

                {appointmentType === 'Drive Time' && (
                  <DriveTimeAppointmentInfo
                    mode={mode}
                    appointment={appointment}
                    selectedStaffOptions={selectedStaffOptions}
                    setSelectedStaffOptions={setSelectedStaffOptions}
                  />
                )}
                {appointmentType === 'Unavailable' && (
                  <UnavailableAppointmentInfo
                    mode={mode}
                    appointment={appointment}
                    selectedStaffOptions={selectedStaffOptions}
                    setSelectedStaffOptions={setSelectedStaffOptions}
                    selectedClientOptions={selectedClientOptions}
                    setselectedClientOptions={setselectedClientOptions}
                  />
                )}
                {isBreakTime && (
                  <BreakTimeAppointmentInfo
                    mode={mode}
                    appointment={appointment}
                    selectedStaffOptions={selectedStaffOptions}
                    setSelectedStaffOptions={setSelectedStaffOptions}
                  />
                )}
                <CustomFieldContainer
                  mode={mode}
                  appointmentId={appointment?.appointmentId}
                  onDynamicFieldsLoaded={onDynamicFieldsLoaded}
                  appointment={appointment}
                />
              </TabsContent>

              {/* Verification Tab */}
              <TabsContent
                value="verification"
                className="w-full max-w-[781px]"
              >
                <VerificationContent
                  mode={mode}
                  appointment={appointment}
                  appointmentVerificationData={appointmentVerificationData}
                  earningCodesMap={earningCodesMap}
                  setEarningCodesMap={setEarningCodesMap}
                />
              </TabsContent>

              {/* Documents Tab */}
              <TabsContent
                value="documents"
                className="w-full max-w-[781px] h-full"
              >
                <DocumentsTab mode={mode} appointment={appointment} />
              </TabsContent>
              {/* Billing Tab*/}
              <TabsContent value="billing" className="w-full max-w-[781px]">
                <BillingTab
                  mode={mode}
                  appointmentId={appointment?.appointmentId}
                />
              </TabsContent>
            </div>

            <div className="w-[276px] shrink-0 sticky top-0 self-start">
              {/* Actions Column */}
              <AppointmentActionsColumn
                mode={mode}
                onHandleDelete={handleDeleteClick}
                appointment={appointment}
                onHandleCancel={handleCancelClick}
                isCancelling={isCancelling}
                setIsCancelling={setIsCancelling}
                handleStatusEntry={handleStatusEntry}
                customSubmit={customSubmit}
              />
              <ErrorPanel
                activeTab={activeTab}
                formError={errors}
                docFormError={docFormError}
                setErrorCount={setTabErrorCounts}
                setWarningCount={setTabWarningCounts}
              />
            </div>
          </Tabs>
        </form>
      </FormProvider>
      <EditRecurringAppointment
        isOpen={isEditRtypeDialogOpen}
        selectedRecurringType={selectedRecurringType}
        buttonTitle={isCancelling ? 'Cancel Appointment' : 'Save'}
        onClose={() => {
          setIsEditRtypeDialogOpen(false);
          setSelectedRecurringType(null);
        }}
        handleOnClick={(value) => setSelectedRecurringType(value)}
        title={`${isCancelling ? 'Cancel' : 'Edit'} Recurring Appointment`}
        handleSubmitClick={async () => {
          if (isCancelling) {
            const { appointmentInfo } = getValues();
            setIsEditRtypeDialogOpen(false);
            onCancel({ ...appointment, ...appointmentInfo });
            setIsCancelling(true);
          } else {
            setIsEditRtypeDialogOpen(false);
            if (pendingValues) {
              if (mode === 'edit') {
                handleSubmit(
                  pendingValues.appointmentInfo!,
                  pendingValues.customFields!,
                  pendingValues.verficationPayload!,
                  pendingValues.isCustomFieldsDirty,
                  pendingValues.isVerificationDirty,
                  pendingValues.billing!,
                );
              }
            }
          }
        }}
        isRecurrenceChanged={
          dirtyFields?.appointmentInfo
            ? isRecurrenceChanged(dirtyFields.appointmentInfo)
            : false
        }
      />

      {/* Recurring Delete Dialog - Only for recurring appointments */}
      {isRecurringAppointment && (
        <AppointmentDeleteRecurringDialog
          selectedRecurringType={selectedRecurringType}
          isOpen={recurringDeleteDialogIsOpen}
          onCancel={() => setRecurringDeleteDialogIsOpen(false)}
          title="Delete Recurring Appointment"
          handleOnclick={(recurrenceType) => {
            setShowConfirmDialog(true);
            setSelectedRecurringType(recurrenceType);
          }}
          onClose={handleOnClose}
        />
      )}

      {/* Confirm Delete Dialog - For both recurring and non-recurring */}
      <ConfirmDeleteDialog
        isOpen={showConfirmDialog}
        onBack={() => setShowConfirmDialog(false)}
        onConfirm={() => {
          onDelete?.({
            appointment: appointment,
            selectedRecurringType: selectedRecurringType,
          } as {
            appointment: CalendarAppointment;
            selectedRecurringType?: EditRType;
          });
          onClose();
        }}
        title="Confirm Delete"
        onClose={handleOnClose}
        message={
          !!selectedRecurringType
            ? `Are you sure you want to delete ${recurringTypes.find((r) => r.value === selectedRecurringType)?.label?.toLowerCase()}?`
            : 'Are you sure you want to delete this appointment?'
        }
      />
    </>
  );
}
