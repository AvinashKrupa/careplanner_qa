import React from 'react';
import { Check } from 'lucide-react';
import { CloseIcon } from '@nds/icon-library';

interface CustomToastProps {
  type?: 'success' | 'error';
  message: string;
}

const CustomToast: React.FC<CustomToastProps> = ({
  type = 'success',
  message,
}) => {
  const isSuccess = type === 'success';

  const bgColor = isSuccess ? 'bg-cpl-non-service-bg' : 'bg-red-50';
  const textColor = isSuccess ? 'text-cpl-success' : 'text-red-800';
  const borderColor = isSuccess
    ? 'border-cpl-success'
    : 'border-cpl-error-red-500';
  const iconBg = isSuccess ? 'bg-cpl-success' : 'bg-cpl-error-red-500';
  const Icon = isSuccess ? Check : CloseIcon;

  return (
    <div
      className={`flex items-center gap-3 rounded-[4px] ${bgColor} border-b-4 ${borderColor} px-4 py-3 shadow-md`}
    >
      <div
        className={`flex items-center justify-center rounded-full ${iconBg} p-1`}
      >
        <Icon className="text-white w-4 h-4" />
      </div>
      <p className={`${textColor} text-sm font-semibold`}>{message}</p>
    </div>
  );
};

export default CustomToast;
