import * as Yup from 'yup';

export const spaceCheck = Yup.string()
  .nullable()
  .test('not-only-spaces', 'Field cannot be only spaces', (val) => {
    if (val === undefined || val === null || val === '') {
      return true;
    }
    return !!val.trim();
  });

export const schedulerSchema = Yup.object()
  .shape({
    title: spaceCheck.required(),
    startTime: Yup.date().required(),

    endTime: Yup.date().required(),

    staffName: Yup.array(),
    client: Yup.array(),
    location: spaceCheck,
    notes: spaceCheck,
    // Recurring fields (flattened into this object)
    isRecurring: Yup.boolean(),
    recurrenceInterval: Yup.number().when('isRecurring', {
      is: true,
      then: (schema) =>
        schema
          .typeError('Must be a number')
          .required('Interval is required')
          .min(1, 'Minimum value is 1'),
      otherwise: (schema) => schema.notRequired(),
    }),
    recurrenceFrequency: Yup.string().when('isRecurring', {
      is: true,
      then: (schema) => schema.required('Please select frequency'),
      otherwise: (schema) => schema.notRequired(),
    }),

    recurrenceDays: Yup.array()
      .of(Yup.string())
      .when(['isRecurring', 'recurrenceFrequency'], {
        is: (isRecurring, frequency) => isRecurring && frequency === 'weekly',
        then: (schema) => schema.min(1, 'Select at least one day'),
        otherwise: (schema) => schema.notRequired(),
      }),
    monthlyOption: Yup.string().when(['isRecurring', 'recurrenceFrequency'], {
      is: (isRecurring, frequency) => isRecurring && frequency === 'monthly',
      then: (schema) => schema.required('Choose monthly option'),
      otherwise: (schema) => schema.notRequired(),
    }),
    bymonthday: Yup.number().when(
      ['isRecurring', 'recurrenceFrequency', 'monthlyOption'],
      {
        is: (isRecurring, recurrenceFrequency, monthlyOption) =>
          isRecurring &&
          recurrenceFrequency === 'monthly' &&
          monthlyOption === 'day',
        then: (schema) =>
          schema
            .typeError('Enter a valid number')
            .required('Date is Required')
            .min(1, 'Min is 1')
            .max(31, 'Max is 31'),
        otherwise: (schema) => schema.notRequired(),
      },
    ),
    bysetpos: Yup.string().when(
      ['isRecurring', 'recurrenceFrequency', 'monthlyOption'],
      {
        is: (isRecurring, recurrenceFrequency, monthlyOption) =>
          isRecurring &&
          recurrenceFrequency === 'monthly' &&
          monthlyOption === 'weekday',
        then: (schema) => schema.required('Select week'),
        otherwise: (schema) => schema.notRequired(),
      },
    ),
    byweekday: Yup.string().when(
      ['isRecurring', 'recurrenceFrequency', 'monthlyOption'],
      {
        is: (isRecurring, recurrenceFrequency, monthlyOption) =>
          isRecurring &&
          recurrenceFrequency === 'monthly' &&
          monthlyOption === 'weekday',
        then: (schema) => schema.required('Select weekday'),
        otherwise: (schema) => schema.notRequired(),
      },
    ),
    endCondition: Yup.string().when('isRecurring', {
      is: true,
      then: (schema) => schema.required('please select one'),
      otherwise: (schema) => schema.notRequired(),
    }),
    recurrenceEndDate: Yup.string().when(['isRecurring', 'endCondition'], {
      is: (isRecurring, endCondition) =>
        isRecurring && endCondition === 'until',
      then: (schema) =>
        schema
          .typeError('Please Select the End Date')
          .required('Please Select the End Date'),
      otherwise: (schema) => schema.notRequired(),
    }),
    recurrenceCount: Yup.number().when(['isRecurring', 'endCondition'], {
      is: (isRecurring, endCondition) =>
        isRecurring && endCondition === 'count',
      then: (schema) =>
        schema
          .typeError('Must be a number')
          .required('Please enter how many times to repeat')
          .min(1, 'Must repeat at least once')
          .max(365, 'Cannot repeat more than 365 times'),
      otherwise: (schema) => schema.notRequired(),
    }),
  })
  .test('appointment-validation', '', function (values) {
    const { title, startTime, endTime } = values || {};
    if (!title?.trim() || !startTime || !endTime) {
      return this.createError({
        path: 'errors',
        message: 'Please fill all the mandatory fields.',
      });
    }
    if (startTime >= endTime) {
      return this.createError({
        path: 'errors',
        message: 'End time must be after start time',
      });
    }

    const clientSelected =
      Array.isArray(values.client) && values.client.length > 0;
    const staffSelected =
      Array.isArray(values.staffName) && values.staffName.length > 0;
    if (!clientSelected && !staffSelected) {
      return this.createError({
        path: 'errors',
        message:
          'Please select at least staff or client to create an appointment',
      });
    }

    return true;
  });

