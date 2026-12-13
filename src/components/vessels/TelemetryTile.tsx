import React from 'react';
import { Flame, Snowflake } from 'lucide-react';
import { AlarmRecord } from '../../data/alarms';
import { SUGAR_VESSEL_CONFIG } from '../../data/thresholds';
import { VesselData } from '../../data/vessels';
import { formatDurationHMS } from '../../services/monitoring/monitoringAdapter';
import { AlarmIndicator } from './AlarmIndicator';
import { VesselStatusIndicator } from './VesselStatusIndicator';

interface TelemetryTileProps {
  vessel: VesselData;
  activeAlarms: AlarmRecord[];
  expanded?: boolean;
  compact?: boolean;
}

export const TelemetryTile: React.FC<TelemetryTileProps> = ({
  vessel,
  activeAlarms,
  expanded = false,
  compact = false,
}) => {
  const primaryAlarm = activeAlarms.find(
    (a) =>
      a.lifecycleState === 'active_unack' || a.lifecycleState === 'active_ack'
  );

  const hasRpmAlarm = activeAlarms.some(
    (a) =>
      (a.lifecycleState === 'active_unack' || a.lifecycleState === 'active_ack') &&
      (a.alarmType === 'RPM LOW' || a.alarmType === 'RPM HIGH')
  );
  const hasTempAlarm = activeAlarms.some(
    (a) =>
      (a.lifecycleState === 'active_unack' || a.lifecycleState === 'active_ack') &&
      (a.alarmType === 'TEMPERATURE LOW' || a.alarmType === 'TEMPERATURE HIGH')
  );
  const hasMixAlarm = activeAlarms.some(
    (a) =>
      (a.lifecycleState === 'active_unack' || a.lifecycleState === 'active_ack') &&
      a.alarmType === 'MIXING TIME DEVIATION'
  );

  const isAlarmState = vessel.commOk && vessel.status === 'alarm';
  const isRunningState = vessel.commOk && vessel.runState === 'running';

  const topBarColor = !vessel.commOk
    ? 'bg-[#737F8C]'
    : isAlarmState
      ? 'bg-[#C54B4B]'
      : isRunningState
        ? 'bg-[#22997A]'
        : 'bg-[#94A3B8]';

  const surfaceTint = !vessel.commOk
    ? 'bg-[#F7F9FB]'
    : isAlarmState
      ? 'bg-[#FFF9F9]'
      : vessel.runState === 'idle'
        ? 'bg-[#F9FBFD]'
        : 'bg-white';

  const hasTemperature =
    vessel.category === 'manufacturing' ||
    vessel.category === 'service' ||
    vessel.category === 'sugar';

  const subtitle =
    vessel.category === 'storage'
      ? `Storage Vessel ${parseInt(vessel.tag.replace(/\D/g, ''), 10)}`
      : vessel.category === 'manufacturing'
        ? `Suite ${vessel.suiteNumber} Manufacturing`
        : vessel.category === 'service'
          ? `Suite ${vessel.suiteNumber} Service`
          : 'Sugar Preparation';

  const rpmColor = !vessel.commOk
    ? 'text-[#737F8C]'
    : hasRpmAlarm
      ? 'text-[#C54B4B]'
      : vessel.runState === 'idle'
        ? 'text-[#64748B]'
        : 'text-[#183B56]';

  const tempColor = !vessel.commOk
    ? 'text-[#737F8C]'
    : hasTempAlarm
      ? 'text-[#C54B4B]'
      : vessel.runState === 'idle'
        ? 'text-[#64748B]'
        : 'text-[#183B56]';

  const mixColor = !vessel.commOk
    ? 'text-[#737F8C]'
    : hasMixAlarm
      ? 'text-[#C54B4B]'
      : vessel.runState === 'idle'
        ? 'text-[#64748B]'
        : 'text-[#183B56]';

  const hasFault = Boolean(primaryAlarm || !vessel.commOk);
  const padX = compact ? 'px-3' : 'px-3.5';
  const valueSize = expanded ? 'text-[1.08rem]' : 'text-[1.02rem]';

  return (
    <article
      className={`flex flex-col h-full min-h-0 overflow-hidden ${surfaceTint}`}
    >
      {/* Sleek top status hairline */}
      <div className={`h-[2.5px] w-full shrink-0 ${topBarColor}`} />

      {/* Unified Column Header (shares light surface cleanly, no boxy header band) */}
      <div
        className={`flex flex-col gap-1 shrink-0 border-b border-[#EAF0F5] ${padX} pt-2.5 pb-2`}
      >
        <div className="flex items-center justify-between gap-2">
          <span
            className={`font-mono-tabular text-[0.8rem] font-extrabold tracking-tight leading-none ${
              isAlarmState ? 'text-[#9B2C2C]' : 'text-[#183B56]'
            }`}
          >
            {vessel.tag}
          </span>
          <VesselStatusIndicator
            status={vessel.status}
            runState={vessel.runState}
            commOk={vessel.commOk}
            compact
          />
        </div>
        <div
          className={`text-[0.7rem] font-medium leading-tight whitespace-nowrap ${
            isAlarmState ? 'text-[#A83232]' : 'text-[#5A6B79]'
          }`}
        >
          {subtitle}
        </div>
      </div>

      {/* Unified Horizontal Hairline KPI Rows */}
      <div
        className={`flex-1 min-h-0 flex flex-col justify-evenly divide-y divide-[#EEF2F6] ${padX}`}
      >
        {/* Speed */}
        <div
          className={`flex items-baseline justify-between gap-2 py-1.5 ${
            hasRpmAlarm ? '-mx-1.5 px-1.5 bg-[#FDF1F1]/80' : ''
          }`}
        >
          <span className="text-[0.63rem] font-semibold uppercase tracking-wider text-[#64748B] whitespace-nowrap">
            Speed
          </span>
          <div className="flex items-baseline gap-1 whitespace-nowrap">
            <span className={`font-mono-tabular ${valueSize} font-bold leading-none ${rpmColor}`}>
              {vessel.commOk && vessel.rpm !== null ? vessel.rpm : '---'}
            </span>
            <span
              className={`text-[0.65rem] font-semibold ${
                hasRpmAlarm ? 'text-[#C54B4B]' : 'text-[#64748B]'
              }`}
            >
              RPM
            </span>
          </div>
        </div>

        {/* Temperature (Service / Manufacturing / Sugar) */}
        {hasTemperature && (
          <div
            className={`flex items-baseline justify-between gap-2 py-1.5 ${
              hasTempAlarm ? '-mx-1.5 px-1.5 bg-[#FDF1F1]/80' : ''
            }`}
          >
            <div className="flex items-center gap-1.5 whitespace-nowrap">
              <span className="text-[0.63rem] font-semibold uppercase tracking-wider text-[#64748B]">
                Temp
              </span>
              {vessel.commOk && vessel.thermalState === 'heating' && (
                <span className="inline-flex items-center gap-0.5 text-[0.58rem] font-bold tracking-wide text-[#B45309]">
                  <Flame className="w-2.5 h-2.5" /> HEAT
                </span>
              )}
              {vessel.commOk && vessel.thermalState === 'cooling' && (
                <span className="inline-flex items-center gap-0.5 text-[0.58rem] font-bold tracking-wide text-[#0369A1]">
                  <Snowflake className="w-2.5 h-2.5" /> COOL
                </span>
              )}
            </div>
            <div className="flex items-baseline gap-0.5 whitespace-nowrap">
              <span className={`font-mono-tabular ${valueSize} font-bold leading-none ${tempColor}`}>
                {vessel.commOk && vessel.temperatureC !== null
                  ? vessel.temperatureC.toFixed(1)
                  : '---'}
              </span>
              <span
                className={`text-[0.65rem] font-semibold ${
                  hasTempAlarm ? 'text-[#C54B4B]' : 'text-[#64748B]'
                }`}
              >
                °C
              </span>
            </div>
          </div>
        )}

        {/* Mixing Time */}
        <div
          className={`flex items-baseline justify-between gap-2 py-1.5 ${
            hasMixAlarm ? '-mx-1.5 px-1.5 bg-[#FDF1F1]/80' : ''
          }`}
        >
          <span className="text-[0.63rem] font-semibold uppercase tracking-wider text-[#64748B] whitespace-nowrap">
            {hasTemperature ? 'Mixing Time' : 'Mix Time'}
          </span>
          <span className={`font-mono-tabular text-[0.94rem] font-bold leading-none whitespace-nowrap ${mixColor}`}>
            {vessel.commOk ? formatDurationHMS(vessel.mixingTimeSec) : '--:--:--'}
          </span>
        </div>

        {/* Drive Load (Sugar Preparation Vessel only) */}
        {vessel.category === 'sugar' && (
          <div className="flex items-baseline justify-between gap-2 py-1.5">
            <span className="text-[0.63rem] font-semibold uppercase tracking-wider text-[#64748B] whitespace-nowrap">
              Drive Load
            </span>
            <div className="flex items-baseline gap-0.5 whitespace-nowrap">
              <span className="font-mono-tabular text-[0.94rem] font-bold leading-none text-[#183B56]">
                {vessel.commOk &&
                vessel.secondaryValue !== null &&
                vessel.secondaryValue !== undefined
                  ? vessel.secondaryValue
                  : '---'}
              </span>
              <span className="text-[0.65rem] font-semibold text-[#64748B]">
                {SUGAR_VESSEL_CONFIG.secondaryParameterUnit}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Sleek Integrated Bottom Status Edge */}
      <div className="shrink-0">
        {hasFault ? (
          <AlarmIndicator
            alarmType={primaryAlarm?.alarmType}
            commOk={vessel.commOk}
            compact={compact}
          />
        ) : (
          <div
            className={`flex items-center justify-between text-[0.64rem] font-bold uppercase tracking-wider ${padX} py-1.5 ${
              vessel.runState === 'running'
                ? 'bg-[#E7F4EF] text-[#1D6B58]'
                : 'bg-[#F0F4F8] text-[#5A6B79]'
            }`}
          >
            <span className="whitespace-nowrap">
              {vessel.runState === 'running' ? 'In Limits' : 'Standby'}
            </span>
            <span className="font-mono-tabular text-[0.62rem] opacity-85 whitespace-nowrap">
              {vessel.runState === 'running' ? 'RUN' : 'STOPPED'}
            </span>
          </div>
        )}
      </div>
    </article>
  );
};
