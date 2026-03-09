export interface EquipmentStatus {
  tag: string;
  name: string;
  equipment_type: string;
  floor: string;
  running: boolean;
  supply_temp: number | null;
  return_temp: number | null;
  set_temp: number | null;
  power_kw: number;
  alarm: boolean;
  alarm_message: string | null;
}

export interface MappingEntry {
  express_id: number;
  ifc_type: string;
  name: string;
  ems_tag: string;
  floor: string;
  equipment_type: string;
}

export interface CommandRequest {
  command: "START" | "STOP" | "SET_TEMP" | "SET_SPEED";
  value?: number;
}

export interface CommandResponse {
  success: boolean;
  tag: string;
  command: string;
  message: string;
}

export interface CommandHistory {
  timestamp: string;
  tag: string;
  command: string;
  value: number | null;
  success: boolean;
  message: string;
}

export interface EventLogEntry {
  timestamp: Date;
  message: string;
  type: "info" | "warning" | "error" | "success";
}
