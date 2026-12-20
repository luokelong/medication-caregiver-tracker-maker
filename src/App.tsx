import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, Loader2, Lock, Plus, Trash2 } from 'lucide-react';
import { WorkspaceLayout } from './components/WorkspaceLayout';
import {
  MAX_APPOINTMENT_ROWS,
  MAX_MEDICATION_ROWS,
  MedicationTrackerCanvas,
  THEME_OPTIONS,
} from './components/MedicationTrackerCanvas';
import type {
  AppointmentItem,
  ContactEntry,
  DosingSlotKey,
  HostContext,
  HostTier,
  MedicationItem,
  PaperSize,
  ThemeId,
  ToastNotice,
  TrackerFormState,
} from './types/print';
import {
  DEFAULT_HOST_CONTEXT,
  EXPORT_FALLBACK_TIMEOUT_MS,
  PAPER_CONFIGS,
  createExportRequestId,
  exportSvgStream,
  formatBytes,
  hasReceivedHostInit,
  isStandaloneWindow,
  subscribeExportComplete,
  subscribeHostInit,
} from './utils/printBridge';
import { buildStorageKey, usePersistedFormState } from './utils/formStorage';

const TOOL_SLUG = 'medication-caregiver-tracker-maker';
const FORM_STORAGE_KEY = buildStorageKey(TOOL_SLUG, 1);
const SHEET_PAGE_COUNT = 1;

const DEFAULT_FORM_STATE: TrackerFormState = {
  sheetTitle: 'Weekly Medication & Caregiver Tracker',
  patientName: 'Eleanor Miller',
  weekOf: 'Dec 21 – Dec 27, 2026',
  allergies: 'Penicillin (rash) · Check blood pressure before morning dose',
  includeBedtime: false,
  medications: [
    {
      id: 'med-1',
      name: 'Lisinopril 10 mg',
      dosage: '1 tablet · Take with water',
      morning: true,
      noon: false,
      evening: false,
      bedtime: false,
    },
    {
      id: 'med-2',
      name: 'Metformin 500 mg',
      dosage: '1 tablet · With breakfast & dinner',
      morning: true,
      noon: false,
      evening: true,
      bedtime: false,
    },
    {
      id: 'med-3',
      name: 'Vitamin D3 1000 IU',
      dosage: '1 softgel · With lunch',
      morning: false,
      noon: true,
      evening: false,
      bedtime: false,
    },
    {
      id: 'med-4',
      name: 'Atorvastatin 20 mg',
      dosage: '1 tablet · After evening meal',
      morning: false,
      noon: false,
      evening: true,
      bedtime: true,
    },
  ],
  appointments: [
    {
      id: 'appt-1',
      dateTime: 'Tue, Dec 22 · 10:30 AM',
      provider: 'Dr. Maya Patel (Primary Care)',
      purpose: 'Quarterly blood pressure review · Bring this log',
    },
    {
      id: 'appt-2',
      dateTime: 'Fri, Dec 25 · 2:00 PM',
      provider: 'Oakridge Pharmacy',
      purpose: 'Refill pickup for Metformin & Lisinopril',
    },
  ],
  handoffNote: 'Please confirm afternoon water intake and note any dizziness.',
  primaryContact: {
    name: 'Sarah Miller',
    role: 'Daughter',
    phone: '(555) 234-8910',
  },
  secondaryContact: {
    name: 'David Miller',
    role: 'Son',
    phone: '(555) 891-4420',
  },
  doctorContact: {
    name: 'Dr. Maya Patel',
    role: 'Clinic',
    phone: '(555) 310-7722',
  },
  pharmacyContact: {
    name: 'Oakridge Pharmacy',
    role: '24-Hr Rx',
    phone: '(555) 609-1188',
  },
  emergencyLine: 'Emergency: Call 911 · Poison Control: 1-800-222-1222',
  paperSize: 'letter',
  themeId: 'ink-saver',
};

const VALID_THEME_IDS = new Set<ThemeId>(THEME_OPTIONS.map((option) => option.id));

function sanitizeString(value: unknown, fallback: string, maxLength: number): string {
  return typeof value === 'string' ? value.slice(0, maxLength) : fallback;
}

function sanitizeContact(raw: unknown, fallback: ContactEntry): ContactEntry {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ...fallback };
  }
  const obj = raw as Record<string, unknown>;
  return {
    name: sanitizeString(obj.name, fallback.name, 40),
    role: sanitizeString(obj.role, fallback.role, 24),
    phone: sanitizeString(obj.phone, fallback.phone, 24),
  };
}

