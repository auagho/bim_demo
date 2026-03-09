import type {
  CommandRequest,
  CommandResponse,
  EquipmentStatus,
  MappingEntry,
  CommandHistory,
} from "./types";

const BASE = "/api";

export async function fetchEquipmentList(): Promise<EquipmentStatus[]> {
  const res = await fetch(`${BASE}/equipment`);
  if (!res.ok) throw new Error(`Failed to fetch equipment list: ${res.status}`);
  return res.json();
}

export async function fetchEquipmentStatus(
  tag: string
): Promise<EquipmentStatus> {
  const res = await fetch(`${BASE}/equipment/${encodeURIComponent(tag)}`);
  if (!res.ok)
    throw new Error(`Failed to fetch equipment status: ${res.status}`);
  return res.json();
}

export async function sendCommand(
  tag: string,
  cmd: CommandRequest
): Promise<CommandResponse> {
  const res = await fetch(
    `${BASE}/equipment/${encodeURIComponent(tag)}/command`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(cmd),
    }
  );
  if (!res.ok) throw new Error(`Failed to send command: ${res.status}`);
  return res.json();
}

export async function fetchMappings(): Promise<MappingEntry[]> {
  const res = await fetch(`${BASE}/mapping`);
  if (!res.ok) throw new Error(`Failed to fetch mappings: ${res.status}`);
  return res.json();
}

export async function updateMappings(
  mappings: MappingEntry[]
): Promise<MappingEntry[]> {
  const res = await fetch(`${BASE}/mapping`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mappings }),
  });
  if (!res.ok) throw new Error(`Failed to update mappings: ${res.status}`);
  return res.json();
}

export async function fetchAllHistory(): Promise<CommandHistory[]> {
  const res = await fetch(`${BASE}/history`);
  if (!res.ok) throw new Error(`Failed to fetch history: ${res.status}`);
  return res.json();
}
