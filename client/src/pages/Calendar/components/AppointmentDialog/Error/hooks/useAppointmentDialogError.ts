import { useContext } from 'react';
import {
  AppointmentDialogErrorContext,
  DialogErrorContextValue,
} from '../context/AppointmentDialogErrorProvider';

export const useAppointmentDialogError = (): DialogErrorContextValue => {
  const ctx = useContext(AppointmentDialogErrorContext);
  if (!ctx)
    throw new Error(
      'useAppointmentDialogError must be used within AppointmentDialogErrorProvider',
    );
  return ctx;
};