function sanitizeMedications(
  raw: unknown,
  fallback: MedicationItem[]
): MedicationItem[] {
  if (!Array.isArray(raw)) {
    return fallback.map((item) => ({ ...item }));
  }
  return raw.slice(0, MAX_MEDICATION_ROWS).map((entry, idx) => {
    const obj =
      entry && typeof entry === 'object' && !Array.isArray(entry)
        ? (entry as Record<string, unknown>)
        : {};
    return {
      id:
        typeof obj.id === 'string' && obj.id.trim().length > 0
          ? obj.id.slice(0, 32)
          : `med-${idx + 1}`,
      name: sanitizeString(obj.name, '', 42),
      dosage: sanitizeString(obj.dosage, '', 64),
      morning: typeof obj.morning === 'boolean' ? obj.morning : true,
      noon: typeof obj.noon === 'boolean' ? obj.noon : false,
      evening: typeof obj.evening === 'boolean' ? obj.evening : false,
      bedtime: typeof obj.bedtime === 'boolean' ? obj.bedtime : false,
    };
  });
}

function sanitizeAppointments(
  raw: unknown,
  fallback: AppointmentItem[]
): AppointmentItem[] {
  if (!Array.isArray(raw)) {
    return fallback.map((item) => ({ ...item }));
  }
  return raw.slice(0, MAX_APPOINTMENT_ROWS).map((entry, idx) => {
    const obj =
      entry && typeof entry === 'object' && !Array.isArray(entry)
        ? (entry as Record<string, unknown>)
        : {};
    return {
      id:
        typeof obj.id === 'string' && obj.id.trim().length > 0
          ? obj.id.slice(0, 32)
          : `appt-${idx + 1}`,
      dateTime: sanitizeString(obj.dateTime, '', 40),
      provider: sanitizeString(obj.provider, '', 48),
      purpose: sanitizeString(obj.purpose, '', 80),
    };
  });
}

function sanitizeFormState(
  raw: Record<string, unknown>,
  defaults: TrackerFormState
): TrackerFormState {
  const paperSize: PaperSize =
    raw.paperSize === 'letter' || raw.paperSize === 'a4'
      ? raw.paperSize
      : defaults.paperSize;
  const themeId: ThemeId =
    typeof raw.themeId === 'string' && VALID_THEME_IDS.has(raw.themeId as ThemeId)
      ? (raw.themeId as ThemeId)
      : defaults.themeId;

  return {
    sheetTitle: sanitizeString(raw.sheetTitle, defaults.sheetTitle, 64),
    patientName: sanitizeString(raw.patientName, defaults.patientName, 40),
    weekOf: sanitizeString(raw.weekOf, defaults.weekOf, 36),
    allergies: sanitizeString(raw.allergies, defaults.allergies, 110),
    includeBedtime:
      typeof raw.includeBedtime === 'boolean'
        ? raw.includeBedtime
        : defaults.includeBedtime,
    medications: sanitizeMedications(raw.medications, defaults.medications),
    appointments: sanitizeAppointments(raw.appointments, defaults.appointments),
    handoffNote: sanitizeString(raw.handoffNote, defaults.handoffNote, 96),
    primaryContact: sanitizeContact(raw.primaryContact, defaults.primaryContact),
    secondaryContact: sanitizeContact(raw.secondaryContact, defaults.secondaryContact),
    doctorContact: sanitizeContact(raw.doctorContact, defaults.doctorContact),
    pharmacyContact: sanitizeContact(raw.pharmacyContact, defaults.pharmacyContact),
    emergencyLine: sanitizeString(raw.emergencyLine, defaults.emergencyLine, 72),
    paperSize,
    themeId,
  };
}

function toSafeFilename(rawTitle: string): string {
  const slug = rawTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return `${slug || TOOL_SLUG}.pdf`;
}

const INPUT_CLASS =
  'w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors';

const COMPACT_INPUT_CLASS =
  'w-full min-h-[38px] px-2.5 py-1.5 text-base lg:text-sm text-slate-900 bg-white border border-slate-300 rounded-lg placeholder:text-slate-400 hover:border-slate-400 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors';

