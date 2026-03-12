import type {
  EquipmentStatus,
  CommandRequest,
  CommandResponse,
  CommandHistory,
  MappingEntry,
} from "./types";
import { findByTag } from "./mapping";

interface EquipmentState {
  running: boolean;
  set_temp: number;
  alarm: boolean;
  alarm_message: string | null;
}

const _state = new Map<string, EquipmentState>();
const _commandHistory: CommandHistory[] = [];

function _round(v: number, decimals = 1): number {
  const f = 10 ** decimals;
  return Math.round(v * f) / f;
}

function _noise(amplitude = 1.0): number {
  return (Math.random() * 2 - 1) * amplitude;
}

function _baseTemp(): number {
  const hour = new Date().getHours();
  return 20.0 + 3.0 * Math.sin(((hour - 6) * Math.PI) / 12);
}

function _randRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function _ensureState(tag: string): EquipmentState {
  let s = _state.get(tag);
  if (!s) {
    s = { running: true, set_temp: 22.0, alarm: false, alarm_message: null };
    _state.set(tag, s);
  }
  return s;
}

export function generateStatus(
  tag: string,
  name: string,
  equipmentType: string,
  floor: string,
): EquipmentStatus {
  const s = _ensureState(tag);

  if (!s.running) {
    return {
      tag, name, equipment_type: equipmentType, floor,
      running: false, supply_temp: null, return_temp: null,
      set_temp: s.set_temp, power_kw: 0, alarm: false, alarm_message: null,
    };
  }

  const base = _baseTemp();
  const alarm = Math.random() < 0.05;
  let alarmMsg: string | null = null;
  let supplyTemp: number | null = null;
  let returnTemp: number | null = null;
  let power: number;
  const et = equipmentType.toUpperCase();

  if (et === "AHU") {
    supplyTemp = _round(s.set_temp - 5.0 + _noise(1.5));
    returnTemp = _round(base + _noise(1.0));
    power = _round(_randRange(5, 15) + _noise(1.0));
    if (alarm) alarmMsg = "급기온도 이상";
  } else if (et === "CHILLER") {
    supplyTemp = _round(7.0 + _noise(1.0));
    returnTemp = _round(12.0 + _noise(1.0));
    power = _round(_randRange(50, 120) + _noise(5.0));
    if (alarm) alarmMsg = "냉수 출구 온도 이상";
  } else if (et === "PUMP") {
    power = _round(_randRange(2, 8) + _noise(0.5));
    if (alarm) alarmMsg = "진동 이상";
  } else if (et === "BOILER") {
    supplyTemp = _round(60.0 + _noise(3.0));
    returnTemp = _round(45.0 + _noise(2.0));
    power = _round(_randRange(30, 80) + _noise(3.0));
    if (alarm) alarmMsg = "배기 온도 이상";
  } else if (["PIPE", "FITTING", "VALVE"].includes(et)) {
    supplyTemp = _round(base + _noise(2.0));
    power = _round(_randRange(0, 0.5), 2);
    if (alarm) alarmMsg = "누수 감지";
  } else if (et === "TERMINAL") {
    supplyTemp = _round(s.set_temp - 3.0 + _noise(1.0));
    returnTemp = _round(base + _noise(0.5));
    power = _round(_randRange(0.1, 2.0) + _noise(0.2));
    if (alarm) alarmMsg = "풍량 이상";
  } else if (et === "FAN") {
    power = _round(_randRange(1, 5) + _noise(0.5));
    if (alarm) alarmMsg = "팬 진동 이상";
  } else {
    supplyTemp = _round(base + _noise(2.0));
    power = _round(_randRange(0.5, 3) + _noise(0.3));
    if (alarm) alarmMsg = "통신 이상";
  }

  return {
    tag, name, equipment_type: equipmentType, floor,
    running: true,
    supply_temp: supplyTemp,
    return_temp: returnTemp,
    set_temp: s.set_temp,
    power_kw: Math.max(0, power),
    alarm,
    alarm_message: alarm ? alarmMsg : null,
  };
}

export function processCommand(
  tag: string,
  cmd: CommandRequest,
): CommandResponse {
  const mapping = findByTag(tag);
  const name = mapping?.name ?? tag;
  const s = _ensureState(tag);
  let msg: string;

  if (cmd.command === "START") {
    s.running = true;
    msg = `${name} 기동 명령 완료`;
  } else if (cmd.command === "STOP") {
    s.running = false;
    msg = `${name} 정지 명령 완료`;
  } else if (cmd.command === "SET_TEMP") {
    if (cmd.value != null) s.set_temp = cmd.value;
    msg = `${name} 설정온도 ${cmd.value}°C 변경 완료`;
  } else if (cmd.command === "SET_SPEED") {
    msg = `${name} 속도 변경 완료`;
  } else {
    msg = `${name} 명령 처리됨`;
  }

  const entry: CommandHistory = {
    timestamp: new Date().toISOString(),
    tag,
    command: cmd.command,
    value: cmd.value ?? null,
    success: true,
    message: msg,
  };
  _commandHistory.push(entry);

  return { success: true, tag, command: cmd.command, message: msg };
}

export function getCommandHistory(tag?: string): CommandHistory[] {
  const list = tag
    ? _commandHistory.filter((h) => h.tag === tag)
    : _commandHistory;
  return list.slice(-100);
}
