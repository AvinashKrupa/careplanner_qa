import { FC } from 'react';

interface BillableToggleProps {
  billable: boolean;
  onChange: (value: boolean) => void;
}

export const BillableToggle: FC<BillableToggleProps> = ({
  billable,
  onChange,
}) => {
  return (
    <div className="mb-6 border-b border-gray-200 border-dotted pb-6">
      <div className="flex items-center justify-end">
        <button
          id="billable"
          onClick={() => onChange(!billable)}
          className={`relative inline-flex h-8 w-32 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cpl-primary-blue ${
            billable ? 'bg-cpl-primary-blue' : 'bg-cpl-secondary-grey-mediem'
          }`}
        >
          <span className="sr-only">Toggle billable</span>
          <span
            className={`absolute inset-0 flex items-center justify-center text-xs font-medium transition-colors ${
              billable ? 'text-white' : 'text-cpl-text-medium-dark'
            }`}
          >
            Billable
          </span>
          <span
            className={`inline-block h-6 w-6 transform rounded-full bg-white shadow transition-transform ${
              billable ? 'translate-x-24' : 'translate-x-1'
            }`}
          />
        </button>
      </div>
    </div>
  );
};
