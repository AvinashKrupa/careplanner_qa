import { CloseIcon } from '@nds/icon-library';
import { appointmentTypes } from './constants';
import { usePermissions } from '@/pages/Calendar/contextProvider/PermissionProvider';
import { Permissions } from '@/lib/permissions';

interface AppointmentTypeDialogProps {
  appointmentType: string | null;
  setAppointmentType: (type: string | null) => void;
  onClose?: () => void;
}

export default function AppointmentTypeDialog({
  appointmentType,
  setAppointmentType,
  onClose,
}: AppointmentTypeDialogProps): JSX.Element {
  const { hasPermission } = usePermissions();

  const canService =
    hasPermission(Permissions.CREATE_SERVICE_APPOINTMENT) ||
    hasPermission(Permissions.OTHER_CREATE_SERVICE_APPOINTMENT);

  const canBreakTime =
    hasPermission(Permissions.CREATE_BREAKTIME_APPOINTMENT) ||
    hasPermission(Permissions.OTHER_CREATE_BREAKTIME_APPOINTMENT);

  const canDriveTime =
    hasPermission(Permissions.CREATE_DRIVETIME_APPOINTMENT) ||
    hasPermission(Permissions.OTHER_CREATE_DRIVETIME_APPOINTMENT);
  // FILTER TYPES
  const filteredTypes = appointmentTypes.filter((type) => {
    if (type.value === 'Unavailable') return true;

    if (type.value === 'Service' && canService) return true;

    if (type.value === 'Break Time' && canBreakTime) return true;

    if (type.value === 'Drive Time' && canDriveTime) return true;

    return false;
  });

  const handleSelect = (type: string, active: boolean): void => {
    if (!active) return;
    setAppointmentType(type);
  };

  return (
    <div className="w-full">
      <div className="flex justify-between items-center w-full p-4 py-2">
        <h2 className="text-lg font-bold">Create New Appointment</h2>
        <button className="" onClick={onClose} aria-label="Close">
          <CloseIcon
            color="var(--color-cpl-primary-greyish-blue)"
            height={'32px'}
            width={'32px'}
          />
        </button>
      </div>
      <div className="border-t border-cpl-secondary-light-grey p-6">
        <p className="text-base font-medium text-center pb-6">
          Choose Appointment Type
        </p>

        <div className="flex flex-wrap gap-4 justify-center w-full">
          {filteredTypes.map(({ label, value, active, bg, border }) => (
            <button
              key={value}
              onClick={() => handleSelect(value, active)}
              className={`p-5 border rounded-[4px] text-center text-sm font-medium transition-all w-full max-w-[202px] ${bg} ${border} ${
                value === appointmentType ? 'border-blue-500 bg-blue-100' : ''
              } ${!active && 'opacity-50 cursor-not-allowed'}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
