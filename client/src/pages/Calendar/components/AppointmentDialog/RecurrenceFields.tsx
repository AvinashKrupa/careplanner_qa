import { Controller, useFormContext, useWatch } from 'react-hook-form';
import { frequencyOption } from '../../utils/recurringAppointments.utils';
import { ReactElement } from 'react';
import { OptimizedInput, OptimizedSelect } from './AppointmentComponents';
import { IRecurrenceFields } from './types';
import WeeklyRecurrence from './TabComponents/appointmentInfo/RecurrenceFields/WeeklyRecurrence';
import MonthlyRecurrence from './TabComponents/appointmentInfo/RecurrenceFields/MonthlyRecurrence';
import EndsRecurrence from './TabComponents/appointmentInfo/RecurrenceFields/EndsRecurrence';

const RecurrenceFields = ({
  handleRecurringDone,
  isEdit,
  handleRemovingRrule,
}: IRecurrenceFields): ReactElement => {
  const {
    control,
    formState: { errors },
  } = useFormContext();

  const recurrenceFrequency: string = useWatch({
    control,
    name: 'appointmentInfo.recurrenceFrequency',
  });

  return (
    <>
      <div className="flex gap-3 px-2 items-end">
        <div className="w-1/2">
          <Controller
            name="appointmentInfo.recurrenceInterval"
            control={control}
            render={({ field }) => (
              <OptimizedInput
                label="Every"
                id="recurrenceInterval"
                {...field}
                type="number"
                error={errors?.appointmentInfo?.recurrenceInterval}
                className="mt-2 text-cpl-text-dark font-medium bg-cpl-input-bg border-cpl-input-bg"
              />
            )}
          />
        </div>
        <div className="w-full pt-4">
          <Controller
            name="appointmentInfo.recurrenceFrequency"
            control={control}
            render={({ field }) => (
              <OptimizedSelect
                label=""
                options={frequencyOption}
                value={field.value}
                onChange={field.onChange}
                error={errors?.appointmentInfo?.recurrenceFrequency}
                classNames="text-cpl-text-dark font-medium bg-cpl-input-bg border-cpl-input-bg h-[36px]"
              />
            )}
          />
        </div>
      </div>

      {/* Repeat On - Weekly */}
      {recurrenceFrequency === 'weekly' && <WeeklyRecurrence />}

      {/* Repeat On - Monthly */}
      {recurrenceFrequency === 'monthly' && <MonthlyRecurrence />}

      {/* Ends */}
      <EndsRecurrence
        handleRemovingRrule={handleRemovingRrule}
        isEdit={isEdit}
        handleRecurringDone={handleRecurringDone}
      />
    </>
  );
};

export default RecurrenceFields;
