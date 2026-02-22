/* eslint-disable max-lines-per-function */
import { ReactElement, useEffect, useState } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { OptimizedInput } from '../../AppointmentComponents';
import {
  calculateCharge,
  calculateUnits,
  convertUnitSizeToMinutes,
  getMinutesDifference,
} from './utils';
import { UserIcon, BillingPreviewIcon } from '@nds/icon-library';
import {
  getModifierCodeList,
  getPlaceOfServiceList,
  getRenderingProviderList,
  getServiceFacilityList,
  DropdownOption,
} from '@/pages/Calendar/services/billingService';
import { FormSelect } from '@/components/common/FormSelect';
import { usePermissions } from '@/pages/Calendar/contextProvider/PermissionProvider';
import { Permissions } from '@/lib/permissions';

interface BillingClientCardProps {
  clientAuth: {
    clientId: string;
    clientName: string;
    authorization: unknown;
  };
  index: number;
  mode?: 'create' | 'edit';
}

export function BillingClientCard({
  clientAuth,
  index,
  mode,
}: BillingClientCardProps): ReactElement {
  const { clientId, clientName, authorization } = clientAuth;
  const {
    getValues,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext();

  // Get payer info from authorization
  const payerServiceRateInfo = authorization?.payerServiceRateInfo?.[0];
  const payerType = authorization?.payerType;
  const isInsurance = payerType === 'Insurance';

  const [placeOfServiceOptions, setPlaceOfServiceOptions] = useState<
    DropdownOption[]
  >([]);
  const [serviceFacilityOptions, setServiceFacilityOptions] = useState<
    DropdownOption[]
  >([]);
  const [renderingProviderOptions, setRenderingProviderOptions] = useState<
    DropdownOption[]
  >([]);
  const [modifierOptions, setModifierOptions] = useState<DropdownOption[]>([]);

  const { hasPermission } = usePermissions();

  const canViewFinancials = hasPermission(Permissions.BILLING_FINANCIALS);
  // const hideFinancials = isNoAccess(Permissions.BILLING_FINANCIALS);

  const fieldPrefix = `billing.clients.${index}`;
  // Watch billing fields for this client
  const billingMinutes = watch(`${fieldPrefix}.billingMinutes`) || 0;
  const units = watch(`${fieldPrefix}.units`) || 0;
  const rate = watch(`${fieldPrefix}.rate`) || 0;

  // Auto-populate from authorization on mount (only if fields are empty)
  useEffect(() => {
    const existingClientId = watch(`${fieldPrefix}.clientId`);

    if (!existingClientId && authorization) {
      setValue(`${fieldPrefix}.clientId`, clientId, { shouldDirty: false });
      setValue(`${fieldPrefix}.payerId`, authorization.payerId, {
        shouldDirty: false,
      });
      setValue(`${fieldPrefix}.payerName`, authorization.payerName || '', {
        shouldDirty: false,
      });
      setValue(`${fieldPrefix}.payerType`, payerType || '', {
        shouldDirty: false,
      });
    }
  }, []);

  useEffect(() => {
    const fetchDropdownData = async (): Promise<void> => {
      const [
        placesOfService,
        serviceFacilities,
        renderingProviders,
        modifiers,
      ] = await Promise.all([
        getPlaceOfServiceList(),
        getServiceFacilityList(),
        getRenderingProviderList(),
        getModifierCodeList(),
      ]);

      setPlaceOfServiceOptions(placesOfService);
      setServiceFacilityOptions(serviceFacilities);
      setRenderingProviderOptions(renderingProviders);
      setModifierOptions(modifiers);
    };

    fetchDropdownData();
  }, []);

  useEffect(() => {
    if (!authorization || !payerServiceRateInfo) return;

    setValue(
      `${fieldPrefix}.billingCode`,
      payerServiceRateInfo.payerBillingCode || '',
    );

    setValue(`${fieldPrefix}.rate`, payerServiceRateInfo.payerRate || 0);

    setValue(
      `${fieldPrefix}.unitSize`,
      payerServiceRateInfo.payerUnitSize || 'Hour',
    );
  }, [authorization?.clientAuthorizationId]);

  const startTime = getValues('appointmentInfo.startTime');
  const endTime = getValues('appointmentInfo.endTime');

  useEffect(() => {
    if (!!billingMinutes) return;
    if (!startTime || !endTime) return;

    if (mode === 'create') {
      const minutes = getMinutesDifference(startTime, endTime);

      setValue(`${fieldPrefix}.billingMinutes`, minutes, {
        // shouldDirty: true,
        shouldValidate: true,
      });
    }
  }, [startTime, endTime, fieldPrefix]);

  // Auto-calculate units from billing minutes
  useEffect(() => {
    if (billingMinutes && payerServiceRateInfo?.payerUnitSize) {
      const unitSizeInMinutes = convertUnitSizeToMinutes(
        payerServiceRateInfo.payerUnitSize,
      );
      const calculatedUnits = calculateUnits(billingMinutes, unitSizeInMinutes);
      setValue(`${fieldPrefix}.units`, calculatedUnits);
    }
  }, [billingMinutes, payerServiceRateInfo?.payerUnitSize, fieldPrefix]);

  // Auto-calculate charge
  useEffect(() => {
    const charge = calculateCharge(units, rate);
    setValue(`${fieldPrefix}.charge`, charge);
  }, [units, rate, fieldPrefix]);

  // Unified Layout for Both Insurance and Non-Insurance
  return (
    <div className="bg-white rounded-[4px] border border-cpl-secondary-light-grey w-full max-w-[765px]">
      {/* Header - Client Name */}
      <div className="flex items-center justify-between bg-cpl-secondary-grey-light h-[56px] px-4">
        <div className="flex items-center gap-2">
          <UserIcon
            width={16}
            height={16}
            color="var(--color-cpl-text-medium-dark)"
          />
          <span className="text-sm font-semibold text-cpl-text-dark">
            {clientName}
          </span>
        </div>
      </div>

      {/* Body - Fields Container */}
      <div className="flex gap-2 p-4">
        {/* Left Side - Input Fields */}
        <div className="flex-1 bg-white border border-cpl-secondary-light-grey rounded-[6px] p-4">
          {/* Row 1: Billing Minutes, Units, Billing Code */}
          <div
            className={`grid ${!canViewFinancials && !isInsurance ? 'grid-cols-4' : 'grid-cols-3'} gap-3 mb-2`}
          >
            <Controller
              name={`${fieldPrefix}.billingMinutes`}
              control={control}
              rules={{
                required: 'Billing minutes is required',
                min: {
                  value: 0,
                  message: 'Billing minutes cannot be negative',
                },
                max: {
                  value: 9999,
                  message: 'Maximum allowed value is 9999',
                },
                validate: (value) =>
                  /^\d+$/.test(String(value)) ||
                  'Only numeric values are allowed',
              }}
              render={({ field }) => (
                <OptimizedInput
                  label="Billing Minutes"
                  id={`${fieldPrefix}-billingMinutes`}
                  placeholder="60"
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  // className="text-cpl-text-dark font-medium text-xs bg-white border-cpl-secondary-light-grey"
                  error={errors?.billing?.clients?.[index]?.billingMinutes}
                  {...field}
                  onChange={(e) => {
                    let value = e.target.value;

                    // Remove everything except digits
                    value = value.replace(/\D/g, '');

                    // Limit to 4 digits
                    value = value.slice(0, 4);

                    // Convert to number & clamp range
                    const numericValue =
                      value === '' ? '' : Math.min(Number(value), 9999);

                    field.onChange(numericValue);
                  }}
                />
              )}
            />

            <Controller
              name={`${fieldPrefix}.units`}
              control={control}
              render={({ field }) => (
                <OptimizedInput
                  label="Units"
                  id={`${fieldPrefix}-units`}
                  placeholder="2"
                  type="number"
                  disabled
                  className="text-cpl-text-dark font-medium text-xs bg-cpl-input-bg cursor-not-allowed"
                  error={errors?.billing?.clients?.[index]?.units}
                  {...field}
                />
              )}
            />

            <Controller
              name={`${fieldPrefix}.billingCode`}
              control={control}
              render={({ field }) => (
                <OptimizedInput
                  label="Billing Code"
                  id={`${fieldPrefix}-billingCode`}
                  placeholder="97158"
                  disabled
                  className="text-cpl-text-dark font-medium text-xs bg-cpl-input-bg cursor-not-allowed"
                  error={errors?.billing?.clients?.[index]?.billingCode}
                  {...field}
                />
              )}
            />

            {/* Non-Insurance: Distance Field (Full Width) */}
            {!isInsurance && (
              <div className={canViewFinancials ? 'col-span-3' : 'col-span-1'}>
                <Controller
                  name={`${fieldPrefix}.distance`}
                  control={control}
                  render={({ field }) => (
                    <OptimizedInput
                      label="Distance"
                      id={`${fieldPrefix}-distance`}
                      placeholder="Enter distance"
                      type="text"
                      inputMode="numeric"
                      maxLength={9}
                      className="text-cpl-text-dark font-medium text-xs bg-white"
                      error={errors?.billing?.clients?.[index]?.distance}
                      {...field}
                      onChange={(e) => {
                        // Allow only digits
                        const value = e.target.value
                          .replace(/\D/g, '')
                          .slice(0, 9);
                        field.onChange(value);
                      }}
                    />
                  )}
                />
              </div>
            )}
          </div>

          {/* Row 2: Distance (Only for Non-Insurance) OR Insurance-specific fields */}

          {/* // Insurance: Additional Fields Row */}
          {isInsurance && (
            <>
              {/* Row 2: Place of Service, Service Facility, Rendering Provider */}
              <div className="grid grid-cols-3 gap-3 mb-2">
                <Controller
                  name={`${fieldPrefix}.placeOfService`}
                  control={control}
                  render={({ field }) => (
                    <FormSelect
                      label="Place of Service"
                      value={field.value ?? undefined}
                      onChange={field.onChange}
                      options={placeOfServiceOptions}
                    />
                  )}
                />
                <Controller
                  name={`${fieldPrefix}.serviceFacility`}
                  control={control}
                  render={({ field }) => (
                    <FormSelect
                      label="Service Facility"
                      value={field.value ?? undefined}
                      onChange={field.onChange}
                      options={serviceFacilityOptions}
                    />
                  )}
                />
                <Controller
                  name={`${fieldPrefix}.renderingProvider`}
                  control={control}
                  render={({ field }) => (
                    <FormSelect
                      label="Rendering Provider"
                      value={field.value ?? undefined}
                      onChange={field.onChange}
                      options={renderingProviderOptions}
                    />
                  )}
                />
              </div>

              {/* Row 3: Modifiers 1-4 */}
              <div className="grid grid-cols-4 gap-3">
                <Controller
                  name={`${fieldPrefix}.modifier1`}
                  control={control}
                  render={({ field }) => (
                    <FormSelect
                      label="Mod 1"
                      value={field.value ?? undefined}
                      onChange={field.onChange}
                      options={modifierOptions}
                    />
                  )}
                />

                <Controller
                  name={`${fieldPrefix}.modifier2`}
                  control={control}
                  render={({ field }) => (
                    <FormSelect
                      label="Mod 2"
                      value={field.value ?? undefined}
                      onChange={field.onChange}
                      options={modifierOptions}
                    />
                  )}
                />

                <Controller
                  name={`${fieldPrefix}.modifier3`}
                  control={control}
                  render={({ field }) => (
                    <FormSelect
                      label="Mod 3"
                      value={field.value ?? undefined}
                      onChange={field.onChange}
                      options={modifierOptions}
                    />
                  )}
                />

                <Controller
                  name={`${fieldPrefix}.modifier4`}
                  control={control}
                  render={({ field }) => (
                    <FormSelect
                      label="Mod 4"
                      value={field.value ?? undefined}
                      onChange={field.onChange}
                      options={modifierOptions}
                    />
                  )}
                />
              </div>
            </>
          )}
        </div>

        {/* Right Side - Billing Preview (Same for Both) */}
        {canViewFinancials && (
          <div className="w-[259px] rounded-[6px] border border-[#C5CAE9] bg-[#F5F7FE] p-4 flex flex-col">
            {/* Billing Preview Header */}
            <div className="flex items-center gap-2 mb-4">
              <BillingPreviewIcon
                width={16}
                height={20}
                color="var(--cpl-primary-blue)"
              />
              <span className="text-sm font-semibold text-[#677AF6]">
                Billing Preview
              </span>
            </div>

            {/* Rate Per Unit - White Background Container */}
            <div className="bg-white border border-cpl-secondary-light-grey rounded-[6px] px-2 py-3 mb-3">
              <p className="text-xs text-cpl-text-medium-dark font-medium mb-1">
                Rate Per Unit
              </p>
              <p className="text-base font-semibold text-cpl-text-dark">
                {rate || 15}
              </p>
            </div>

            {/* Charge Button */}
            <div className="flex items-center justify-between bg-[#80BF72] rounded-[6px] px-3 py-1">
              <span className="text-xs font-medium text-white">Charge</span>
              <span className="text-lg font-semibold text-white">
                ${calculateCharge(units, rate).toFixed(2)}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