export const cancelReasonSchema = Yup.object().shape({
  reason: Yup.string().required('Reason is Reqired'),
});

export const appointmentInfoBaseSchema = Yup.object().shape({
  title: spaceCheck.required('Appointment title is required.'),
  startTime: Yup.date()
    .typeError('Valid start time is required')
    .required('Valid start time is required'),
  endTime: Yup.date()
    .typeError('Valid end time is required')
    .required('Valid end time is required')
    .test(
      'is-greater',
      'End time must be later than start time',
      function (value) {
        const { startTime } = this.parent;
        if (!startTime || !value) return true;
        return new Date(value).getTime() > new Date(startTime).getTime();
      },
    ),
  staffName: Yup.array(),
  isRecurring: Yup.boolean(),

  recurrenceInterval: Yup.number().when('isRecurring', {
    is: true,
    then: (schema) =>
      schema
        .typeError('Must be a number')
        .required('Interval is required')
        .min(1, 'Minimum value is 1'),
    otherwise: (schema) => schema.notRequired(),
  }),

  recurrenceFrequency: Yup.string().when('isRecurring', {
    is: true,
    then: (schema) => schema.required('Please select frequency'),
    otherwise: (schema) => schema.notRequired(),
  }),

  recurrenceDays: Yup.array()
    .of(Yup.string())
    .when(['isRecurring', 'recurrenceFrequency'], {
      is: (isRecurring, frequency) => isRecurring && frequency === 'weekly',
      then: (schema) => schema.min(1, 'Select at least one day'),
      otherwise: (schema) => schema.notRequired(),
    }),

  monthlyOption: Yup.string().when(['isRecurring', 'recurrenceFrequency'], {
    is: (isRecurring, frequency) => isRecurring && frequency === 'monthly',
    then: (schema) => schema.required('Choose monthly option'),
    otherwise: (schema) => schema.notRequired(),
  }),

  bymonthday: Yup.number().when(
    ['isRecurring', 'recurrenceFrequency', 'monthlyOption'],
    {
      is: (isRecurring, recurrenceFrequency, monthlyOption) =>
        isRecurring &&
        recurrenceFrequency === 'monthly' &&
        monthlyOption === 'day',
      then: (schema) =>
        schema
          .typeError('Enter a valid number')
          .required('Date is Required')
          .min(1, 'Min is 1')
          .max(31, 'Max is 31'),
      otherwise: (schema) => schema.notRequired(),
    },
  ),

  bysetpos: Yup.string().when(
    ['isRecurring', 'recurrenceFrequency', 'monthlyOption'],
    {
      is: (isRecurring, recurrenceFrequency, monthlyOption) =>
        isRecurring &&
        recurrenceFrequency === 'monthly' &&
        monthlyOption === 'weekday',
      then: (schema) => schema.required('Select week'),
      otherwise: (schema) => schema.notRequired(),
    },
  ),

  byweekday: Yup.string().when(
    ['isRecurring', 'recurrenceFrequency', 'monthlyOption'],
    {
      is: (isRecurring, recurrenceFrequency, monthlyOption) =>
        isRecurring &&
        recurrenceFrequency === 'monthly' &&
        monthlyOption === 'weekday',
      then: (schema) => schema.required('Select weekday'),
      otherwise: (schema) => schema.notRequired(),
    },
  ),

  endCondition: Yup.string().when('isRecurring', {
    is: true,
    then: (schema) => schema.required('please select one'),
    otherwise: (schema) => schema.notRequired(),
  }),

  recurrenceEndDate: Yup.string().when(['isRecurring', 'endCondition'], {
    is: (isRecurring, endCondition) => isRecurring && endCondition === 'until',
    then: (schema) =>
      schema
        .typeError('Please Select the End Date')
        .required('Please Select the End Date'),
    otherwise: (schema) => schema.notRequired(),
  }),

  recurrenceCount: Yup.number().when(['isRecurring', 'endCondition'], {
    is: (isRecurring, endCondition) => isRecurring && endCondition === 'count',
    then: (schema) =>
      schema
        .typeError('Must be a number')
        .required('Please enter how many times to repeat')
        .min(1, 'Must repeat at least once')
        .max(365, 'Cannot repeat more than 365 times'),
    otherwise: (schema) => schema.notRequired(),
  }),
});

