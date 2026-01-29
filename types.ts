
export enum EWasteCategory {
  METAL = 'METAL',
  PLASTIC = 'PLASTIC',
  BATTERY = 'BATTERY',
  UNKNOWN = 'UNKNOWN'
}

export interface ClassificationResult {
  category: EWasteCategory;
  confidence: number;
  explanation: string;
  detectedObject: string;
  timestamp: number;
}

export interface StatsData {
  name: string;
  count: number;
}
