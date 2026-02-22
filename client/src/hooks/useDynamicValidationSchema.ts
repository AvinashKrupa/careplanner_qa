import { useMemo } from 'react';
import { buildYupSchemaFromFields } from '@/pages/Calendar/components/AppointmentDialog/TabComponents/documents/documentForms/buildYupSchemaFromFields';
import { DocumentFormField } from '@/pages/Calendar/components/AppointmentDialog/TabComponents/documents/documentForms/types';
import * as Yup from 'yup';

export const useDynamicValidationSchema = (
  fields: DocumentFormField[],
): Yup.ObjectSchema<unknown> => {
  return useMemo(() => buildYupSchemaFromFields(fields), [fields]);
};
