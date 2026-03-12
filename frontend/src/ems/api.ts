import type {
  CommandRequest,
  CommandResponse,
  EquipmentStatus,
  MappingEntry,
  CommandHistory,
} from "./types";
import { getMappings, setMappings, findByTag } from "./mapping";
import { generateStatus, processCommand, getCommandHistory } from "./mock-ems";

export async function fetchEquipmentList(): Promise<EquipmentStatus[]> {
  return getMappings().map((m) =>
    generateStatus(m.ems_tag, m.name, m.equipment_type, m.floor),
  );
}

export async function fetchEquipmentStatus(
  tag: string,
): Promise<EquipmentStatus> {
  const mapping = findByTag(tag);
  if (!mapping) throw new Error(`Equipment tag '${tag}' not found`);
  return generateStatus(
    mapping.ems_tag,
    mapping.name,
    mapping.equipment_type,
    mapping.floor,
  );
}

export async function sendCommand(
  tag: string,
  cmd: CommandRequest,
): Promise<CommandResponse> {
  const mapping = findByTag(tag);
  if (!mapping) throw new Error(`Equipment tag '${tag}' not found`);
  return processCommand(tag, cmd);
}

export async function fetchMappings(): Promise<MappingEntry[]> {
  return getMappings();
}

export async function updateMappings(
  mappings: MappingEntry[],
): Promise<MappingEntry[]> {
  setMappings(mappings);
  return mappings;
}

export async function fetchAllHistory(): Promise<CommandHistory[]> {
  return getCommandHistory();
}
