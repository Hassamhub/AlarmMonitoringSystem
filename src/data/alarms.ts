import { VesselCategory } from './thresholds';

export type AlarmType =
  | 'RPM LOW'
  | 'RPM HIGH'
  | 'TEMPERATURE LOW'
  | 'TEMPERATURE HIGH'
  | 'MIXING TIME DEVIATION'
  | 'COMMUNICATION FAILURE'
  | 'GENERAL PROCESS ALARM';

export type AlarmLifecycleState =
  | 'active_unack'
  | 'active_ack'
  | 'recovered_unack'
  | 'cleared';

export interface AlarmRecord {
  id: string;
  vesselId: string;
  vesselTag: string;
  vesselName: string;
  vesselCategory: VesselCategory;
  assignedScreen: 1 | 2 | 3;
  alarmType: AlarmType;
  parameter: string;
  actualValue: string;
  lifecycleState: AlarmLifecycleState;
  triggeredAtIso: string;
  acknowledgedAtIso?: string;
  recoveredAtIso?: string;
}

const now = Date.now();
const minsAgo = (m: number) => new Date(now - m * 60_000).toISOString();

export const INITIAL_ALARMS: AlarmRecord[] = [
  {
    id: 'ALM-1001',
    vesselId: 'MV-01',
    vesselTag: 'MV-01',
    vesselName: 'Suite 1 Manufacturing Vessel',
    vesselCategory: 'manufacturing',
    assignedScreen: 2,
    alarmType: 'TEMPERATURE HIGH',
    parameter: 'Temperature',
    actualValue: '79.2 °C',
    lifecycleState: 'active_unack',
    triggeredAtIso: minsAgo(2),
  },
  {
    id: 'ALM-1002',
    vesselId: 'ST-03',
    vesselTag: 'ST-03',
    vesselName: 'Storage Vessel 3',
    vesselCategory: 'storage',
    assignedScreen: 1,
    alarmType: 'RPM LOW',
    parameter: 'Agitation RPM',
    actualValue: '14 RPM',
    lifecycleState: 'active_unack',
    triggeredAtIso: minsAgo(4),
  },
  {
    id: 'ALM-1003',
    vesselId: 'SV-02',
    vesselTag: 'SV-02',
    vesselName: 'Suite 2 Service Vessel',
    vesselCategory: 'service',
    assignedScreen: 1,
    alarmType: 'RPM HIGH',
    parameter: 'Agitation RPM',
    actualValue: '168 RPM',
    lifecycleState: 'active_unack',
    triggeredAtIso: minsAgo(3),
  },
  {
    id: 'ALM-1004',
    vesselId: 'ST-06',
    vesselTag: 'ST-06',
    vesselName: 'Storage Vessel 6',
    vesselCategory: 'storage',
    assignedScreen: 2,
    alarmType: 'COMMUNICATION FAILURE',
    parameter: 'PLC Link',
    actualValue: 'No Response',
    lifecycleState: 'active_ack',
    triggeredAtIso: minsAgo(9),
    acknowledgedAtIso: minsAgo(7),
  },
  {
    id: 'ALM-1005',
    vesselId: 'SG-01',
    vesselTag: 'SG-01',
    vesselName: 'Sugar Vessel',
    vesselCategory: 'sugar',
    assignedScreen: 3,
    alarmType: 'MIXING TIME DEVIATION',
    parameter: 'Mixing Time',
    actualValue: '01:54:10',
    lifecycleState: 'active_unack',
    triggeredAtIso: minsAgo(5),
  },
];
