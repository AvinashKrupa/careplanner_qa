/* eslint-disable max-lines-per-function */
import { FC, useContext, useEffect } from 'react';
import { MultiSelectDropdown } from '@/components/ui/multi-select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Controller } from 'react-hook-form';
import DatePicker from '@/components/common/DatePicker';
import { TimePicker } from '@/components/common/TimePicker';
import { Label } from '@/components/ui/label';
import { AppointmentFormValues } from '../AppointmentDialog/types';
import RecurrenceFieldsDialog from '../AppointmentDialog/RecurrenceFieldsDialog';
import { getRecurrenceDescription } from '../AppointmentDialog/utils';
import { Button } from '@/components/ui/button';
import { AddIcon, RecurringIcon } from '@nds/icon-library';
import {
  OptimizedInput,
  OptimizedSelect,
} from '../AppointmentDialog/AppointmentComponents';
import { AppointmentsFormProps } from '../../appointmentTypes';
import { CRMContext, PAGE_SIZE } from '../../contextProvider/CrmProvider';
import useDebounce from '@/hooks/useDebounce';

export type AppointmentFormFieldNames = keyof AppointmentFormValues;

const AppointmentsForm: FC<AppointmentsFormProps> = ({
  mode,
  hookMethods,
  actions,
}: AppointmentsFormProps) => {
  const {
    clientOptions,
    serviceOptions,
    staffOptions,
    statusOptions,
    onFormSubmit,
    handleOnchangeRepeat,
    handleRecurringDialogClose,
    handleSubmit,
    control,
    errors,
    handleRecurringDone,
    recurringDialog,
    setValue,
    isRepeat,
    showRecurringSummary,
    setRecurringDialog,
    staff,
    clients,
    fields,
    methods,
  } = hookMethods;

  const { clearErrors } = methods;

  const {
    getStaffs,
    getClients,
    staffSearch,
    clientSearch,
    setClientSearch,
    setStaffSearch,
  } = useContext(CRMContext);
  const debouncedStaffSearch = useDebounce(staffSearch, 500);
  const debouncedClientsSearch = useDebounce(clientSearch, 500);

  useEffect(() => {
    getStaffs({
      page: 1,
      pageSize: PAGE_SIZE,
      append: false,
      search: debouncedStaffSearch,
    });
  }, [debouncedStaffSearch]);

  useEffect(() => {
    getClients({
      page: 1,
      pageSize: PAGE_SIZE,
      append: false,
      search: debouncedClientsSearch,
    });
  }, [debouncedClientsSearch]);

  return (
    <Tabs defaultValue="appointment">
      <div className="bg-muted p-1 rounded-md w-full mb-4">
        <TabsList>
          <TabsTrigger value="appointment">Appointment</TabsTrigger>
          <TabsTrigger value="verification" disabled>
            Verification
          </TabsTrigger>
          <TabsTrigger value="billing" disabled>
            Billing
          </TabsTrigger>
          <TabsTrigger value="documents" disabled>
            Documents
          </TabsTrigger>
          <TabsTrigger value="supervision" disabled>
            Supervision
          </TabsTrigger>
        </TabsList>
      </div>

      <TabsContent value="appointment">
        {errors?.['errors']?.message && (
          <div className="flex justify-between items-center m-3 p-2 yx-1 border border-red-500 bg-red-100 text-red-800 rounded-md">
            <span>{errors?.['errors']?.message}</span>
            <button
              className="cursor-pointer rotate-45"
              onClick={() => clearErrors()}
            >
              <AddIcon width={16} height={16} color="red" />
            </button>
          </div>
        )}
        <form onSubmit={handleSubmit(onFormSubmit)}>
          <div className="flex flex-col gap-4 py-4">
            <div className="flex gap-3">
              {fields.staffName !== null && fields.staffName.isVisible && (
                <div className="w-1/2">
                  <Controller
                    name={
                      fields?.staffName?.fieldName as AppointmentFormFieldNames
                    }
                    control={control}
                    render={({ field }) => (
                      <MultiSelectDropdown
                        label="Staff Name"
                        addButtonLabel="+ Add"
                        options={staffOptions}
                        searchedValue={staffSearch}
                        setSearchValue={setStaffSearch}
                        value={(field.value || []).map((s) => s.id)}
                        onChange={(ids: string[]) => {
                          const selectedStaff = staffOptions.filter((option) =>
                            ids.includes(option.value),
                          );
                          field.onChange(
                            selectedStaff.map((option) => ({
                              id: option.value,
                              staffName: option.label,
                            })),
                          );
                        }}
                        error={
                          !field.value?.length &&
                          (errors?.['errors']?.message as string)
                        }
                        required={fields.staffName.required}
                        hasMore={staff.hasMore}
                        onLoadMore={() => {
                          getStaffs({
                            page: staff.pageNumber + 1,
                            pageSize: PAGE_SIZE,
                            append: true,
                            search: debouncedStaffSearch,
                          });
                        }}
                        loading={staff.isLoading}
                      />
                    )}
                  />
                </div>
              )}
              {fields.client !== null && fields.client.isVisible && (
                <div className="w-1/2">
                  <Controller
                    name={fields.client.fieldName as AppointmentFormFieldNames}
                    control={control}
                    render={({ field }) => (
                      <MultiSelectDropdown
                        label="Client Name"
                        addButtonLabel="+ Add"
                        options={clientOptions}
                        searchedValue={clientSearch}
                        setSearchValue={setClientSearch}
                        value={(field.value || []).map((c) => c.id)}
                        onChange={(ids: string[]) => {
                          const selectedClients = clientOptions.filter(
                            (option) => ids.includes(option.value),
                          );
                          field.onChange(
                            selectedClients.map((option) => ({
                              id: option.value,
                              clientName: option.label,
                            })),
                          );
                        }}
                        error={
                          !field.value?.length &&
                          (errors?.['errors']?.message as string)
                        }
                        required={fields.client.required}
                        hasMore={clients.hasMore}
                        onLoadMore={() => {
                          getClients({
                            page: clients.pageNumber + 1,
                            pageSize: PAGE_SIZE,
                            append: true,
                            search: debouncedClientsSearch,
                          });
                        }}
                        loading={clients.isLoading}
                      />
                    )}
                  />
                </div>
              )}
            </div>

            <div className="flex gap-3 items-end flex-wrap">
              {fields.startDate !== null && fields.startDate.isVisible && (
                <Controller
                  name={fields.startDate.fieldName as AppointmentFormFieldNames}
                  control={control}
                  render={({ field }) => (
                    <DatePicker
                      date={field.value as Date}
                      setDate={field.onChange}
                      label={fields.startDate.label}
                      required={fields.startDate.required}
                    />
                  )}
                />
              )}
              {fields.startTime !== null && fields.startTime.isVisible && (
                <Controller
                  name={fields.startTime.fieldName as AppointmentFormFieldNames}
                  control={control}
                  render={({ field }) => (
                    <TimePicker
                      time={field.value}
                      setTime={field.onChange}
                      label={fields.startTime.label}
                      required={fields.startTime.required}
                    />
                  )}
                />
              )}
              {fields.endTime !== null && fields.endTime.isVisible && (
                <Controller
                  name={fields.endTime.fieldName as AppointmentFormFieldNames}
                  control={control}
                  render={({ field }) => (
                    <TimePicker
                      time={field.value as Date}
                      setTime={field.onChange}
                      label={fields.endTime.label}
                      error={errors.endTime?.message as string}
                      required={fields.endTime.required}
                    />
                  )}
                />
              )}
              {fields.isRecurring !== null && fields.isRecurring.isVisible && (
                <div className="relative mb-2.5">
                  <Controller
                    name={
                      fields.isRecurring.fieldName as AppointmentFormFieldNames
                    }
                    control={control}
                    disabled={mode === 'edit'}
                    render={({ field }) => (
                      <Label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={field.value as boolean}
                          onChange={handleOnchangeRepeat}
                          className="accent-cpl-primary w-4 h-4 p-2 cursor-pointer"
                          disabled={mode === 'edit'}
                        />
                        {fields.isRecurring.label}
                      </Label>
                    )}
                  />

                  <RecurrenceFieldsDialog
                    control={control}
                    dialogId="repeat"
                    isOpen={recurringDialog}
                    setValue={setValue}
                    title="Repeat"
                    handleDialogClose={handleRecurringDialogClose}
                    handleRecurringDone={handleRecurringDone}
                    errors={errors}
                  />
                </div>
              )}
              {isRepeat && showRecurringSummary ? (
                <Button
                  variant="outline"
                  type="button"
                  className="border-cpl-secondary-light-grey hover:bg-white bg-white text-cpl-primary-blue hover:text-cpl-primary-blue cursor-pointer"
                  onClick={() => {
                    setRecurringDialog(true);
                  }}
                >
                  {getRecurrenceDescription(values)}
                  <RecurringIcon />
                </Button>
              ) : null}
            </div>

            <div className="flex gap-3">
              {fields.status !== null && fields.status.isVisible && (
                <div className="w-1/2">
                  <Controller
                    name={fields.status.fieldName as AppointmentFormFieldNames}
                    control={control}
                    render={({ field }) => (
                      <OptimizedSelect
                        label={fields.status.label}
                        options={statusOptions}
                        value={field.value as string}
                        onChange={field.onChange}
                        error={errors.status?.message as string}
                        required={fields.status.required}
                      />
                    )}
                  />
                </div>
              )}
              {fields.service !== null && fields.service.isVisible && (
                <div className="w-1/2">
                  <Controller
                    name={fields.service.fieldName as AppointmentFormFieldNames}
                    control={control}
                    render={({ field }) => (
                      <OptimizedSelect
                        label={fields.service.label}
                        options={serviceOptions}
                        value={field.value as string}
                        onChange={field.onChange}
                        error={errors.service?.message as string}
                        required={fields.service.required}
                      />
                    )}
                  />
                </div>
              )}
            </div>

            <div className="flex gap-3">
              {fields.title !== null && fields.title.isVisible && (
                <div className="w-1/2">
                  <Controller
                    name={fields.title.fieldName as AppointmentFormFieldNames}
                    control={control}
                    render={({ field }) => (
                      <OptimizedInput
                        label={fields?.title?.label ?? ''}
                        id="title"
                        placeholder="Enter Title"
                        error={errors.title?.message as string}
                        required={fields.title.required}
                        {...field}
                      />
                    )}
                  />
                </div>
              )}
              {fields.location !== null && fields.location.isVisible && (
                <div className="w-1/2">
                  <Controller
                    name={
                      fields.location.fieldName as AppointmentFormFieldNames
                    }
                    control={control}
                    render={({ field }) => (
                      <OptimizedInput
                        label={fields.location.label}
                        id="location"
                        placeholder="Enter Location"
                        error={errors.location?.message as string}
                        required={fields.location.required}
                        {...field}
                      />
                    )}
                  />
                </div>
              )}
            </div>

            {fields.reason !== null && fields.reason.isVisible && (
              <Controller
                name={fields.reason.fieldName as AppointmentFormFieldNames}
                control={control}
                render={({ field }) => (
                  <OptimizedSelect
                    label={fields.reason.label}
                    options={[]}
                    value={field.value as string}
                    onChange={field.onChange}
                    error={errors.reason?.message as string}
                    required
                  />
                )}
              />
            )}

            {fields.notes !== null && fields.notes.isVisible && (
              <Controller
                name={fields.notes.fieldName as AppointmentFormFieldNames}
                control={control}
                render={({ field }) => (
                  <OptimizedInput
                    label={fields.notes.label}
                    id="notes"
                    placeholder="Write your notes..."
                    error={errors.notes?.message as string}
                    required={fields.notes.required}
                    type="textarea"
                    {...field}
                  />
                )}
              />
            )}
          </div>
          {actions}
        </form>
      </TabsContent>
    </Tabs>
  );
};

export default AppointmentsForm;