export const clientVerificationSchema = Yup.object({
  clientId: Yup.string().required('Client ID is required'),
  clientName: Yup.string().required('Client name is required'),
  isNoShow: Yup.boolean().required('No show status is required'),
});

export const staffVerificationSchema = Yup.object({
  staffId: Yup.string().required('Staff ID is required'),
  staffName: Yup.string().required('Staff name is required'),
  isCompleted: Yup.boolean()
    .required('Completion status is required')
    .test(
      'not-future-completed',
      'Future appointments are not allowed to be completed',
      function (isCompleted) {
        if (!isCompleted) return true;
        const { startTime } = this.parent;
        if (!startTime) return true;
        const start = new Date(startTime);
        const today = new Date();
        start.setHours(0, 0, 0, 0);
        today.setHours(0, 0, 0, 0);
        return start.getTime() <= today.getTime();
      },
    ),
  earningCode: Yup.string().required('Earning code is required'),
  startTime: Yup.string().required('From date is required'),
  endTime: Yup.string()
    .required('End time is required')
    .test(
      'is-greater',
      'End time must be later than start time',
      function (value) {
        const { startTime } = this.parent;
        if (!startTime || !value) return true;
        return new Date(value).getTime() > new Date(startTime).getTime();
      },
    ),
  // ✅ NEW: signature validation
  signature: Yup.string().when(['signatureIsRequired'], {
    is: (signatureIsRequired: boolean) => signatureIsRequired,
    then: (schema) =>
      schema
        .required('Signature is required to complete the appointment')
        .test(
          'valid-signature',
          'Signature is required to complete the appointment',
          (value) => !!value && value.trim() !== '',
        ),
    otherwise: (schema) => schema.nullable(),
  }),

  // optional: make sure form has this flag
  signatureIsRequired: Yup.boolean().default(false),
});

export const verificationSchema = Yup.object({
  clientVerifications: Yup.array()
    .of(clientVerificationSchema)
    .test(
      'client-verification-required',
      'At least one client verification is required',
      function (value) {
        if (Array.isArray(value) && value.length === 0) return true;
        return Array.isArray(value) ? value.length > 0 : true;
      },
    ),

  staffVerifications: Yup.array()
    .of(staffVerificationSchema)
    .test(
      'staff-verification-required',
      'At least one staff verification is required',
      function (value) {
        if (Array.isArray(value) && value.length === 0) return true;
        return Array.isArray(value) ? value.length > 0 : true;
      },
    ),
});
