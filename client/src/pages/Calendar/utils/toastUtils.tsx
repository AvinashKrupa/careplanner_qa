import CustomToast from '@/components/common/CustomToast';
import { toast } from 'react-toastify';

export const showToast = (
  message: string,
  type: 'success' | 'error' = 'success',
): void => {
  toast(<CustomToast message={message} type={type} />, {
    position: 'top-right',
    autoClose: 2000,
    hideProgressBar: true,
    closeButton: false,
    draggable: true,
    className:
      '!p-0 !m-0 !rounded-[4px] !bg-transparent !w-fit !h-fit !min-h-fit',
  });
};
