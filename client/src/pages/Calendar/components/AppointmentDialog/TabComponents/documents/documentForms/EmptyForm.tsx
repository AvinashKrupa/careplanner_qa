import { FC } from 'react';
import { DocumentIcon } from '@nds/icon-library';

export const EmptyForm: FC<{ loading: boolean }> = ({ loading }) => {
  return (
    <div
      className={`flex flex-col items-center justify-center h-full text-center p-8 ${loading ? 'opacity-50' : ''}`}
    >
      <div className="mb-4 flex items-center justify-center bg-cpl-form-icon-bg w-[72px] h-[72px] rounded-full">
        <DocumentIcon
          width={40}
          height={40}
          color="var(--color-cpl-text-medium-dark)"
        />
      </div>
      <h3 className="text-sm font-medium text-cpl-text-dark mb-2">
        No form selected yet
      </h3>
      <p className="text-xs text-cpl-text-medium-dark font-medium">
        Please select the form from the left section
      </p>
    </div>
  );
};