export default function App() {
  const [formState, setFormState] = usePersistedFormState(
    FORM_STORAGE_KEY,
    DEFAULT_FORM_STATE,
    sanitizeFormState
  );

  const {
    sheetTitle,
    patientName,
    weekOf,
    allergies,
    includeBedtime,
    medications,
    appointments,
    handoffNote,
    primaryContact,
    secondaryContact,
    doctorContact,
    pharmacyContact,
    emergencyLine,
    paperSize,
    themeId,
  } = formState;

  const pageCount = SHEET_PAGE_COUNT;

  const updateFormField = useCallback(
    <K extends keyof TrackerFormState>(field: K, value: TrackerFormState[K]) => {
      setFormState((prev) =>
        prev[field] === value ? prev : { ...prev, [field]: value }
      );
    },
    [setFormState]
  );

  const updateMedication = useCallback(
    (id: string, patch: Partial<Omit<MedicationItem, 'id'>>) => {
      setFormState((prev) => ({
        ...prev,
        medications: prev.medications.map((med) =>
          med.id === id ? { ...med, ...patch } : med
        ),
      }));
    },
    [setFormState]
  );

  const toggleMedicationSlot = useCallback(
    (id: string, slot: DosingSlotKey) => {
      setFormState((prev) => ({
        ...prev,
        medications: prev.medications.map((med) =>
          med.id === id ? { ...med, [slot]: !med[slot] } : med
        ),
      }));
    },
    [setFormState]
  );

  const addMedication = useCallback(() => {
    setFormState((prev) => {
      if (prev.medications.length >= MAX_MEDICATION_ROWS) {
        return prev;
      }
      const nextItem: MedicationItem = {
        id: `med-${Date.now()}-${prev.medications.length + 1}`,
        name: '',
        dosage: '',
        morning: true,
        noon: false,
        evening: false,
        bedtime: false,
      };
      return {
        ...prev,
        medications: [...prev.medications, nextItem],
      };
    });
  }, [setFormState]);

  const removeMedication = useCallback(
    (id: string) => {
      setFormState((prev) => ({
        ...prev,
        medications: prev.medications.filter((med) => med.id !== id),
      }));
    },
    [setFormState]
  );

  const updateAppointment = useCallback(
    (id: string, patch: Partial<Omit<AppointmentItem, 'id'>>) => {
      setFormState((prev) => ({
        ...prev,
        appointments: prev.appointments.map((appt) =>
          appt.id === id ? { ...appt, ...patch } : appt
        ),
      }));
    },
    [setFormState]
  );

  const addAppointment = useCallback(() => {
    setFormState((prev) => {
      if (prev.appointments.length >= MAX_APPOINTMENT_ROWS) {
        return prev;
      }
      const nextAppt: AppointmentItem = {
        id: `appt-${Date.now()}-${prev.appointments.length + 1}`,
        dateTime: '',
        provider: '',
        purpose: '',
      };
      return {
        ...prev,
        appointments: [...prev.appointments, nextAppt],
      };
    });
  }, [setFormState]);

  const removeAppointment = useCallback(
    (id: string) => {
      setFormState((prev) => ({
        ...prev,
        appointments: prev.appointments.filter((appt) => appt.id !== id),
      }));
    },
    [setFormState]
  );

  const updateContact = useCallback(
    (
      contactKey:
        | 'primaryContact'
        | 'secondaryContact'
        | 'doctorContact'
        | 'pharmacyContact',
      patch: Partial<ContactEntry>
    ) => {
      setFormState((prev) => ({
        ...prev,
        [contactKey]: { ...prev[contactKey], ...patch },
      }));
    },
    [setFormState]
  );

  const [hostContext, setHostContext] = useState<HostContext>(DEFAULT_HOST_CONTEXT);
  const showDevTierToggle = useMemo(
    () => import.meta.env.DEV && isStandaloneWindow(),
    []
  );
  const [devTierOverride, setDevTierOverride] = useState<HostTier | null>(null);
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const svgRefs = useRef<(SVGSVGElement | null)[]>([]);
  const toastTimerRef = useRef<number | null>(null);
  const isExportingRef = useRef(false);
  const activeExportRef = useRef<{
    requestId: string;
    filename: string;
    pageCount: number;
    paperLabel: string;
  } | null>(null);
  const exportTimerRef = useRef<number | null>(null);
  const exportRafRef = useRef<number | null>(null);
  const afterPrintCleanupRef = useRef<(() => void) | null>(null);

  const clearExportPending = useCallback(() => {
    if (exportTimerRef.current !== null) {
      window.clearTimeout(exportTimerRef.current);
      exportTimerRef.current = null;
    }
    if (exportRafRef.current !== null) {
      window.cancelAnimationFrame(exportRafRef.current);
      exportRafRef.current = null;
    }
    if (afterPrintCleanupRef.current) {
      afterPrintCleanupRef.current();
      afterPrintCleanupRef.current = null;
    }
  }, []);

  useEffect(() => {
    return subscribeHostInit((incoming) => {
      setHostContext(incoming);
    });
  }, []);

  useEffect(() => {
    svgRefs.current.length = pageCount;
  }, [pageCount]);

  useEffect(() => {
    return () => {
      clearExportPending();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [clearExportPending]);

  const showToast = useCallback((notice: Omit<ToastNotice, 'id'>) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), ...notice });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 5500);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const finishExport = useCallback(
    (notice?: Omit<ToastNotice, 'id'>) => {
      clearExportPending();
      activeExportRef.current = null;
      isExportingRef.current = false;
      setIsExporting(false);
      if (notice) {
        showToast(notice);
      }
    },
    [clearExportPending, showToast]
  );

  useEffect(() => {
    return subscribeExportComplete((event) => {
      if (!isExportingRef.current) {
        return;
      }
      const active = activeExportRef.current;
      if (event.requestId && active?.requestId && event.requestId !== active.requestId) {
        return;
      }

      if (event.status === 'error') {
        finishExport({
          tone: 'error',
          title: 'PDF export failed',
          detail:
            event.message ?? 'Unable to generate your vector PDF. Please try again.',
        });
        return;
      }

      if (event.status === 'cancelled') {
        finishExport(
          event.message
            ? {
                tone: 'info',
                title: 'Export cancelled',
                detail: event.message,
              }
            : undefined
        );
        return;
      }

      const pageWord = active?.pageCount === 1 ? 'page' : 'pages';
      finishExport({
        tone: 'success',
        title: 'Vector PDF downloaded',
        detail:
          event.message ??
          (active
            ? `${active.filename} · ${active.pageCount} ${pageWord} · ${active.paperLabel}`
            : 'Your vector PDF is ready.'),
      });
    });
  }, [finishExport]);

  const handleRegisterSvg = useCallback((pageIndex: number, el: SVGSVGElement | null) => {
    svgRefs.current[pageIndex] = el;
  }, []);

  const handleReset = useCallback(() => {
    setFormState(DEFAULT_FORM_STATE);
    showToast({
      tone: 'info',
      title: 'Tracker reset',
      detail:
        'Restored default sample medications, visits, contacts, US Letter size, and Ink Saver theme.',
    });
  }, [setFormState, showToast]);

  const paper = PAPER_CONFIGS[paperSize];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const effectiveTier: HostTier =
    showDevTierToggle && devTierOverride !== null ? devTierOverride : hostContext.tier;
  const showProLock = activeTheme.isPro && effectiveTier === 'free';

  const handleExport = () => {
    if (isExportingRef.current) {
      return;
    }

    const requestId = createExportRequestId();
    const filename = toSafeFilename(sheetTitle);
    const activePaper = paper;
    const isProTheme = activeTheme.isPro;

    isExportingRef.current = true;
    setIsExporting(true);
    activeExportRef.current = {
      requestId,
      filename,
      pageCount,
      paperLabel: activePaper.shortLabel,
    };

    exportRafRef.current = window.requestAnimationFrame(() => {
      exportRafRef.current = window.requestAnimationFrame(() => {
        exportRafRef.current = null;
        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        let result;
        try {
          const activeRefs = svgRefs.current.slice(0, pageCount);
          result = exportSvgStream(activeRefs, {
            pageSize: activePaper.id,
            widthPt: activePaper.widthPt,
            heightPt: activePaper.heightPt,
            filename,
            isProTheme,
            requestId,
          });
        } catch {
          finishExport({
            tone: 'error',
            title: 'PDF export failed',
            detail: 'Unable to serialize vector sheets for export. Please try again.',
          });
          return;
        }

        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        if (result.pageCount === 0) {
          finishExport({
            tone: 'error',
            title: 'No printable vector sheets found',
            detail: 'Unable to serialize SVG stream from the preview stage.',
          });
          return;
        }

        const sizeLabel = formatBytes(result.totalBytes);
        const proFlag = isProTheme ? 'Pro theme' : 'Free theme';
        const pageWord = result.pageCount === 1 ? 'page' : 'pages';

        const shouldUseDevPdfDownload =
          import.meta.env.DEV &&
          (result.mode === 'standalone' ||
            (result.mode === 'iframe' && !hasReceivedHostInit()));

        if (import.meta.env.DEV && shouldUseDevPdfDownload) {
          void (async () => {
            try {
              const { exportDevVectorPdf } = await import('./utils/devPdfExport');
              const pdfResult = await exportDevVectorPdf(result.payload);
              if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
                return;
              }
              finishExport({
                tone: 'success',
                title: 'Vector PDF downloaded',
                detail: `${pdfResult.filename} · ${pdfResult.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${formatBytes(pdfResult.pdfBytes)}`,
              });
            } catch {
              if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
                return;
              }
              finishExport({
                tone: 'error',
                title: 'PDF export failed',
                detail: 'Unable to compile your vector PDF in dev mode. Please try again.',
              });
            }
          })();
          return;
        }

        if (result.mode === 'standalone') {
          const completeStandalone = () => {
            finishExport({
              tone: 'success',
              title: 'Vector SVG stream generated',
              detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${proFlag} · ${sizeLabel}`,
            });
          };

          const handleAfterPrint = () => {
            completeStandalone();
          };
          window.addEventListener('afterprint', handleAfterPrint, { once: true });
          afterPrintCleanupRef.current = () => {
            window.removeEventListener('afterprint', handleAfterPrint);
          };

          if (typeof window.print === 'function') {
            window.print();
          }

          exportTimerRef.current = window.setTimeout(() => {
            completeStandalone();
          }, 500);
          return;
        }

        const bridgeTitle =
          result.mode === 'iframe'
            ? 'Sent to PrintReady host'
            : result.mode === 'android'
              ? 'Sent to Android print bridge'
              : 'Sent to iOS print bridge';

        exportTimerRef.current = window.setTimeout(() => {
          finishExport({
            tone: 'info',
            title: bridgeTitle,
            detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${sizeLabel}`,
          });
        }, EXPORT_FALLBACK_TIMEOUT_MS);
      });
    });
  };

  const slotButtons: { key: DosingSlotKey; label: string }[] = includeBedtime
    ? [
        { key: 'morning', label: 'AM' },
        { key: 'noon', label: 'Noon' },
        { key: 'evening', label: 'Eve' },
        { key: 'bedtime', label: 'Bed' },
      ]
    : [
        { key: 'morning', label: 'AM' },
        { key: 'noon', label: 'Noon' },
        { key: 'evening', label: 'Eve' },
      ];

  const contactFields: {
    key: 'primaryContact' | 'secondaryContact' | 'doctorContact' | 'pharmacyContact';
    label: string;
    namePlaceholder: string;
    rolePlaceholder: string;
    phonePlaceholder: string;
    entry: ContactEntry;
  }[] = [
    {
      key: 'primaryContact',
      label: 'Primary Family Contact',
      namePlaceholder: 'Sarah Miller',
      rolePlaceholder: 'Daughter',
      phonePlaceholder: '(555) 234-8910',
      entry: primaryContact,
    },
    {
      key: 'secondaryContact',
      label: 'Backup Family Contact',
      namePlaceholder: 'David Miller',
      rolePlaceholder: 'Son',
      phonePlaceholder: '(555) 891-4420',
      entry: secondaryContact,
    },
    {
      key: 'doctorContact',
      label: 'Primary Care Doctor',
      namePlaceholder: 'Dr. Maya Patel',
      rolePlaceholder: 'Clinic',
      phonePlaceholder: '(555) 310-7722',
      entry: doctorContact,
    },
    {
      key: 'pharmacyContact',
      label: 'Pharmacy',
      namePlaceholder: 'Oakridge Pharmacy',
      rolePlaceholder: '24-Hr Rx',
      phonePlaceholder: '(555) 609-1188',
      entry: pharmacyContact,
    },
  ];

  const headerActions = (
    <>
      <span className="text-xs font-medium text-slate-500 sm:hidden">Paper Size</span>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {showDevTierToggle ? (
          <div
            role="group"
            aria-label="Simulate host tier"
            className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
          >
            {(['free', 'pro'] as const).map((tierValue) => {
              const active = effectiveTier === tierValue;
              return (
                <button
                  key={tierValue}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDevTierOverride(tierValue)}
                  className={`min-h-[28px] sm:min-h-[30px] px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tierValue}
                </button>
              );
            })}
          </div>
        ) : null}

        {/* Paper Size Selector */}
        <div
          role="group"
          aria-label="Paper size"
          className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
        >
          {(['letter', 'a4'] as PaperSize[]).map((sizeKey) => {
            const cfg = PAPER_CONFIGS[sizeKey];
            const isSelected = paperSize === sizeKey;
            return (
              <button
                key={sizeKey}
                type="button"
                aria-pressed={isSelected}
                onClick={() => updateFormField('paperSize', sizeKey)}
                className={`min-h-[28px] sm:min-h-[30px] px-2.5 sm:px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cfg.shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );

  const primaryAction = (
    <button
      type="button"
      onClick={handleExport}
      disabled={isExporting}
      aria-busy={isExporting}
      className="w-full lg:w-auto lg:min-w-[204px] min-h-[42px] lg:min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:bg-slate-950 disabled:bg-slate-900/75 disabled:text-white/90 disabled:hover:bg-slate-900/75 disabled:cursor-not-allowed shadow-xs transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap touch-manipulation cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
    >
      {isExporting ? (
        <Loader2 className="w-4 h-4 text-slate-200 shrink-0 animate-spin" aria-hidden="true" />
      ) : showProLock ? (
        <Lock className="w-4 h-4 text-slate-300 shrink-0" aria-hidden="true" />
      ) : (
        <Download className="w-4 h-4 text-slate-200 shrink-0" aria-hidden="true" />
      )}
      <span className="truncate">
        {isExporting ? 'Generating PDF...' : 'Download Vector PDF'}
      </span>
    </button>
  );

  const controls = (
    <>
      {/* 1. Sheet & Patient Info */}
      <section aria-labelledby="section-patient" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-patient" className="text-xs font-semibold text-slate-900">
            1. Sheet &amp; Patient Info
          </h2>
          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-medium text-slate-400 hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded px-1 py-0.5"
          >
            Reset
          </button>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="sheet-title" className="text-xs font-medium text-slate-700">
              Sheet Title
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {sheetTitle.length}/64
            </span>
          </div>
          <input
            id="sheet-title"
            type="text"
            value={sheetTitle}
            maxLength={64}
            onChange={(e) => updateFormField('sheetTitle', e.target.value)}
            placeholder="Weekly Medication & Caregiver Tracker"
            className={INPUT_CLASS}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label htmlFor="patient-name" className="text-xs font-medium text-slate-700 block">
              Patient / Elder Name
            </label>
            <input
              id="patient-name"
              type="text"
              value={patientName}
              maxLength={40}
              onChange={(e) => updateFormField('patientName', e.target.value)}
              placeholder="Eleanor Miller"
              className={INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="week-of" className="text-xs font-medium text-slate-700 block">
              Week Of
            </label>
            <input
              id="week-of"
              type="text"
              value={weekOf}
              maxLength={36}
              onChange={(e) => updateFormField('weekOf', e.target.value)}
              placeholder="Dec 21 – Dec 27, 2026"
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="allergies-input" className="text-xs font-medium text-slate-700">
              Allergies &amp; Medical Alerts
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {allergies.length}/110
            </span>
          </div>
          <input
            id="allergies-input"
            type="text"
            value={allergies}
            maxLength={110}
            onChange={(e) => updateFormField('allergies', e.target.value)}
            placeholder="Penicillin (rash) · Take blood pressure before AM dose"
            className={INPUT_CLASS}
          />
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 2. Daily Dosing Slots & Medications */}
      <section aria-labelledby="section-medications" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-medications" className="text-xs font-semibold text-slate-900">
            2. Medications &amp; Dosing Slots
          </h2>
          <span className="text-[11px] text-slate-500 font-tabular whitespace-nowrap">
            {medications.length}/{MAX_MEDICATION_ROWS} rows
          </span>
        </div>

        {/* Daily Dosing Time Slots Toggle */}
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-slate-700 block">
            Daily Dosing Time Slots
          </span>
          <div
            role="group"
            aria-label="Daily dosing time slots"
            className="grid grid-cols-2 gap-1 p-1 bg-slate-100 border border-slate-200/80 rounded-xl"
          >
            <button
              type="button"
              aria-pressed={!includeBedtime}
              onClick={() => updateFormField('includeBedtime', false)}
              className={`min-h-[34px] px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                !includeBedtime
                  ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              3 Slots (AM / Noon / Eve)
            </button>
            <button
              type="button"
              aria-pressed={includeBedtime}
              onClick={() => updateFormField('includeBedtime', true)}
              className={`min-h-[34px] px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                includeBedtime
                  ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              4 Slots (+ Bedtime)
            </button>
          </div>
        </div>

        {/* Editable Medication Rows */}
        {medications.length === 0 ? (
          <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-xl px-3 py-3 leading-relaxed">
            No pre-filled medications. All {MAX_MEDICATION_ROWS} rows on the sheet will print
            as clean blank write-in lines with full check boxes.
          </p>
        ) : (
          <div className="space-y-2.5">
            {medications.map((med, idx) => (
              <div
                key={med.id}
                className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-700 font-tabular">
                    Medication {idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeMedication(med.id)}
                    aria-label={`Remove medication ${idx + 1}`}
                    className="p-1 -mr-1 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="space-y-2">
                  <input
                    type="text"
                    aria-label={`Medication ${idx + 1} name`}
                    value={med.name}
                    maxLength={42}
                    onChange={(e) => updateMedication(med.id, { name: e.target.value })}
                    placeholder="Medication name & strength (e.g., Lisinopril 10 mg)"
                    className={COMPACT_INPUT_CLASS}
                  />
                  <input
                    type="text"
                    aria-label={`Medication ${idx + 1} dosage instructions`}
                    value={med.dosage}
                    maxLength={64}
                    onChange={(e) => updateMedication(med.id, { dosage: e.target.value })}
                    placeholder="Dosage & notes (e.g., 1 tablet · With breakfast)"
                    className={COMPACT_INPUT_CLASS}
                  />
                </div>

                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <span className="text-[11px] font-medium text-slate-500">
                    Scheduled slots
                  </span>
                  <div
                    role="group"
                    aria-label={`Medication ${idx + 1} time slots`}
                    className="inline-flex items-center gap-1"
                  >
                    {slotButtons.map((slot) => {
                      const active = med[slot.key];
                      return (
                        <button
                          key={slot.key}
                          type="button"
                          aria-pressed={active}
                          onClick={() => toggleMedicationSlot(med.id, slot.key)}
                          className={`min-h-[28px] px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                            active
                              ? 'bg-slate-900 text-white'
                              : 'bg-white text-slate-500 border border-slate-200 hover:border-slate-300 hover:text-slate-900'
                          }`}
                        >
                          {slot.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={addMedication}
            disabled={medications.length >= MAX_MEDICATION_ROWS}
            className="min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50 hover:border-slate-400 disabled:opacity-45 disabled:cursor-not-allowed transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add Medication</span>
          </button>
          <span className="text-[11px] text-slate-500">
            Unused rows stay writable
          </span>
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 3. Follow-Up Visits & Caregiver Handoff */}
      <section aria-labelledby="section-visits" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-visits" className="text-xs font-semibold text-slate-900">
            3. Follow-Up Visits &amp; Handoff
          </h2>
          <span className="text-[11px] text-slate-500 font-tabular whitespace-nowrap">
            {appointments.length}/{MAX_APPOINTMENT_ROWS} visits
          </span>
        </div>

        {appointments.length === 0 ? (
          <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 leading-relaxed">
            No pre-filled visits. Three blank appointment lines will print for handwritten
            clinic reminders.
          </p>
        ) : (
          <div className="space-y-2.5">
            {appointments.map((appt, idx) => (
              <div
                key={appt.id}
                className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-700 font-tabular">
                    Follow-Up Visit {idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeAppointment(appt.id)}
                    aria-label={`Remove follow-up visit ${idx + 1}`}
                    className="p-1 -mr-1 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    aria-label={`Visit ${idx + 1} date and time`}
                    value={appt.dateTime}
                    maxLength={40}
                    onChange={(e) =>
                      updateAppointment(appt.id, { dateTime: e.target.value })
                    }
                    placeholder="Tue, Dec 22 · 10:30 AM"
                    className={COMPACT_INPUT_CLASS}
                  />
                  <input
                    type="text"
                    aria-label={`Visit ${idx + 1} doctor or clinic`}
                    value={appt.provider}
                    maxLength={48}
                    onChange={(e) =>
                      updateAppointment(appt.id, { provider: e.target.value })
                    }
                    placeholder="Dr. Maya Patel (Clinic)"
                    className={COMPACT_INPUT_CLASS}
                  />
                </div>
                <input
                  type="text"
                  aria-label={`Visit ${idx + 1} purpose or prep notes`}
                  value={appt.purpose}
                  maxLength={80}
                  onChange={(e) =>
                    updateAppointment(appt.id, { purpose: e.target.value })
                  }
                  placeholder="Purpose / prep (e.g., Fasting lab work · Bring log)"
                  className={COMPACT_INPUT_CLASS}
                />
              </div>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={addAppointment}
          disabled={appointments.length >= MAX_APPOINTMENT_ROWS}
          className="min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50 hover:border-slate-400 disabled:opacity-45 disabled:cursor-not-allowed transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Add Follow-Up Visit</span>
        </button>

        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="handoff-note" className="text-xs font-medium text-slate-700">
              Caregiver Handoff Reminder
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {handoffNote.length}/96
            </span>
          </div>
          <input
            id="handoff-note"
            type="text"
            value={handoffNote}
            maxLength={96}
            onChange={(e) => updateFormField('handoffNote', e.target.value)}
            placeholder="Optional top reminder printed above blank handoff lines"
            className={INPUT_CLASS}
          />
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 4. Emergency Contacts */}
      <section aria-labelledby="section-contacts" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-contacts" className="text-xs font-semibold text-slate-900">
            4. Emergency Contacts
          </h2>
          <span className="text-[11px] text-slate-500 whitespace-nowrap">
            Family &amp; care team
          </span>
        </div>

        <div className="space-y-2.5">
          {contactFields.map((item) => (
            <div
              key={item.key}
              className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2"
            >
              <span className="text-xs font-semibold text-slate-700 block">
                {item.label}
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  aria-label={`${item.label} name`}
                  value={item.entry.name}
                  maxLength={40}
                  onChange={(e) => updateContact(item.key, { name: e.target.value })}
                  placeholder={item.namePlaceholder}
                  className={COMPACT_INPUT_CLASS}
                />
                <input
                  type="text"
                  aria-label={`${item.label} role or relation`}
                  value={item.entry.role}
                  maxLength={24}
                  onChange={(e) => updateContact(item.key, { role: e.target.value })}
                  placeholder={item.rolePlaceholder}
                  className={COMPACT_INPUT_CLASS}
                />
              </div>
              <input
                type="text"
                aria-label={`${item.label} phone number`}
                value={item.entry.phone}
                maxLength={24}
                onChange={(e) => updateContact(item.key, { phone: e.target.value })}
                placeholder={item.phonePlaceholder}
                className={COMPACT_INPUT_CLASS}
              />
            </div>
          ))}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="emergency-line" className="text-xs font-medium text-slate-700 block">
            Emergency Callout Bar
          </label>
          <input
            id="emergency-line"
            type="text"
            value={emergencyLine}
            maxLength={72}
            onChange={(e) => updateFormField('emergencyLine', e.target.value)}
            placeholder="Emergency: Call 911 · Poison Control: 1-800-222-1222"
            className={INPUT_CLASS}
          />
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 5. Print Themes */}
      <section aria-labelledby="section-theme" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-theme" className="text-xs font-semibold text-slate-900">
            5. Print Themes
          </h2>
          <span className="text-[11px] text-slate-500 whitespace-nowrap">
            Live preview
          </span>
        </div>

        <div role="radiogroup" aria-label="Print theme" className="space-y-2.5">
          {THEME_OPTIONS.map((option) => {
            const isSelected = themeId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => updateFormField('themeId', option.id)}
                className={`w-full p-3 rounded-xl border-2 text-left transition-colors flex items-center gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'border-slate-900 bg-slate-50/90 shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                }`}
              >
                {/* Left Swatch Preview Tile */}
                <div
                  className="w-10 h-10 rounded-lg border border-slate-200 bg-white flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <div className="flex items-center gap-1">
                    {option.swatchClasses.map((bgClass, idx) => (
                      <span
                        key={idx}
                        className={`w-2 h-5 rounded-xs border border-slate-900/10 block ${bgClass}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-900 whitespace-nowrap">
                      {option.name}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span
                      className={`text-[11px] font-medium whitespace-nowrap ${
                        option.isPro ? 'text-slate-700' : 'text-slate-500'
                      }`}
                    >
                      {option.isPro ? 'Pro' : 'Free'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">
                    {option.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );

  const proNotice = showProLock ? (
    <div className="bg-amber-50/90 border-b border-amber-200/90 px-4 sm:px-6 py-2 flex items-center gap-2 text-xs text-amber-950">
      <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
      <p className="leading-snug min-w-0">
        <span className="font-semibold">Pro Theme</span>
        <span aria-hidden="true" className="mx-1.5 text-amber-400">
          ·
        </span>
        <span>Free to preview, Pro required to download.</span>
      </p>
    </div>
  ) : undefined;

  const printGuide = (
    <section
      aria-labelledby="print-guide-heading"
      className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 text-xs text-slate-600"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
        <h2 id="print-guide-heading" className="text-sm font-semibold text-slate-900">
          Print &amp; Home Care Guide
        </h2>
        <span className="text-[11px] text-slate-500 font-tabular">
          Recommended · 24–32 lb (90–120 gsm) bright white paper
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 leading-relaxed">
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            1. Print at 100% / Actual Size
          </strong>
          Disable &ldquo;Fit to Page&rdquo; in your PDF viewer so check boxes, caregiver
          initials lines, and 36 pt safe margins print crisp and unclipped.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            2. Post at the Medication Station
          </strong>
          Place the sheet on a kitchen refrigerator or inside a clear sleeve with a dry-erase
          marker so every family member sees completed doses at a glance.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            3. Bring to Follow-Up Visits
          </strong>
          Save finished weekly logs in a care binder to share an accurate dosing history and
          handoff notes with primary doctors and pharmacists.
        </div>
      </div>
    </section>
  );

  return (
    <WorkspaceLayout
      toolTitle="Medication & Caregiver Tracker Maker"
      toolSubtitle="Customize medications, dosing slots, visits, contacts & themes"
      paper={paper}
      pageCount={pageCount}
      controls={controls}
      headerActions={headerActions}
      primaryAction={primaryAction}
      proNotice={proNotice}
      printGuide={printGuide}
      toast={toast}
      onDismissToast={dismissToast}
      renderPreview={(sheetWidthClass) => (
        <MedicationTrackerCanvas
          data={formState}
          paper={paper}
          hostTier={effectiveTier}
          sheetWidthClass={sheetWidthClass}
          onRegisterSvg={handleRegisterSvg}
        />
      )}
    />
  );
}
