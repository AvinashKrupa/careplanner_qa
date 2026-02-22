import { FC } from 'react';
import { InformationIcon } from '@nds/icon-library';

interface NeedToKnowSectionProps {
  messages: string[];
}

const NeedToKnowSection: FC<NeedToKnowSectionProps> = ({ messages }) => {
  if (!messages.length) return null;

  return (
    <div className="rounded border border-cpl-warning-border bg-cpl-warning-bg px-3 py-3 text-[13px] text-cpl-warning-text flex flex-col gap-2">
      <div className="flex items-center gap-2 font-semibold">
        <InformationIcon width={16} height={16} />
        <span>Need to know</span>
      </div>

      <ul className="list-disc pl-5 space-y-1 text-cpl-text-medium-dark">
        {messages.map((msg, idx) => (
          <li key={idx}>{msg}</li>
        ))}
      </ul>
    </div>
  );
};

export default NeedToKnowSection;
