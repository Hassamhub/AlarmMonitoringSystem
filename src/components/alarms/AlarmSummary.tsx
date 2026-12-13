import React from 'react';
import { AlarmRecord } from '../../data/alarms';

interface AlarmSummaryProps {
  alarms: AlarmRecord[];
}

export const AlarmSummary: React.FC<AlarmSummaryProps> = ({ alarms }) => {
  const activeCount = alarms.filter(
    (a) => a.lifecycleState === 'active_unack' || a.lifecycleState === 'active_ack'
  ).length;

  return (
    <div
      className={`flex items-center justify-between px-4 py-2 border-b border-[#DCE4E9] shrink-0 ${
        activeCount > 0 ? 'bg-[#FFF5F5]' : 'bg-[#F2FAF7]'
      }`}
    >
      <span className="text-[0.65rem] font-bold uppercase tracking-wider text-[#526577]">
        Current Live Alarms
      </span>
      <span
        className={`font-mono-tabular text-xl font-extrabold leading-none ${
          activeCount > 0 ? 'text-[#C54B4B]' : 'text-[#22997A]'
        }`}
      >
        {activeCount}
      </span>
    </div>
  );
};
