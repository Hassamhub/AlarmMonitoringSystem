import React from 'react';
import { AlarmRecord } from '../../data/alarms';
import { CONFIGURABLE_THRESHOLDS } from '../../data/thresholds';
import { VesselData } from '../../data/vessels';
import { formatDurationHMS } from '../../services/monitoring/monitoringAdapter';

interface VesselLiquidCrystalHudProps {
  vessel: VesselData;
  alarms: AlarmRecord[];
}

function getShortFaultLabel(alarmType?: string): string {
  if (!alarmType) return 'ALARM';
  const upper = alarmType.toUpperCase();
  if (upper.includes('TEMPERATURE HIGH')) return 'TEMP HIGH';
  if (upper.includes('TEMPERATURE LOW')) return 'TEMP LOW';
  if (upper.includes('RPM HIGH')) return 'RPM HIGH';
  if (upper.includes('RPM LOW')) return 'RPM LOW';
  if (upper.includes('MIXING TIME')) return 'MIX TIME DEV';
  if (upper.includes('COMM')) return 'COMM FAIL';
  return upper;
}

export const VesselLiquidCrystalHud: React.FC<VesselLiquidCrystalHudProps> = ({
  vessel,
  alarms,
}) => {
  const activeAlarms = alarms.filter(
    (a) =>
      a.vesselId === vessel.id &&
      (a.lifecycleState === 'active_unack' || a.lifecycleState === 'active_ack')
  );
  const primaryAlarm = activeAlarms[0];
  const limits = CONFIGURABLE_THRESHOLDS[vessel.category];

  const hasTemp =
    vessel.category === 'manufacturing' ||
    vessel.category === 'service' ||
    vessel.category === 'sugar';

  const isOffline = !vessel.commOk;
  const isAlarm = vessel.commOk && vessel.status === 'alarm';
  const isRunning = vessel.commOk && vessel.runState === 'running' && !isAlarm;

  const rpmBreach =
    isAlarm &&
    ((vessel.rpm !== null &&
      vessel.runState === 'running' &&
      (vessel.rpm < limits.rpmMin || vessel.rpm > limits.rpmMax)) ||
      activeAlarms.some((a) => a.alarmType.includes('RPM')));

  const tempBreach =
    isAlarm &&
    hasTemp &&
    ((vessel.temperatureC !== null &&
      limits.tempMin !== undefined &&
      limits.tempMax !== undefined &&
      (vessel.temperatureC < limits.tempMin || vessel.temperatureC > limits.tempMax)) ||
      activeAlarms.some((a) => a.alarmType.includes('Temperature')));

  const mixBreach =
    isAlarm &&
    ((vessel.mixingTimeSec !== null &&
      vessel.mixingTimeSec > limits.mixingTimeMaxSec) ||
      activeAlarms.some((a) => a.alarmType.includes('Mixing')));

  // Liquid-crystal surface styles (pure rgba layered glass gradients — zero backdrop-filter stalls on WebGL)
  const crystalShellClass = isAlarm
    ? 'bg-[linear-gradient(155deg,rgba(255,240,240,0.93)_0%,rgba(254,214,214,0.88)_60%,rgba(252,194,194,0.92)_100%)] border-[1.5px] border-[#DC2626] shadow-[0_0_18px_rgba(220,38,38,0.42),0_6px_16px_rgba(127,29,29,0.22),inset_0_1px_0_rgba(255,255,255,0.9)]'
    : isOffline
      ? 'bg-[linear-gradient(155deg,rgba(241,245,249,0.74)_0%,rgba(226,232,240,0.64)_100%)] border border-white/75 shadow-[0_4px_12px_rgba(15,38,58,0.12),inset_0_1px_0_rgba(255,255,255,0.85)]'
      : isRunning
        ? 'bg-[linear-gradient(155deg,rgba(255,255,255,0.82)_0%,rgba(232,245,253,0.68)_55%,rgba(216,236,250,0.76)_100%)] border border-white/90 shadow-[0_6px_18px_rgba(15,44,70,0.16),inset_0_1px_0_rgba(255,255,255,0.96)]'
        : 'bg-[linear-gradient(155deg,rgba(246,249,252,0.76)_0%,rgba(229,236,243,0.66)_100%)] border border-white/80 shadow-[0_4px_12px_rgba(15,38,58,0.11),inset_0_1px_0_rgba(255,255,255,0.88)]';

  const prismStripColor = isAlarm
    ? 'bg-[#DC2626]'
    : isOffline
      ? 'bg-[#64748B]'
      : isRunning
        ? 'bg-[#179976]'
        : 'bg-[#94A3B8]';

  const statusText = isAlarm
    ? { label: 'ALM', cls: 'text-[#B91C1C]' }
    : isOffline
      ? { label: 'OFF', cls: 'text-[#64748B]' }
      : isRunning
        ? { label: 'RUN', cls: 'text-[#158062]' }
        : { label: 'STOP', cls: 'text-[#64748B]' };

  const stemColor = isAlarm
    ? 'bg-[#DC2626]'
    : isRunning
      ? 'bg-[#179976]/85'
      : 'bg-[#64748B]/70';

  return (
    <div className="flex flex-col items-center select-none pointer-events-none">
      {/* Liquid-Crystal Floating Telemetry Prism */}
      <div
        className={`relative w-[5.8rem] lg:w-[6.25rem] xl:w-[6.75rem] 2xl:w-[7.8rem] rounded-[7px] overflow-hidden ${crystalShellClass}`}
      >
        {/* Top Luminous Prism Edge */}
        <div className={`h-[2.5px] w-full ${prismStripColor}`} />

        {/* Crystal Header: Tag + State */}
        <div className="flex items-center justify-between gap-1 px-1.5 xl:px-2 pt-1 pb-0.5 border-b border-[#183B56]/10">
          <span
            className={`font-mono-tabular text-[0.68rem] xl:text-[0.75rem] font-extrabold tracking-tight leading-none ${
              isAlarm ? 'text-[#7F1D1D]' : 'text-[#0F2C44]'
            }`}
          >
            {vessel.tag}
          </span>
          <span
            className={`text-[0.55rem] xl:text-[0.62rem] font-extrabold tracking-wider uppercase leading-none ${statusText.cls}`}
          >
            {statusText.label}
          </span>
        </div>

        {/* Blended CPP Readouts */}
        <div className="px-1.5 xl:px-2 py-1 flex flex-col gap-0.5 leading-none">
          {hasTemp ? (
            <>
              <div className="flex items-baseline justify-between gap-0.5">
                <div
                  className={`flex items-baseline gap-0.5 px-0.5 -mx-0.5 rounded-xs ${
                    rpmBreach ? 'bg-[#DC2626]/15' : ''
                  }`}
                >
                  <span
                    className={`font-mono-tabular text-[0.66rem] xl:text-[0.76rem] font-extrabold ${
                      isOffline
                        ? 'text-[#64748B]'
                        : rpmBreach
                          ? 'text-[#B91C1C]'
                          : isRunning
                            ? 'text-[#0F2C44]'
                            : 'text-[#64748B]'
                    }`}
                  >
                    {vessel.commOk && vessel.rpm !== null ? vessel.rpm : '---'}
                  </span>
                  <span className="text-[0.48rem] xl:text-[0.52rem] font-bold uppercase text-[#526577]">
                    RPM
                  </span>
                </div>

                <div
                  className={`flex items-baseline px-1 -mx-1 rounded-xs ${
                    tempBreach ? 'bg-[#DC2626]/15' : ''
                  }`}
                >
                  <span
                    className={`font-mono-tabular text-[0.7rem] xl:text-[0.76rem] font-extrabold ${
                      isOffline
                        ? 'text-[#64748B]'
                        : tempBreach
                          ? 'text-[#B91C1C]'
                          : isRunning
                            ? 'text-[#0F2C44]'
                            : 'text-[#64748B]'
                    }`}
                  >
                    {vessel.commOk && vessel.temperatureC !== null
                      ? `${vessel.temperatureC.toFixed(1)}°`
                      : '---'}
                  </span>
                </div>
              </div>

              <div
                className={`flex items-center justify-between pt-0.5 border-t border-[#183B56]/8 ${
                  mixBreach ? 'bg-[#DC2626]/15 px-1 -mx-1 rounded-xs' : ''
                }`}
              >
                <span className="text-[0.52rem] font-bold uppercase tracking-wider text-[#526577]">
                  MIX
                </span>
                <span
                  className={`font-mono-tabular text-[0.62rem] xl:text-[0.67rem] font-bold ${
                    isOffline
                      ? 'text-[#64748B]'
                      : mixBreach
                        ? 'text-[#B91C1C]'
                        : 'text-[#1E3A52]'
                  }`}
                >
                  {vessel.commOk
                    ? formatDurationHMS(vessel.mixingTimeSec)
                    : '--:--:--'}
                </span>
              </div>
            </>
          ) : (
            <>
              <div
                className={`flex items-baseline justify-between gap-1 ${
                  rpmBreach ? 'bg-[#DC2626]/15 px-1 -mx-1 rounded-xs' : ''
                }`}
              >
                <span className="text-[0.52rem] font-bold uppercase tracking-wider text-[#526577]">
                  RPM
                </span>
                <span
                  className={`font-mono-tabular text-[0.7rem] xl:text-[0.76rem] font-extrabold ${
                    isOffline
                      ? 'text-[#64748B]'
                      : rpmBreach
                        ? 'text-[#B91C1C]'
                        : isRunning
                          ? 'text-[#0F2C44]'
                          : 'text-[#64748B]'
                  }`}
                >
                  {vessel.commOk && vessel.rpm !== null ? vessel.rpm : '---'}
                </span>
              </div>

              <div
                className={`flex items-center justify-between pt-0.5 border-t border-[#183B56]/8 ${
                  mixBreach ? 'bg-[#DC2626]/15 px-1 -mx-1 rounded-xs' : ''
                }`}
              >
                <span className="text-[0.52rem] font-bold uppercase tracking-wider text-[#526577]">
                  MIX
                </span>
                <span
                  className={`font-mono-tabular text-[0.62rem] xl:text-[0.67rem] font-bold ${
                    isOffline
                      ? 'text-[#64748B]'
                      : mixBreach
                        ? 'text-[#B91C1C]'
                        : 'text-[#1E3A52]'
                  }`}
                >
                  {vessel.commOk
                    ? formatDurationHMS(vessel.mixingTimeSec)
                    : '--:--:--'}
                </span>
              </div>
            </>
          )}
        </div>

        {/* Alarm / Comm Fault Footer Bar (appears dynamically only on fault so alarm vessels pop) */}
        {(isAlarm || isOffline) && (
          <div
            className={`px-1.5 py-0.5 text-center text-[0.55rem] xl:text-[0.58rem] font-extrabold uppercase tracking-wider leading-tight whitespace-nowrap ${
              isOffline ? 'bg-[#475569]/90 text-white' : 'bg-[#DC2626] text-white'
            }`}
          >
            {isOffline ? 'COMM FAIL' : getShortFaultLabel(primaryAlarm?.alarmType)}
          </div>
        )}
      </div>

      {/* Crystalline Anchor Stem pointing directly down to vessel */}
      <div className="flex flex-col items-center">
        <span className={`w-[1.5px] h-2 ${stemColor}`} />
        <span className={`w-1.5 h-1.5 rotate-45 -mt-0.5 ${stemColor}`} />
      </div>
    </div>
  );
};
