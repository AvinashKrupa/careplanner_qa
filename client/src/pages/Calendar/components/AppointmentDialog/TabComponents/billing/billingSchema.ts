import * as Yup from 'yup';

export const billingClientSchema = Yup.object().shape({
  clientId: Yup.string(),
  payerName: Yup.string(),
  payerType: Yup.string(),
  billingMinutes: Yup.number().min(0, 'Billing minutes must be positive'),
  units: Yup.number().min(0, 'Units must be positive'),
  billingCode: Yup.string(),
  rate: Yup.number().min(0, 'Rate must be positive'),
  charge: Yup.number().min(0, 'Charge must be positive'),
  distance: Yup.string().matches(
    /^\d{0,9}$/,
    'Distance must be numeric and up to 9 digits',
  ),
  unitSize: Yup.string(),
  // Insurance-specific fields (handled by other developer)
  placeOfService: Yup.string(),
  serviceFacility: Yup.string(),
  renderingProvider: Yup.string(),
  modifier1: Yup.string(),
  modifier2: Yup.string(),
  modifier3: Yup.string(),
  modifier4: Yup.string(),
});

export const billingTabSchema = Yup.object().shape({
  clients: Yup.array().of(billingClientSchema),
});
