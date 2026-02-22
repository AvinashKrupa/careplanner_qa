import { ReactElement, useState } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { RecurringIcon } from '@nds/icon-library';
import RecurrenceFieldsDialog from '../../../RecurrenceFieldsDialog';
import { ConfirmDeleteDialog } from '../../../../AppointmentSummaryDialog/AppointmentSummaryConfirmDeleteDialog';
import { Rrule } from '@/pages/Calendar/eventTypes';
import {
  getRecurrenceDescription,
  getRecurringFieldsInitialValues,
  resetRecurringFields,
} from '../../../utils';

interface RecurringFieldsProps {
  mode: 'create' | 'edit';
  initialShowSummary?: boolean;
}

export const RecurringFields = ({
  mode,
  initialShowSummary = false,
}: RecurringFieldsProps): ReactElement => {
  const { getValues, resetField, setValue, control, trigger, watch } =
    useFormContext();

  const [recurringDialog, setRecurringDialog] = useState<boolean>(false);
  const [showRecurringSummary, setShowRecurringSummary] =
    useState<boolean>(initialShowSummary);
  const [prevRrruleObj, setPrevRrruleObj] = useState<Rrule>(null);
  const [isRruleRemoving, setIsRruleRemoving] = useState<boolean>(false);

  const allValues = getValues();
  const isRepeat = watch('appointmentInfo.isRecurring');
  // Ensure we pass only the recurrence fields to getRecurrenceDescription
  const recurrenceFields = allValues?.appointmentInfo || {};

  const handleRecurringDone = async (): Promise<void> => {
    const formValues = getValues();
    const appointmentInfo = formValues.appointmentInfo || {};
    const { isRecurring, recurrenceFrequency } = appointmentInfo;

    const fieldsToValidate = ['appointmentInfo.isRecurring'];

    if (isRecurring) {
      fieldsToValidate.push(
        'appointmentInfo.recurrenceFrequency',
        'appointmentInfo.recurrenceInterval',
        'appointmentInfo.endCondition',
        'appointmentInfo.startDate',
      );

      if (recurrenceFrequency === 'weekly') {
        fieldsToValidate.push('appointmentInfo.recurrenceDays');
      }

      if (recurrenceFrequency === 'monthly') {
        fieldsToValidate.push('appointmentInfo.monthlyOption');
        if (appointmentInfo.monthlyOption === 'day') {
          fieldsToValidate.push('appointmentInfo.bymonthday');
        } else if (appointmentInfo.monthlyOption === 'weekday') {
          fieldsToValidate.push(
            'appointmentInfo.bysetpos',
            'appointmentInfo.byweekday',
          );
        }
      }

      if (appointmentInfo.endCondition === 'until') {
        fieldsToValidate.push('appointmentInfo.recurrenceEndDate');
      } else if (appointmentInfo.endCondition === 'count') {
        fieldsToValidate.push('appointmentInfo.recurrenceCount');
      }
    }

    const isValid = await trigger(fieldsToValidate);
    const rrObject: Record<string, unknown> = {};

    if (isValid) {
      try {
        fieldsToValidate.forEach((field) => {
          rrObject[field] = getValues(field);
        });

        setValue(
          'appointmentInfo',
          {
            ...appointmentInfo,
            ...fieldsToValidate.reduce(
              (acc, field) => {
                const key = field.replace('appointmentInfo.', '');
                acc[key] = getValues(field);
                return acc;
              },
              {} as Record<string, unknown>,
            ),
          },
          { shouldDirty: true, shouldValidate: false },
        );

        setRecurringDialog(false);
        setShowRecurringSummary(true);
        setPrevRrruleObj(rrObject);
      } catch (error) {
        console.error('Error generating recurrence rule:', error);
      }
    }
  };

  const handleOnchangeRepeat = (): void => {
    if (!isRepeat) {
      setRecurringDialog((r) => !r);
    } else {
      for (const fieldName in prevRrruleObj) {
        resetField(`appointmentInfo.${fieldName}`);
      }
      setShowRecurringSummary(false);
    }
    setValue('appointmentInfo.isRecurring', !isRepeat, {
      shouldDirty: true,
    });
  };

  const handleRecurringDialogClose = (): void => {
    setRecurringDialog(false);
    if (isRepeat && !showRecurringSummary) {
      setValue('appointmentInfo.isRecurring', false, {
        shouldDirty: true,
      });
    } else if (prevRrruleObj) {
      Object.keys(prevRrruleObj).forEach((field) => {
        setValue(`appointmentInfo.${field}`, prevRrruleObj[field], {
          shouldDirty: true,
        });
      });
    }
  };

  const handleDiscard = (): void => {
    setShowRecurringSummary(false);
    setRecurringDialog(false);
    setValue('appointmentInfo.isRecurring', false, {
      shouldDirty: true,
    });

    //Reset all recurrence fields including authorization end date flag
    resetRecurringFields(getRecurringFieldsInitialValues(null), (key, value) =>
      setValue(`appointmentInfo.${key}`, value),
    );

    //Reset the "Use Authorization End Date" flag
    setValue('appointmentInfo.useAuthorizationEndDate', false, {
      shouldDirty: false,
    });

    //Clear the end date
    setValue('appointmentInfo.recurrenceEndDate', null, {
      shouldDirty: false,
    });
  };

  const handleRemovingRrule = (): void => {
    setIsRruleRemoving(true);
  };

  return (
    <>
      <div className="relative mb-2.5">
        <Controller
          name="appointmentInfo.isRecurring"
          control={control}
          render={({ field }) => (
            <Label
              className="flex items-center gap-2 cursor-pointer !text-cpl-text-dark font-medium text-xs"
              htmlFor="isRecurring"
            >
              <Checkbox
                id="isRecurring"
                name="isRecurring"
                checked={field.value}
                onCheckedChange={() => handleOnchangeRepeat()}
                className="rounded-[4px] border-cpl-secondary-light-grey"
              />
              Repeat
            </Label>
          )}
        />

        <RecurrenceFieldsDialog
          dialogId="repeat"
          isOpen={recurringDialog}
          title={showRecurringSummary ? 'Edit Repeat' : 'Repeat'}
          handleDialogClose={handleRecurringDialogClose}
          handleRecurringDone={handleRecurringDone}
          isEdit={mode !== 'create' && showRecurringSummary}
          handleRemovingRrule={handleRemovingRrule}
        />
      </div>

      {isRepeat && showRecurringSummary ? (
        <Button
          variant="outline"
          type="button"
          className="border-cpl-service-bg hover:bg-cpl-service-bg bg-cpl-service-bg text-cpl-primary-blue hover:text-cpl-primary-blue text-xs font-semibold cursor-pointer rounded-[4px]"
          onClick={() => setRecurringDialog(true)}
          style={{ textWrap: 'wrap' }}
        >
          <RecurringIcon />
          {getRecurrenceDescription(recurrenceFields)}
        </Button>
      ) : null}

      <ConfirmDeleteDialog
        isOpen={isRruleRemoving}
        onConfirm={() => {
          handleDiscard();
          setIsRruleRemoving(false);
        }}
        title="Confirm Repeat Removal"
        onClose={() => setIsRruleRemoving(false)}
        message="Are you sure you want to remove repeat occurrences of this event?"
        buttonLabel="Remove"
      />
    </>
  );
};
