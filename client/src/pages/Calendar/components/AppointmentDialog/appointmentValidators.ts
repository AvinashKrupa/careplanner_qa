import * as Yup from 'yup';
import {
  appointmentInfoBaseSchema,
  schedulerSchema,
  verificationSchema,
} from './schema';
import { serviceAppointmentInfoSchema } from './TabComponents/appointmentInfo/serviceAppointmentInfo/serviceSchema';
import { breakTimeAppointmentInfoSchema } from './TabComponents/appointmentInfo/breakTimeAppointmentInfo/breakTimeSchema';
import { driveTimeAppointmentInfoSchema } from './TabComponents/appointmentInfo/driveTimeAppointmentInfo/driveTimeSchema';
import { unavailableAppointmentInfoSchema } from './TabComponents/appointmentInfo/unavailableAppointmentInfo/unavailableSchema';
import { getFieldsConfig } from '../AppointmentsForm/formConfig';
import { AppointmentCoreValidator, AppointmentFormValues } from './types';

type AppointmentCoreOptions = {
  isServiceFlow?: boolean; // when true → enforce client/service/auth rules
};

export type FieldsConfig = ReturnType<typeof getFieldsConfig>;

export const appointmentCoreValidator = ({
  isServiceFlow = false,
}: AppointmentCoreOptions = {}): AppointmentCoreValidator =>
  function (
    this: Yup.TestContext,
    values: AppointmentFormValues['appointmentInfo'],
  ): boolean {
    const { title, startTime, endTime } = values || {};

    const staff = Array.isArray(values?.staffName) ? values.staffName : [];
    const clients = Array.isArray(values?.client) ? values.client : [];
    const serviceId = values?.service?.trim() || '';
    const auths = Array.isArray(values?.clientAuthorizationIds)
      ? values.clientAuthorizationIds
      : [];

    const hasStaff = staff.length > 0;
    const hasClient = clients.length > 0;
    const hasService = !!serviceId;
    const hasAuth = auths.some((a) => a?.clientId && a?.clientName);

    const errors: Yup.ValidationError[] = [];

    const pushError = (path: string, message: string): void => {
      errors.push(
        new Yup.ValidationError(message, values, path, 'appointment-core'),
      );
    };

    /* ---------------- Title & time ---------------- */

    if (!title?.trim() || !startTime || !endTime) {
      pushError(`${this.path}.title`, 'Title is required.');
    } else if (new Date(startTime).getTime() >= new Date(endTime).getTime()) {
      pushError(`${this.path}.endTime`, 'End time must be after start time');
    }

    /* ---------------- Staff-only allowed always ---------------- */

    if (hasStaff && !hasClient && !hasService && !hasAuth) {
      if (errors.length) throw new Yup.ValidationError(errors);
      return true;
    }

    if (isServiceFlow) {
      if (!hasStaff && !hasClient) {
        pushError(`${this.path}.staffName`, 'Staff is required.');
        pushError(`${this.path}.client`, 'Client is required.');
      }

      if (hasClient) {
        if (!hasService) {
          pushError(`${this.path}.service`, 'Service is required');
        }
        if (!hasAuth) {
          pushError(
            `${this.path}.clientAuthorizationIds`,
            'Client Authorization is required.',
          );
        }
      }

      if (hasService) {
        if (!hasClient) {
          pushError(`${this.path}.client`, 'Client is required.');
        }
        if (!hasAuth) {
          pushError(
            `${this.path}.clientAuthorizationIds`,
            'Client authorization is required',
          );
        }
      }

      if (hasAuth) {
        if (!hasClient) {
          pushError(`${this.path}.client`, 'Client is required.');
        }
        if (!hasService) {
          pushError(`${this.path}.service`, 'Service is required.');
        }
      }
    }

    /* ---------------- Final throw ---------------- */

    if (errors.length) {
      throw new Yup.ValidationError(errors);
    }

    return true;
  };

export const withGenericTitleValidation = <T extends Yup.AnyObject>(
  schema: Yup.ObjectSchema<T>,
  isServiceFlow?: boolean,
): Yup.ObjectSchema<T> =>
  schema.test(
    'appointment-core',
    '',
    appointmentCoreValidator({ isServiceFlow }),
  );

export const getSchemaByAppointmentType = (
  type: string,
): Yup.Schema<unknown> => {
  switch (type) {
    case 'Service':
    case 'Non-Service':
      return withGenericTitleValidation(
        appointmentInfoBaseSchema.concat(serviceAppointmentInfoSchema),
        true,
      );

    case 'Break Time':
      return withGenericTitleValidation(
        appointmentInfoBaseSchema.concat(breakTimeAppointmentInfoSchema),
        false,
      );

    case 'Drive Time':
      return withGenericTitleValidation(
        appointmentInfoBaseSchema.concat(driveTimeAppointmentInfoSchema),
        false,
      );

    case 'Unavailable':
      return withGenericTitleValidation(
        appointmentInfoBaseSchema.concat(unavailableAppointmentInfoSchema),
        false,
      );

    default:
      return appointmentInfoBaseSchema;
  }
};

export const getValidationSchemas = (
  appointmentType: string,
  noterequired?: boolean,
  isCanceling?: boolean,
): Yup.ObjectSchema<unknown> => {
  let appointmentInfoSchema = getSchemaByAppointmentType(appointmentType);

  if (isCanceling && noterequired) {
    appointmentInfoSchema = appointmentInfoSchema.concat(
      Yup.object({
        notes: Yup.string().required(
          'Notes required for this cancellation status.',
        ),
        status: Yup.string().required('Status is required'),
      }),
    );
  } else if (noterequired) {
    appointmentInfoSchema = appointmentInfoSchema.concat(
      Yup.object({
        notes: Yup.string().required('Notes are required.'),
      }),
    );
  }

  return Yup.object({
    appointmentInfo: appointmentInfoSchema,
    verification: verificationSchema,
  });
};

export const createDynamicSchema = (config: FieldsConfig): Yup.Schema => {
  const schemaFields: Record<string, Yup.AnySchema> = {};

  Object.entries(config).forEach(([fieldName, fieldConfig]) => {
    if (fieldConfig.isVisible && fieldConfig.required) {
      // Get the corresponding validation from schedulerSchema if it exists
      const existingValidation = schedulerSchema.fields[fieldName];

      if (existingValidation) {
        schemaFields[fieldName] = existingValidation;
      } else {
        // Default validation for required fields
        schemaFields[fieldName] = Yup.string().required(
          `${fieldConfig.label} is required`,
        );
      }
    }
  });

  return Yup.object().shape(schemaFields);
};
