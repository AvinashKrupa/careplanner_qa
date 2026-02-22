import { ReactElement, useRef, useEffect } from 'react';
import SignatureCanvas from 'react-signature-canvas';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { SignatureValue } from '@/pages/Calendar/components/AppointmentDialog/types';
import { SignatureSvgrepoComIcon } from '@nds/icon-library';
import { ClockIcon } from 'lucide-react';

export interface SignatureFieldProps {
  id: string;
  label: string;
  required?: boolean;
  value?: SignatureValue | string;
  error?: string;
  className?: string;
  onChange?: (value: SignatureValue | undefined) => void;
  disabled?: boolean;
  showError?: boolean;
}

// normalize prop into a SignatureValue | undefined
const normalizeValue = (
  value?: SignatureValue | string,
): SignatureValue | undefined => {
  if (!value) return undefined;
  if (typeof value === 'string') {
    return {
      signedBy: '',
      signature: value,
      timestamp: '',
    };
  }
  return value;
};

const SignatureField = ({
  id,
  label,
  required,
  value,
  error,
  className,
  onChange,
  disabled,
  showError = false, 
}: SignatureFieldProps): ReactElement => {
  const sigValue = normalizeValue(value);

  const sigRef = useRef<SignatureCanvas | null>(null);
  const isDrawingRef = useRef(false);
  const hasUserClearedRef = useRef(false);

  useEffect(() => {
    if (!sigRef.current) return;

    // Never touch canvas while drawing
    if (isDrawingRef.current) return;

    // After user clears, NEVER rehydrate old signature
    if (hasUserClearedRef.current && sigValue?.signature) {
      return;
    }

    if (sigValue?.signature) {
      try {
        sigRef.current.fromDataURL(sigValue.signature);
      } catch {
        // ignore invalid
      }
    } else {
      sigRef.current.clear();
    }
  }, [sigValue?.signature]);

  const handleEnd = (): void => {
    if (!sigRef.current) return;
    try {
      const dataUrl = sigRef.current.getCanvas().toDataURL('image/png');

      const now = new Date();

      const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);

      const hours24 = now.getHours();
      const hours12 = hours24 % 12 || 12; // converts 0 → 12
      const amPm = hours24 >= 12 ? 'PM' : 'AM';

      const timestamp = `${pad(now.getDate())}/${pad(
        now.getMonth() + 1,
      )}/${now.getFullYear()} ${pad(hours12)}:${pad(now.getMinutes())} ${amPm}`;

      onChange?.({
        signedBy: 'Sam', // todo: get current staff name
        signature: dataUrl,
        timestamp,
      });
    } catch {
      onChange?.(undefined);
    }
  };

  const handleClear = (): void => {
    hasUserClearedRef.current = true;
    sigRef.current?.clear();
    onChange?.(undefined);
  };
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <Label
          htmlFor={id}
          className="!font-medium text-xs !text-cpl-text-medium-dark"
        >
          {label}
          {required && <span className="text-cpl-error-secondary">*</span>}
        </Label>
        <button
          type="button"
          className="text-[10px] font-medium text-cpl-text-medium-dark"
          onClick={handleClear}
        >
          Clear
        </button>
      </div>

      {/* Signature canvas only */}
      <div
        className={cn(
          'h-[70px] rounded-[4px] border bg-white',
          error
            ? 'border-cpl-error-secondary'
            : 'border-cpl-secondary-light-grey',
          className,
        )}
      >
        <SignatureCanvas
          ref={sigRef}
          penColor={disabled ? 'transparent' : 'black'}
          backgroundColor="#fff"
          onBegin={() => {
            isDrawingRef.current = true;
          }}
          onEnd={() => {
            isDrawingRef.current = false;
            handleEnd();
          }}
          canvasProps={{
            id,
            height: 70,
            className: cn(
              'w-full h-full rounded-[4px]',
              disabled && 'opacity-60 cursor-not-allowed',
            ),
          }}
          disabled={disabled}
        />
      </div>

      {/* Metadata OUTSIDE the canvas box */}
      {(sigValue?.signedBy || sigValue?.timestamp) && (
        <div className="mt-1 text-[10px] flex justify-between items-center text-cpl-text-medium-dark">
          {sigValue?.signedBy && (
            <div className="flex items-center gap-1 mr-2">
              <SignatureSvgrepoComIcon
                width={16}
                height={16}
                className="text-cpl-text-dark font-medium"
              />
              <span className="text-cpl-text-dark font-medium">
                {sigValue.signedBy}
              </span>
            </div>
          )}

          {sigValue?.timestamp && (
            <div className="flex items-center gap-1">
              <ClockIcon
                width={10}
                height={10}
                className="text-cpl-text-dark font-medium"
              />
              <span className="text-cpl-text-dark font-medium">
                {sigValue.timestamp}
              </span>
            </div>
          )}
        </div>
      )}

      {error && showError && (
        <p className="mt-1 text-[10px] text-cpl-error-secondary">{error}</p>
      )}
    </div>
  );
};

export default SignatureField;
