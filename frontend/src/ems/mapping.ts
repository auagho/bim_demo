import type { MappingEntry } from "./types";

let _mappings: MappingEntry[] = [];

export function setMappings(mappings: MappingEntry[]): void {
  _mappings = mappings;
}

export function getMappings(): MappingEntry[] {
  return _mappings;
}

export function findByExpressId(
  expressId: number
): MappingEntry | undefined {
  return _mappings.find((m) => m.express_id === expressId);
}

export function findByTag(tag: string): MappingEntry | undefined {
  return _mappings.find((m) => m.ems_tag === tag);
}

export function getFloors(): string[] {
  const floors = new Set(_mappings.map((m) => m.floor));
  return Array.from(floors).sort();
}

export function getByFloor(floor: string): MappingEntry[] {
  return _mappings.filter((m) => m.floor === floor);
}
