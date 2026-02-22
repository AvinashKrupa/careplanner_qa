import React from "react";
import { CalendarX } from "lucide-react";
import { NoaccessschedulerIcon } from '@nds/icon-library'

const AccessDenied: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center w-full min-h-[calc(100vh-80px)] bg-[#F6F8FC]">
      <div className="flex items-center justify-center w-20 h-20 rounded-full bg-[#EDEFF4] mb-3">
         <NoaccessschedulerIcon width={32} height={32}/>
      </div>

      <h2 className="text-[16px] font-bold text-gray-800 mb-2">
        Access Denied!
      </h2>

      <p className="text-[#565C70] text-center text-[12px] max-w-md">
        It looks like you don’t have the required permissions to the scheduler.
        <br />
        Please contact your admin.
      </p>
    </div>
  );
};

export default AccessDenied;
