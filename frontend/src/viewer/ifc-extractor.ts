import type { MappingEntry } from "../ems/types";

const MEP_PATTERNS: RegExp[] = [
  /FLOWTERMINAL/,
  /FLOWSEGMENT/,
  /FLOWFITTING/,
  /FLOWMOVINGDEVICE/,
  /FLOWCONTROLLER/,
  /FLOWSTORAGEDEVICE/,
  /FLOWTREATMENTDEVICE/,
  /ENERGYCONVERSION/,
  /PUMP/,
  /BOILER/,
  /CHILLER/,
  /FAN/,
  /AIRTERMINAL/,
  /DISTRIBUTIONFLOW/,
  /DISTRIBUTIONCONTROL/,
];

const CATEGORY_TO_TYPE: Record<string, string> = {
  IFCPUMP: "PUMP",
  IFCPUMPTYPE: "PUMP",
  IFCBOILER: "BOILER",
  IFCBOILERTYPE: "BOILER",
  IFCCHILLER: "CHILLER",
  IFCCHILLERTYPE: "CHILLER",
  IFCFAN: "FAN",
  IFCFANTYPE: "FAN",
  IFCAIRTERMINAL: "AHU",
  IFCAIRTERMINALTYPE: "AHU",
  IFCFLOWTERMINAL: "TERMINAL",
  IFCFLOWSEGMENT: "PIPE",
  IFCFLOWFITTING: "FITTING",
  IFCFLOWMOVINGDEVICE: "PUMP",
  IFCFLOWCONTROLLER: "VALVE",
  IFCFLOWSTORAGEDEVICE: "TANK",
  IFCFLOWTREATMENTDEVICE: "FILTER",
  IFCENERGYCONVERSIONDEVICE: "CHILLER",
  IFCDISTRIBUTIONFLOWELEMENTTYPE: "DISTRIBUTION",
  IFCDISTRIBUTIONCONTROLELEMENTTYPE: "SENSOR",
};

function classifyType(ifcCategory: string): string {
  const upper = ifcCategory.toUpperCase();
  return CATEGORY_TO_TYPE[upper] ?? "OTHER";
}

function generateTag(equipType: string, index: number): string {
  return `${equipType}_${String(index).padStart(3, "0")}`;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function extractEquipmentFromModel(model: any): Promise<MappingEntry[]> {
  const categoryItems = await model.getItemsOfCategories(MEP_PATTERNS);

  const entries: MappingEntry[] = [];
  const typeCounts: Record<string, number> = {};

  for (const [category, localIds] of Object.entries(categoryItems)) {
    if (!Array.isArray(localIds) || localIds.length === 0) continue;

    const equipType = classifyType(category);

    let itemsData: Record<string, { value: unknown }>[] = [];
    try {
      itemsData = await model.getItemsData(localIds as number[], {
        attributesDefault: true,
      });
    } catch {
      // fallback: no extra data available
    }

    for (let i = 0; i < (localIds as number[]).length; i++) {
      const localId = (localIds as number[])[i];
      const data = itemsData[i] as Record<string, { value: unknown }> | undefined;

      let name = `${category}-${localId}`;
      if (data) {
        const nameAttr = data["Name"] ?? data["name"];
        if (nameAttr && typeof nameAttr === "object" && "value" in nameAttr && nameAttr.value) {
          name = String(nameAttr.value);
        }
      }

      if (!typeCounts[equipType]) typeCounts[equipType] = 0;
      typeCounts[equipType]++;

      entries.push({
        express_id: localId,
        ifc_type: category,
        name,
        ems_tag: generateTag(equipType, typeCounts[equipType]),
        floor: "1F",
        equipment_type: equipType,
      });
    }
  }

  return entries;
}
