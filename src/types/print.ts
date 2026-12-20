export type PaperSize = 'letter' | 'a4';

export interface PaperConfig {
  id: PaperSize;
  shortLabel: string;
  label: string;
  widthPt: number;
  heightPt: number;
  marginPt: number;
}

export type ThemeId =
  | 'ink-saver'
  | 'soft-sage'
  | 'calm-clinical'
  | 'high-contrast';

export interface ThemeOption {
  id: ThemeId;
  name: string;
  description: string;
  isPro: boolean;
  swatchClasses: [string, string, string];
}

export type DosingSlotKey = 'morning' | 'noon' | 'evening' | 'bedtime';

export interface MedicationItem {
  id: string;
  name: string;
  dosage: string;
  morning: boolean;
  noon: boolean;
  evening: boolean;
  bedtime: boolean;
}

export interface AppointmentItem {
  id: string;
  dateTime: string;
  provider: string;
  purpose: string;
}

export interface ContactEntry {
  name: string;
  role: string;
  phone: string;
}

export interface TrackerFormState extends Record<string, unknown> {
  sheetTitle: string;
  patientName: string;
  weekOf: string;
  allergies: string;
  includeBedtime: boolean;
  medications: MedicationItem[];
  appointments: AppointmentItem[];
  handoffNote: string;
  primaryContact: ContactEntry;
  secondaryContact: ContactEntry;
  doctorContact: ContactEntry;
  pharmacyContact: ContactEntry;
  emergencyLine: string;
  paperSize: PaperSize;
  themeId: ThemeId;
}

export type HostTier = 'free' | 'pro';

export interface HostContext {
  tier: HostTier;
  remainingQuota: number;
}

export interface ExportMeta {
  pageSize: PaperSize;
  widthPt: number;
  heightPt: number;
  filename: string;
  isProTheme: boolean;
  requestId?: string;
}

export interface ExportPayload extends ExportMeta {
  requestId: string;
  svgs: string[];
}

export type ExportMode = 'ios' | 'android' | 'iframe' | 'standalone';

export interface ExportResult {
  mode: ExportMode;
  requestId: string;
  pageCount: number;
  totalBytes: number;
  payload: ExportPayload;
}

export type ExportCompleteStatus = 'success' | 'error' | 'cancelled';

export interface ExportCompleteEvent {
  requestId?: string;
  status: ExportCompleteStatus;
  message?: string;
}

export interface ToastNotice {
  id: number;
  title: string;
  detail: string;
  tone: 'success' | 'info' | 'error';
}
