import React from 'react';

interface AppointmentTitleProps {
  appointmentName: string;
  duration?: number;
  fontSize?: string | number;
  striked?: boolean;
}

const AppointmentTitle: React.FC<AppointmentTitleProps> = ({
  appointmentName,
  duration = 60,
  fontSize,
  striked,
}) => {
  if (!appointmentName) return null;

  let clampClass = '';
  if (duration <= 30) {
    clampClass = 'line-clamp-1';
  } else if (duration > 30) {
    clampClass = 'line-clamp-2';
  }

  return (
    <div
      className={
        duration >= 30
          ? 'text-[10px] items-center font-semibold overflow-hidden w-full'
          : 'overflow-hidden'
      }
    >
      <span
        className={`${clampClass} text-[${fontSize}] w-full break-all ${striked ? 'line-through' : ''}`}
      >
        {appointmentName || 'Untitled'}
      </span>
    </div>
  );
};

export default AppointmentTitle;
