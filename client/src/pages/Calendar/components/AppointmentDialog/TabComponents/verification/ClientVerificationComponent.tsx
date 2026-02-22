import { memo, ReactElement, useContext, useEffect, useRef } from 'react';
import { Controller, FieldErrors, useFormContext } from 'react-hook-form';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import SignatureCanvas from 'react-signature-canvas';
import { TabsContext } from '@/components/ui/tabs';

interface ClientVerificationComponentProps {
  errors?: FieldErrors;
  namePrefix: string; // e.g. 'clientVerifications.0'
  showNoShow?: boolean;
}

const ClientVerificationComponent = ({
  namePrefix,
  showNoShow,
}: ClientVerificationComponentProps): ReactElement => {
  const { control, setValue, getValues } = useFormContext();
  const context = useContext(TabsContext);
  const { activeTab } = context;

  const existingSignature = getValues(`${namePrefix}.signature`);
  const isSignatureLoadedRef = useRef<boolean>(false);

  const clientSignPadRef = useRef<SignatureCanvas>(null);

  const handleSignatureEnd = (): void => {
    if (clientSignPadRef) {
      try {
        const dataUrl = clientSignPadRef.current
          ?.getCanvas()
          .toDataURL('image/png');
        setValue(`${namePrefix}.signature`, dataUrl, {
          shouldDirty: true,
          shouldValidate: true,
        });
      } catch (e) {
        setValue(`${namePrefix}.signature`, undefined, {
          shouldDirty: true,
          shouldValidate: true,
        });
        console.log(e);
      }
      const now = new Date();
      setValue(`${namePrefix}.locationDateTime`, now.toISOString(), {
        shouldDirty: true,
        shouldValidate: false,
      });
    }
  };

  const handleClearSignature = (): void => {
    clientSignPadRef.current?.clear();
    setValue(`${namePrefix}.signature`, undefined, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };
  // Load the existing signature when present and canvas is ready
  useEffect(() => {
    if (!existingSignature) {
      isSignatureLoadedRef.current = false;
      return;
    }

    let tries = 0;

    const tryLoadSignature = (): void => {
      if (clientSignPadRef.current && activeTab === 'verification') {
        try {
          setTimeout(() => {
            clientSignPadRef.current.fromDataURL(existingSignature);
          }, 30);

          isSignatureLoadedRef.current = true;
          return;
        } catch (error) {
          console.error('Failed to load signature:', error);
        }
      }

      // Retry until mounted (max 10 tries)
      if (tries < 10) {
        tries += 1;
        requestAnimationFrame(tryLoadSignature);
      }
    };

    requestAnimationFrame(tryLoadSignature);
  }, [existingSignature, activeTab]);

  return (
    <div className="">
      <div className="flex justify-between items-center mb-2">
        <h3 className="text-cpl-text-medium-dark font-medium text-xs">
          Signature
        </h3>
        <button
          className="text-cpl-text-medium-dark font-medium text-[10px] cursor-pointer"
          type="button"
          onClick={handleClearSignature}
        >
          Clear
        </button>
      </div>
      <div className="h-[70px] bg-white border rounded-[4px] border-cpl-secondary-light-grey">
        {activeTab === 'verification' ? (
          <SignatureCanvas
            penColor="black"
            canvasProps={{
              height: 70,
              className: 'w-full h-full rounded-[4px]',
            }}
            ref={clientSignPadRef}
            onEnd={handleSignatureEnd}
            backgroundColor="#fff"
          />
        ) : null}
      </div>
      {showNoShow && (
        <div className="mt-2">
          <Label
            className="!w-fit flex items-center gap-2 cursor-pointer text-xs !text-cpl-text-dark font-medium hover:!text-cpl-text-dark"
            htmlFor={`${namePrefix}.isNoShow`}
          >
            <Controller
              control={control}
              name={`${namePrefix}.isNoShow`}
              render={({ field }) => (
                <Checkbox
                  id={`${namePrefix}.isNoShow`}
                  checked={field.value || false}
                  onCheckedChange={field.onChange}
                  className="rounded-[4px] border-cpl-secondary-light-grey hover:ring-cpl-text-medium-dark focus:ring-0"
                />
              )}
            />
            No show
          </Label>
        </div>
      )}
    </div>
  );
};

export default memo(ClientVerificationComponent);
