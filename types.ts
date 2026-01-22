export enum DefectType {
  SCRATCH = 'Scratch',
  DENT = 'Dent',
  RUST = 'Rust',
  CRACK = 'Crack',
  DISCOLORATION = 'Discoloration',
  OTHER = 'Other'
}

export enum Severity {
  MINOR = 'Minor',
  MODERATE = 'Moderate',
  SEVERE = 'Severe'
}

export interface Defect {
  type: DefectType;
  severity: Severity;
  location: string;
  description: string;
  recommendation: string;
  boundingBox?: number[]; // [ymin, xmin, ymax, xmax] in normalized coordinates (0-1)
}

export interface AnalysisResult {
  summary: string;
  inspectorNotes: string; // New field for chain-of-thought reasoning
  conditionScore: number; // 0-100
  applianceType: string;
  defects: Defect[];
}

export interface ImageState {
  file: File | null;
  previewUrl: string | null;
  base64: string | null;
}