import React from 'react';
import { AlarmLifecycleState } from '../../data/alarms';

interface AlarmStatusProps {
  lifecycleState: AlarmLifecycleState;
}

export const AlarmStatus: React.FC<AlarmStatusProps> = ({ lifecycleState }) => {
  switch (lifecycleState) {
    case 'active_unack':
    case 'active_ack':
      return (
        <span className="font-mono-tabular text-[0.65rem] font-extrabold tracking-wider uppercase text-[#B82828]">
          ACTIVE
        </span>
      );
    case 'recovered_unack':
      return (
        <span className="font-mono-tabular text-[0.65rem] font-bold tracking-wider uppercase text-[#315F7D]">
          RECOVERED
        </span>
      );
    case 'cleared':
      return (
        <span className="font-mono-tabular text-[0.65rem] font-bold tracking-wider uppercase text-[#1F7A63]">
          CLEARED
        </span>
      );
  }
};
