import type {
  ContactEntry,
  DosingSlotKey,
  HostTier,
  PaperConfig,
  ThemeId,
  ThemeOption,
  TrackerFormState,
} from '../types/print';

export const MAX_MEDICATION_ROWS = 6;
export const MAX_APPOINTMENT_ROWS = 3;

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'ink-saver',
    name: 'Ink Saver',
    description: 'Crisp black & white layout built for low-ink home printing',
    isPro: false,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#111111]', 'bg-[#737373]'],
  },
  {
    id: 'soft-sage',
    name: 'Soft Sage Care',
    description: 'Calm botanical sage headers & gentle row shading for home care',
    isPro: true,
    swatchClasses: ['bg-[#EDF3EE]', 'bg-[#2F5D50]', 'bg-[#C4725B]'],
  },
  {
    id: 'calm-clinical',
    name: 'Calm Clinical Blue',
    description: 'Clean medical slate-blue hierarchy with clear allergy highlights',
    isPro: true,
    swatchClasses: ['bg-[#EEF5FA]', 'bg-[#1B4D72]', 'bg-[#B8433E]'],
  },
  {
    id: 'high-contrast',
    name: 'Large-Print High Contrast',
    description: 'Enlarged bold typography & thicker checkboxes for low-vision ease',
    isPro: true,
    swatchClasses: ['bg-[#0A0A0A]', 'bg-[#FFFFFF]', 'bg-[#333333]'],
  },
];

interface TrackerThemePalette {
  pageFill: string;
  headerBandFill: string | null;
  headerTitleFill: string;
  headerSubtitleFill: string;
  headerMetaLabelFill: string;
  headerMetaValueFill: string;
  emblemBgFill: string;
  emblemCrossFill: string;
  alertFill: string;
  alertStroke: string;
  alertStrokeWidth: number;
  alertLabelFill: string;
  alertTextFill: string;
  tableHeaderFill: string;
  tableHeaderText: string;
  altRowFill: string;
  rowRuleStroke: string;
  rowRuleWidth: number;
  colGuideStroke: string;
  sectionRuleStroke: string;
  sectionRuleWidth: number;
  headingFill: string;
  bodyFill: string;
  mutedFill: string;
  slotActiveFill: string;
  slotInactiveFill: string;
  checkboxStroke: string;
  checkboxStrokeWidth: number;
  inactiveDashStroke: string;
  initialsBandFill: string;
  contactCardFill: string | null;
  contactCardStroke: string | null;
  emergencyFill: string;
  emergencyTextFill: string;
  writeLineStroke: string;
  titleFont: string;
  bodyFont: string;
  monoFont: string;
  isHighContrast: boolean;
}

const THEME_PALETTES: Record<ThemeId, TrackerThemePalette> = {
  'ink-saver': {
    pageFill: '#FFFFFF',
    headerBandFill: null,
    headerTitleFill: '#111111',
    headerSubtitleFill: '#525252',
    headerMetaLabelFill: '#525252',
    headerMetaValueFill: '#111111',
    emblemBgFill: '#111111',
    emblemCrossFill: '#FFFFFF',
    alertFill: '#FFFFFF',
    alertStroke: '#262626',
    alertStrokeWidth: 0.75,
    alertLabelFill: '#111111',
    alertTextFill: '#262626',
    tableHeaderFill: '#FFFFFF',
    tableHeaderText: '#111111',
    altRowFill: '#FFFFFF',
    rowRuleStroke: '#BDBDBD',
    rowRuleWidth: 0.65,
    colGuideStroke: '#E0E0E0',
    sectionRuleStroke: '#111111',
    sectionRuleWidth: 1,
    headingFill: '#111111',
    bodyFill: '#171717',
    mutedFill: '#595959',
    slotActiveFill: '#171717',
    slotInactiveFill: '#9E9E9E',
    checkboxStroke: '#111111',
    checkboxStrokeWidth: 0.85,
    inactiveDashStroke: '#CCCCCC',
    initialsBandFill: '#FFFFFF',
    contactCardFill: null,
    contactCardStroke: null,
    emergencyFill: '#FFFFFF',
    emergencyTextFill: '#111111',
    writeLineStroke: '#BDBDBD',
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    monoFont: '"Courier", monospace',
    isHighContrast: false,
  },
  'soft-sage': {
    pageFill: '#FFFFFF',
    headerBandFill: '#EDF3EE',
    headerTitleFill: '#21453B',
    headerSubtitleFill: '#4D6B62',
    headerMetaLabelFill: '#557369',
    headerMetaValueFill: '#1D3B32',
    emblemBgFill: '#2F5D50',
    emblemCrossFill: '#FFFFFF',
    alertFill: '#FCF4F0',
    alertStroke: '#DEBBA9',
    alertStrokeWidth: 0.75,
    alertLabelFill: '#9B4631',
    alertTextFill: '#3B2F2B',
    tableHeaderFill: '#2F5D50',
    tableHeaderText: '#FFFFFF',
    altRowFill: '#F7FAF8',
    rowRuleStroke: '#D0DFD5',
    rowRuleWidth: 0.65,
    colGuideStroke: '#E3ECE6',
    sectionRuleStroke: '#2F5D50',
    sectionRuleWidth: 1,
    headingFill: '#21453B',
    bodyFill: '#263631',
    mutedFill: '#5D746D',
    slotActiveFill: '#21453B',
    slotInactiveFill: '#9FB3AC',
    checkboxStroke: '#2F5D50',
    checkboxStrokeWidth: 0.9,
    inactiveDashStroke: '#CAD8D0',
    initialsBandFill: '#EDF3EE',
    contactCardFill: '#F7FAF8',
    contactCardStroke: '#D5E3DA',
    emergencyFill: '#FCF4F0',
    emergencyTextFill: '#8E3D29',
    writeLineStroke: '#C5D5CB',
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    monoFont: '"Courier", monospace',
    isHighContrast: false,
  },
  'calm-clinical': {
    pageFill: '#FFFFFF',
    headerBandFill: '#EEF5FA',
    headerTitleFill: '#143B59',
    headerSubtitleFill: '#456680',
    headerMetaLabelFill: '#4D6E87',
    headerMetaValueFill: '#143B59',
    emblemBgFill: '#1B4D72',
    emblemCrossFill: '#FFFFFF',
    alertFill: '#FDF3F2',
    alertStroke: '#E4B9B7',
    alertStrokeWidth: 0.75,
    alertLabelFill: '#A6332E',
    alertTextFill: '#2E2323',
    tableHeaderFill: '#1B4D72',
    tableHeaderText: '#FFFFFF',
    altRowFill: '#F7FAFD',
    rowRuleStroke: '#CDDFEC',
    rowRuleWidth: 0.65,
    colGuideStroke: '#E2EDF5',
    sectionRuleStroke: '#1B4D72',
    sectionRuleWidth: 1,
    headingFill: '#143B59',
    bodyFill: '#1D2F3E',
    mutedFill: '#546E82',
    slotActiveFill: '#143B59',
    slotInactiveFill: '#9CB2C4',
    checkboxStroke: '#1B4D72',
    checkboxStrokeWidth: 0.9,
    inactiveDashStroke: '#C5D6E3',
    initialsBandFill: '#EEF5FA',
    contactCardFill: '#F7FAFD',
    contactCardStroke: '#D2E2EE',
    emergencyFill: '#FDF3F2',
    emergencyTextFill: '#9C2D28',
    writeLineStroke: '#C3D5E3',
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    monoFont: '"Courier", monospace',
    isHighContrast: false,
  },
  'high-contrast': {
    pageFill: '#FFFFFF',
    headerBandFill: '#0A0A0A',
    headerTitleFill: '#FFFFFF',
    headerSubtitleFill: '#E5E5E5',
    headerMetaLabelFill: '#D4D4D4',
    headerMetaValueFill: '#FFFFFF',
    emblemBgFill: '#FFFFFF',
    emblemCrossFill: '#0A0A0A',
    alertFill: '#F2F2F2',
    alertStroke: '#0A0A0A',
    alertStrokeWidth: 1.4,
    alertLabelFill: '#0A0A0A',
    alertTextFill: '#0A0A0A',
    tableHeaderFill: '#EAEAEA',
    tableHeaderText: '#0A0A0A',
    altRowFill: '#FFFFFF',
    rowRuleStroke: '#404040',
    rowRuleWidth: 1.0,
    colGuideStroke: '#BDBDBD',
    sectionRuleStroke: '#0A0A0A',
    sectionRuleWidth: 1.5,
    headingFill: '#0A0A0A',
    bodyFill: '#0A0A0A',
    mutedFill: '#262626',
    slotActiveFill: '#0A0A0A',
    slotInactiveFill: '#8A8A8A',
    checkboxStroke: '#0A0A0A',
    checkboxStrokeWidth: 1.35,
    inactiveDashStroke: '#9E9E9E',
    initialsBandFill: '#F2F2F2',
    contactCardFill: '#FFFFFF',
    contactCardStroke: '#0A0A0A',
    emergencyFill: '#0A0A0A',
    emergencyTextFill: '#FFFFFF',
    writeLineStroke: '#525252',
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    monoFont: '"Courier", monospace',
    isHighContrast: true,
  },
};

const WEEKDAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'] as const;

const SLOT_DEFINITIONS: { key: DosingSlotKey; label: string }[] = [
  { key: 'morning', label: 'AM' },
  { key: 'noon', label: 'Noon' },
  { key: 'evening', label: 'Eve' },
  { key: 'bedtime', label: 'Bed' },
];

function clampText(text: string, maxChars: number): string {
  const cleaned = text.trim();
  if (cleaned.length <= maxChars) {
    return cleaned;
  }
  return `${cleaned.slice(0, maxChars - 1).trimEnd()}…`;
}

function wrapLines(text: string, maxCharsPerLine: number, maxLines: number): string[] {
  const cleaned = text.trim().replace(/\s+/g, ' ');
  if (!cleaned) {
    return [];
  }

  const words = cleaned.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxCharsPerLine) {
      current = candidate;
    } else {
      if (current) {
        lines.push(current);
        if (lines.length === maxLines - 1) {
          const remaining = words.slice(words.indexOf(word)).join(' ');
          lines.push(clampText(remaining, maxCharsPerLine));
          return lines;
        }
        current = word.length > maxCharsPerLine ? clampText(word, maxCharsPerLine) : word;
      } else {
        lines.push(clampText(word, maxCharsPerLine));
        if (lines.length === maxLines) {
          return lines;
        }
        current = '';
      }
    }
  }

  if (current && lines.length < maxLines) {
    lines.push(current);
  }

  return lines.slice(0, maxLines);
}

export interface MedicationTrackerCanvasProps {
  data: TrackerFormState;
  paper: PaperConfig;
  hostTier?: HostTier;
  sheetWidthClass?: string;
  onRegisterSvg: (pageIndex: number, el: SVGSVGElement | null) => void;
}

export function MedicationTrackerCanvas({
  data,
  paper,
  hostTier = 'free',
  sheetWidthClass = 'sheet-fit-letter',
  onRegisterSvg,
}: MedicationTrackerCanvasProps) {
  const palette = THEME_PALETTES[data.themeId];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === data.themeId) ?? THEME_OPTIONS[0];
  const showFreeWatermark = hostTier !== 'pro' && !activeTheme.isPro;
  const hc = palette.isHighContrast;

  const { widthPt, heightPt, marginPt } = paper;
  const innerX = marginPt;
  const innerY = marginPt;
  const innerW = widthPt - marginPt * 2;
  const innerH = heightPt - marginPt * 2;
  const centerX = widthPt / 2;

  const isA4 = paper.id === 'a4';
  const aspectClass = isA4 ? 'aspect-[595.28/841.89]' : 'aspect-[612/792]';

  // Active daily dosing slots (3 default: AM / Noon / Eve; + Bedtime when enabled)
  const activeSlots = data.includeBedtime
    ? SLOT_DEFINITIONS
    : SLOT_DEFINITIONS.slice(0, 3);

  // Vertical layout math (strictly inside 36 pt safe margins on both Letter & A4)
  const headerH = hc ? 58 : 52;
  const headerTopY = innerY;
  const alertTopY = headerTopY + headerH + 8;
  const alertH = hc ? 26 : 23;

  const tableTopY = alertTopY + alertH + 11;
  const tableHeaderH = hc ? 25 : 23;
  const initialsRowH = hc ? 28 : 26;

  const footerReservedH = 20;
  const footerY = innerY + innerH - 3;

  const bottomZoneGap = 14;
  const bottomZoneH = isA4 ? (hc ? 218 : 222) : hc ? 198 : 204;
  const bottomZoneTopY = innerY + innerH - footerReservedH - bottomZoneH;

  const medRowsAvailableH =
    bottomZoneTopY - bottomZoneGap - (tableTopY + tableHeaderH + initialsRowH);
  const medRowH = medRowsAvailableH / MAX_MEDICATION_ROWS;
  const subRowH = medRowH / activeSlots.length;

  // Horizontal column math for 7-day medication grid
  const medColW = Math.round(innerW * 0.31);
  const slotColW = hc ? 38 : 35;
  const dayAreaW = innerW - medColW - slotColW;
  const dayColW = dayAreaW / WEEKDAYS.length;

  // Checkbox sizing tailored to 3 vs 4 slots and High Contrast mode
  const checkboxSize = data.includeBedtime
    ? hc
      ? 10.5
      : 9.5
    : hc
      ? 12.5
      : 11.2;

  // Bottom two-column split (Left: Follow-Up Visits + Handoff Notes, Right: Emergency Contacts)
  const bottomColGap = 16;
  const leftColW = Math.round(innerW * 0.525);
  const rightColW = innerW - leftColW - bottomColGap;
  const rightColX = innerX + leftColW + bottomColGap;

  // Left sub-blocks
  const visitsBlockH = Math.round(bottomZoneH * 0.54);
  const handoffTopY = bottomZoneTopY + visitsBlockH + 10;
  const handoffBlockH = bottomZoneH - visitsBlockH - 10;

  // Display text values
  const displayTitle = clampText(
    data.sheetTitle || 'Weekly Medication & Caregiver Tracker',
    hc ? 34 : 40
  );
  const displayPatient = clampText(data.patientName, 24);
  const displayWeek = clampText(data.weekOf, 24);
  const displayAllergies = clampText(data.allergies, hc ? 58 : 74);

  const contactRows: { label: string; entry: ContactEntry }[] = [
    { label: 'PRIMARY FAMILY', entry: data.primaryContact },
    { label: 'BACKUP FAMILY', entry: data.secondaryContact },
    { label: 'PRIMARY DOCTOR', entry: data.doctorContact },
    { label: 'PHARMACY', entry: data.pharmacyContact },
  ];

  // Handoff note lines
  const handoffLines = wrapLines(data.handoffNote, hc ? 42 : 52, 1);
  const handoffLineCount = 3;
  const handoffStartLineY = handoffTopY + 26;
  const handoffLineStep = (handoffBlockH - 30) / (handoffLineCount - 1);

  const initialsTopY = tableTopY + tableHeaderH + medRowH * MAX_MEDICATION_ROWS;

  return (
    <div
      className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
    >
      <svg
        ref={(el) => onRegisterSvg(0, el)}
        xmlns="http://www.w3.org/2000/svg"
        width={widthPt}
        height={heightPt}
        viewBox={`0 0 ${widthPt} ${heightPt}`}
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-auto block"
        role="img"
        aria-label={`${displayTitle} - Page 1 of 1`}
      >
        {/* Full-bleed flat paper background */}
        <rect x={0} y={0} width={widthPt} height={heightPt} fill={palette.pageFill} />

        {/* 1. HEADER & PATIENT PROFILE BAND */}
        <g>
          {palette.headerBandFill ? (
            <rect
              x={innerX}
              y={headerTopY}
              width={innerW}
              height={headerH}
              rx={4}
              fill={palette.headerBandFill}
            />
          ) : (
            <line
              x1={innerX}
              y1={headerTopY + headerH}
              x2={innerX + innerW}
              y2={headerTopY + headerH}
              stroke={palette.sectionRuleStroke}
              strokeWidth={1.25}
            />
          )}

          {/* Minimal pure-vector care cross emblem */}
          <rect
            x={innerX + (palette.headerBandFill ? 11 : 0)}
            y={headerTopY + (hc ? 15 : 13)}
            width={22}
            height={22}
            rx={4}
            fill={palette.emblemBgFill}
          />
          <rect
            x={innerX + (palette.headerBandFill ? 11 : 0) + 9}
            y={headerTopY + (hc ? 15 : 13) + 4.5}
            width={4}
            height={13}
            rx={0.8}
            fill={palette.emblemCrossFill}
          />
          <rect
            x={innerX + (palette.headerBandFill ? 11 : 0) + 4.5}
            y={headerTopY + (hc ? 15 : 13) + 9}
            width={13}
            height={4}
            rx={0.8}
            fill={palette.emblemCrossFill}
          />

          {/* Title & Subtitle */}
          <text
            x={innerX + (palette.headerBandFill ? 42 : 30)}
            y={headerTopY + (hc ? 26 : 23)}
            fill={palette.headerTitleFill}
            fontFamily={palette.titleFont}
            fontSize={hc ? 15.5 : 14.5}
            fontWeight={700}
            dominantBaseline="alphabetic"
          >
            {displayTitle}
          </text>
          <text
            x={innerX + (palette.headerBandFill ? 42 : 30)}
            y={headerTopY + (hc ? 42 : 38)}
            fill={palette.headerSubtitleFill}
            fontFamily={palette.bodyFont}
            fontSize={hc ? 9.2 : 8.5}
            fontWeight={hc ? 600 : 400}
            dominantBaseline="alphabetic"
          >
            {`7-Day Home Medication Log · ${
              data.includeBedtime ? 'AM / Noon / Eve / Bed' : 'AM / Noon / Eve'
            }`}
          </text>

          {/* Right-aligned Patient Name & Week Of */}
          <g>
            <text
              x={innerX + innerW - (palette.headerBandFill ? 12 : 0)}
              y={headerTopY + (hc ? 24 : 21)}
              fill={palette.headerMetaValueFill}
              fontFamily={palette.bodyFont}
              fontSize={hc ? 10 : 9.2}
              fontWeight={700}
              textAnchor="end"
              dominantBaseline="alphabetic"
            >
              {displayPatient ? `Patient: ${displayPatient}` : 'Patient: ________________'}
            </text>
            <text
              x={innerX + innerW - (palette.headerBandFill ? 12 : 0)}
              y={headerTopY + (hc ? 41 : 37)}
              fill={palette.headerMetaLabelFill}
              fontFamily={palette.bodyFont}
              fontSize={hc ? 9.2 : 8.5}
              fontWeight={hc ? 600 : 400}
              textAnchor="end"
              dominantBaseline="alphabetic"
            >
              {displayWeek ? `Week of: ${displayWeek}` : 'Week of: ________________'}
            </text>
          </g>
        </g>

        {/* 2. ALLERGIES & MEDICAL ALERTS STRIP */}
        <g>
          <rect
            x={innerX}
            y={alertTopY}
            width={innerW}
            height={alertH}
            rx={3}
            fill={palette.alertFill}
            stroke={palette.alertStroke}
            strokeWidth={palette.alertStrokeWidth}
          />
          <text
            x={innerX + 10}
            y={alertTopY + alertH / 2 + 3.2}
            fill={palette.alertLabelFill}
            fontFamily={palette.bodyFont}
            fontSize={hc ? 9 : 8}
            fontWeight={700}
            letterSpacing={0.4}
            dominantBaseline="alphabetic"
          >
            ALLERGIES / ALERTS:
          </text>
          <text
            x={innerX + (hc ? 128 : 114)}
            y={alertTopY + alertH / 2 + 3.2}
            fill={palette.alertTextFill}
            fontFamily={palette.bodyFont}
            fontSize={hc ? 9.4 : 8.6}
            fontWeight={hc ? 700 : 600}
            dominantBaseline="alphabetic"
          >
            {displayAllergies || 'None noted — write critical allergies or dosing cautions here'}
          </text>
        </g>

        {/* 3. 7-DAY WEEKLY MEDICATION SCHEDULE MATRIX */}
        <g>
          {/* Table Header Row */}
          <rect
            x={innerX}
            y={tableTopY}
            width={innerW}
            height={tableHeaderH}
            rx={data.themeId === 'ink-saver' ? 0 : 3}
            fill={palette.tableHeaderFill}
          />
          {data.themeId === 'ink-saver' || hc ? (
            <line
              x1={innerX}
              y1={tableTopY + tableHeaderH}
              x2={innerX + innerW}
              y2={tableTopY + tableHeaderH}
              stroke={palette.sectionRuleStroke}
              strokeWidth={palette.sectionRuleWidth}
            />
          ) : null}

          <text
            x={innerX + 8}
            y={tableTopY + tableHeaderH / 2 + 3}
            fill={palette.tableHeaderText}
            fontFamily={palette.bodyFont}
            fontSize={hc ? 9.2 : 8.2}
            fontWeight={700}
            letterSpacing={0.4}
            dominantBaseline="alphabetic"
          >
            MEDICATION &amp; DOSAGE
          </text>

          <text
            x={innerX + medColW + slotColW / 2}
            y={tableTopY + tableHeaderH / 2 + 3}
            fill={palette.tableHeaderText}
            fontFamily={palette.bodyFont}
            fontSize={hc ? 8.8 : 7.8}
            fontWeight={700}
            textAnchor="middle"
            letterSpacing={0.3}
            dominantBaseline="alphabetic"
          >
            TIME
          </text>

          {WEEKDAYS.map((day, dIdx) => {
            const dayCenterX = innerX + medColW + slotColW + (dIdx + 0.5) * dayColW;
            return (
              <text
                key={day}
                x={dayCenterX}
                y={tableTopY + tableHeaderH / 2 + 3}
                fill={palette.tableHeaderText}
                fontFamily={palette.bodyFont}
                fontSize={hc ? 9.2 : 8.2}
                fontWeight={700}
                textAnchor="middle"
                letterSpacing={0.4}
                dominantBaseline="alphabetic"
              >
                {day}
              </text>
            );
          })}

          {/* 6 Medication Rows (populated rows + clean blank write-in rows) */}
          {Array.from({ length: MAX_MEDICATION_ROWS }, (_, rowIdx) => {
            const med = data.medications[rowIdx];
            const isPopulated = Boolean(med && (med.name.trim() || med.dosage.trim()));
            const rowTopY = tableTopY + tableHeaderH + rowIdx * medRowH;
            const rowBottomY = rowTopY + medRowH;
            const useAltFill = rowIdx % 2 === 1 && palette.altRowFill !== '#FFFFFF';

            const medNameText = isPopulated
              ? clampText(med.name || 'Unnamed Medication', hc ? 20 : 24)
              : '';
            const dosageLines = isPopulated
              ? wrapLines(med.dosage, hc ? 22 : 27, 2)
              : [];

            return (
              <g key={`med-row-${rowIdx}`}>
                {useAltFill ? (
                  <rect
                    x={innerX}
                    y={rowTopY}
                    width={innerW}
                    height={medRowH}
                    fill={palette.altRowFill}
                  />
                ) : null}

                {/* Subtle vertical guide between Medication info and Time Slot column */}
                <line
                  x1={innerX + medColW}
                  y1={rowTopY}
                  x2={innerX + medColW}
                  y2={rowBottomY}
                  stroke={palette.colGuideStroke}
                  strokeWidth={0.5}
                />

                {/* Subtle vertical guide between Time Slot column and Mon */}
                <line
                  x1={innerX + medColW + slotColW}
                  y1={rowTopY}
                  x2={innerX + medColW + slotColW}
                  y2={rowBottomY}
                  stroke={palette.colGuideStroke}
                  strokeWidth={0.5}
                />

                {/* Subtle vertical day column guides */}
                {WEEKDAYS.slice(1).map((day, i) => {
                  const xLine = innerX + medColW + slotColW + (i + 1) * dayColW;
                  return (
                    <line
                      key={`col-guide-${rowIdx}-${day}`}
                      x1={xLine}
                      y1={rowTopY}
                      x2={xLine}
                      y2={rowBottomY}
                      stroke={palette.colGuideStroke}
                      strokeWidth={0.45}
                    />
                  );
                })}

                {/* Left Medication Info Cell */}
                {isPopulated ? (
                  <g>
                    <text
                      x={innerX + 8}
                      y={rowTopY + (dosageLines.length > 1 ? 16 : 20)}
                      fill={palette.headingFill}
                      fontFamily={palette.bodyFont}
                      fontSize={hc ? 10.4 : 9.4}
                      fontWeight={700}
                      dominantBaseline="alphabetic"
                    >
                      {`${rowIdx + 1}. ${medNameText}`}
                    </text>
                    {dosageLines.map((line, lIdx) => (
                      <text
                        key={`dosage-${rowIdx}-${lIdx}`}
                        x={innerX + 18}
                        y={
                          rowTopY +
                          (dosageLines.length > 1 ? 28.5 : 33) +
                          lIdx * (hc ? 11.5 : 10.5)
                        }
                        fill={palette.mutedFill}
                        fontFamily={palette.bodyFont}
                        fontSize={hc ? 8.6 : 7.8}
                        fontWeight={hc ? 600 : 400}
                        dominantBaseline="alphabetic"
                      >
                        {line}
                      </text>
                    ))}
                  </g>
                ) : (
                  /* Blank writable medication row for pen additions */
                  <g>
                    <text
                      x={innerX + 8}
                      y={rowTopY + 21}
                      fill={palette.mutedFill}
                      fontFamily={palette.bodyFont}
                      fontSize={hc ? 9.5 : 8.5}
                      fontWeight={600}
                      dominantBaseline="alphabetic"
                    >
                      {`${rowIdx + 1}.`}
                    </text>
                    <line
                      x1={innerX + 22}
                      y1={rowTopY + 22}
                      x2={innerX + medColW - 10}
                      y2={rowTopY + 22}
                      stroke={palette.writeLineStroke}
                      strokeWidth={0.65}
                    />
                    <line
                      x1={innerX + 22}
                      y1={rowTopY + 38}
                      x2={innerX + medColW - 10}
                      y2={rowTopY + 38}
                      stroke={palette.writeLineStroke}
                      strokeWidth={0.5}
                      strokeDasharray="2 2"
                    />
                  </g>
                )}

                {/* Horizontal Time Slot Sub-Rows & 7-Day Checkboxes */}
                {activeSlots.map((slot, sIdx) => {
                  const subCenterY = rowTopY + (sIdx + 0.5) * subRowH;
                  const isScheduled = !isPopulated || Boolean(med[slot.key]);

                  return (
                    <g key={`slot-${rowIdx}-${slot.key}`}>
                      <text
                        x={innerX + medColW + slotColW / 2}
                        y={subCenterY + 2.8}
                        fill={
                          isScheduled ? palette.slotActiveFill : palette.slotInactiveFill
                        }
                        fontFamily={palette.bodyFont}
                        fontSize={
                          data.includeBedtime
                            ? hc
                              ? 7.8
                              : 7.1
                            : hc
                              ? 8.4
                              : 7.6
                        }
                        fontWeight={isScheduled ? 700 : 400}
                        textAnchor="middle"
                        dominantBaseline="alphabetic"
                      >
                        {slot.label}
                      </text>

                      {WEEKDAYS.map((day, dIdx) => {
                        const dayCenterX =
                          innerX + medColW + slotColW + (dIdx + 0.5) * dayColW;

                        if (isScheduled) {
                          return (
                            <rect
                              key={`cb-${rowIdx}-${slot.key}-${day}`}
                              x={dayCenterX - checkboxSize / 2}
                              y={subCenterY - checkboxSize / 2}
                              width={checkboxSize}
                              height={checkboxSize}
                              rx={1.5}
                              fill="#FFFFFF"
                              stroke={palette.checkboxStroke}
                              strokeWidth={palette.checkboxStrokeWidth}
                            />
                          );
                        }

                        return (
                          <line
                            key={`dash-${rowIdx}-${slot.key}-${day}`}
                            x1={dayCenterX - 3.5}
                            y1={subCenterY}
                            x2={dayCenterX + 3.5}
                            y2={subCenterY}
                            stroke={palette.inactiveDashStroke}
                            strokeWidth={0.85}
                          />
                        );
                      })}
                    </g>
                  );
                })}

                {/* Row Separator */}
                <line
                  x1={innerX}
                  y1={rowBottomY}
                  x2={innerX + innerW}
                  y2={rowBottomY}
                  stroke={palette.rowRuleStroke}
                  strokeWidth={palette.rowRuleWidth}
                />
              </g>
            );
          })}

          {/* Caregiver Daily Initials Sign-Off Row */}
          <g>
            <rect
              x={innerX}
              y={initialsTopY}
              width={innerW}
              height={initialsRowH}
              fill={palette.initialsBandFill}
            />
            <line
              x1={innerX}
              y1={initialsTopY}
              x2={innerX + innerW}
              y2={initialsTopY}
              stroke={palette.sectionRuleStroke}
              strokeWidth={palette.sectionRuleWidth}
            />
            <line
              x1={innerX}
              y1={initialsTopY + initialsRowH}
              x2={innerX + innerW}
              y2={initialsTopY + initialsRowH}
              stroke={palette.sectionRuleStroke}
              strokeWidth={palette.sectionRuleWidth}
            />

            <text
              x={innerX + 8}
              y={initialsTopY + 11.5}
              fill={palette.headingFill}
              fontFamily={palette.bodyFont}
              fontSize={hc ? 8.8 : 8}
              fontWeight={700}
              letterSpacing={0.3}
              dominantBaseline="alphabetic"
            >
              CAREGIVER INITIALS
            </text>
            <text
              x={innerX + 8}
              y={initialsTopY + 21.5}
              fill={palette.mutedFill}
              fontFamily={palette.bodyFont}
              fontSize={hc ? 7.5 : 7}
              fontWeight={400}
              dominantBaseline="alphabetic"
            >
              Sign daily after verifying doses
            </text>

            {WEEKDAYS.map((day, dIdx) => {
              const dayCenterX = innerX + medColW + slotColW + (dIdx + 0.5) * dayColW;
              return (
                <line
                  key={`init-line-${day}`}
                  x1={dayCenterX - 14}
                  y1={initialsTopY + initialsRowH - 7}
                  x2={dayCenterX + 14}
                  y2={initialsTopY + initialsRowH - 7}
                  stroke={palette.writeLineStroke}
                  strokeWidth={hc ? 1 : 0.75}
                />
              );
            })}
          </g>
        </g>

        {/* 4. BOTTOM TWO-COLUMN COORDINATION ZONE */}
        <g>
          {/* LEFT COLUMN: Upcoming Follow-Up Visits */}
          <g>
            <text
              x={innerX}
              y={bottomZoneTopY + 10}
              fill={palette.headingFill}
              fontFamily={palette.bodyFont}
              fontSize={hc ? 9.6 : 8.6}
              fontWeight={700}
              letterSpacing={0.4}
              dominantBaseline="alphabetic"
            >
              UPCOMING FOLLOW-UP VISITS
            </text>
            <line
              x1={innerX}
              y1={bottomZoneTopY + 15}
              x2={innerX + leftColW}
              y2={bottomZoneTopY + 15}
              stroke={palette.sectionRuleStroke}
              strokeWidth={palette.sectionRuleWidth}
            />

            {Array.from({ length: MAX_APPOINTMENT_ROWS }, (_, aIdx) => {
              const appt = data.appointments[aIdx];
              const hasAppt = Boolean(
                appt && (appt.dateTime.trim() || appt.provider.trim() || appt.purpose.trim())
              );
              const rowSpan = (visitsBlockH - 22) / MAX_APPOINTMENT_ROWS;
              const yStart = bottomZoneTopY + 21 + aIdx * rowSpan;

              const headerSummary = hasAppt
                ? [appt.dateTime.trim(), appt.provider.trim()].filter(Boolean).join(' · ')
                : '';

              return (
                <g key={`appt-${aIdx}`}>
                  {hasAppt ? (
                    <>
                      <circle
                        cx={innerX + 4}
                        cy={yStart + 5.5}
                        r={2}
                        fill={palette.headingFill}
                      />
                      <text
                        x={innerX + 12}
                        y={yStart + 8.5}
                        fill={palette.headingFill}
                        fontFamily={palette.bodyFont}
                        fontSize={hc ? 9.2 : 8.5}
                        fontWeight={700}
                        dominantBaseline="alphabetic"
                      >
                        {clampText(headerSummary, hc ? 38 : 44)}
                      </text>
                      <text
                        x={innerX + 12}
                        y={yStart + 20}
                        fill={palette.mutedFill}
                        fontFamily={palette.bodyFont}
                        fontSize={hc ? 8.3 : 7.7}
                        fontWeight={hc ? 600 : 400}
                        dominantBaseline="alphabetic"
                      >
                        {clampText(
                          appt.purpose || 'Notes / preparation instructions',
                          hc ? 42 : 50
                        )}
                      </text>
                    </>
                  ) : (
                    <>
                      <circle
                        cx={innerX + 4}
                        cy={yStart + 10}
                        r={1.8}
                        fill="none"
                        stroke={palette.mutedFill}
                        strokeWidth={0.75}
                      />
                      <line
                        x1={innerX + 12}
                        y1={yStart + 12}
                        x2={innerX + leftColW}
                        y2={yStart + 12}
                        stroke={palette.writeLineStroke}
                        strokeWidth={0.6}
                      />
                      <text
                        x={innerX + 12}
                        y={yStart + 21.5}
                        fill={palette.slotInactiveFill}
                        fontFamily={palette.bodyFont}
                        fontSize={6.8}
                        dominantBaseline="alphabetic"
                      >
                        Date / Time · Clinic or Doctor · Visit Purpose
                      </text>
                    </>
                  )}
                </g>
              );
            })}
          </g>

          {/* LEFT COLUMN: Caregiver Handoff Notes */}
          <g>
            <text
              x={innerX}
              y={handoffTopY + 10}
              fill={palette.headingFill}
              fontFamily={palette.bodyFont}
              fontSize={hc ? 9.6 : 8.6}
              fontWeight={700}
              letterSpacing={0.4}
              dominantBaseline="alphabetic"
            >
              CAREGIVER HANDOFF NOTES
            </text>
            <line
              x1={innerX}
              y1={handoffTopY + 15}
              x2={innerX + leftColW}
              y2={handoffTopY + 15}
              stroke={palette.sectionRuleStroke}
              strokeWidth={palette.sectionRuleWidth}
            />

            {Array.from({ length: handoffLineCount }, (_, lIdx) => {
              const lineY = handoffStartLineY + lIdx * handoffLineStep + 6;
              const prefillText = lIdx === 0 ? handoffLines[0] : '';
              return (
                <g key={`handoff-line-${lIdx}`}>
                  {prefillText ? (
                    <text
                      x={innerX + 2}
                      y={lineY - 3.5}
                      fill={palette.bodyFill}
                      fontFamily={palette.bodyFont}
                      fontSize={hc ? 8.6 : 8}
                      fontWeight={hc ? 600 : 400}
                      dominantBaseline="alphabetic"
                    >
                      {prefillText}
                    </text>
                  ) : null}
                  <line
                    x1={innerX}
                    y1={lineY}
                    x2={innerX + leftColW}
                    y2={lineY}
                    stroke={palette.writeLineStroke}
                    strokeWidth={0.65}
                  />
                </g>
              );
            })}
          </g>

          {/* RIGHT COLUMN: Emergency Contacts & Care Team */}
          <g>
            {palette.contactCardFill ? (
              <rect
                x={rightColX}
                y={bottomZoneTopY}
                width={rightColW}
                height={bottomZoneH}
                rx={4}
                fill={palette.contactCardFill}
                stroke={palette.contactCardStroke ?? 'none'}
                strokeWidth={hc ? 1.25 : 0.75}
              />
            ) : null}

            {(() => {
              const padX = palette.contactCardFill ? 11 : 0;
              const boxX = rightColX + padX;
              const boxW = rightColW - padX * 2;
              const titleY = bottomZoneTopY + (palette.contactCardFill ? 17 : 10);
              const ruleY = titleY + 5;
              const emergencyH = 22;
              const emergencyTopY =
                bottomZoneTopY + bottomZoneH - emergencyH - (palette.contactCardFill ? 8 : 0);
              const contactsAreaTopY = ruleY + 8;
              const contactsAreaH = emergencyTopY - contactsAreaTopY - 6;
              const contactRowH = contactsAreaH / contactRows.length;

              return (
                <>
                  <text
                    x={boxX}
                    y={titleY}
                    fill={palette.headingFill}
                    fontFamily={palette.bodyFont}
                    fontSize={hc ? 9.6 : 8.6}
                    fontWeight={700}
                    letterSpacing={0.4}
                    dominantBaseline="alphabetic"
                  >
                    EMERGENCY CONTACTS
                  </text>
                  <line
                    x1={boxX}
                    y1={ruleY}
                    x2={boxX + boxW}
                    y2={ruleY}
                    stroke={palette.sectionRuleStroke}
                    strokeWidth={palette.sectionRuleWidth}
                  />

                  {contactRows.map(({ label, entry }, cIdx) => {
                    const rowY = contactsAreaTopY + cIdx * contactRowH;
                    const nameWithRole = [
                      entry.name.trim(),
                      entry.role.trim() ? `(${entry.role.trim()})` : '',
                    ]
                      .filter(Boolean)
                      .join(' ');
                    const phoneText = entry.phone.trim();

                    return (
                      <g key={label}>
                        <text
                          x={boxX}
                          y={rowY + 8}
                          fill={palette.mutedFill}
                          fontFamily={palette.bodyFont}
                          fontSize={hc ? 7.4 : 6.8}
                          fontWeight={700}
                          letterSpacing={0.4}
                          dominantBaseline="alphabetic"
                        >
                          {label}
                        </text>

                        {nameWithRole || phoneText ? (
                          <>
                            <text
                              x={boxX}
                              y={rowY + 20.5}
                              fill={palette.bodyFill}
                              fontFamily={palette.bodyFont}
                              fontSize={hc ? 9.1 : 8.4}
                              fontWeight={600}
                              dominantBaseline="alphabetic"
                            >
                              {clampText(nameWithRole || '—', hc ? 18 : 22)}
                            </text>
                            <text
                              x={boxX + boxW}
                              y={rowY + 20.5}
                              fill={palette.headingFill}
                              fontFamily={palette.monoFont}
                              fontSize={hc ? 9.2 : 8.4}
                              fontWeight={700}
                              textAnchor="end"
                              dominantBaseline="alphabetic"
                            >
                              {clampText(phoneText || '____________', 15)}
                            </text>
                          </>
                        ) : (
                          <line
                            x1={boxX}
                            y1={rowY + 21}
                            x2={boxX + boxW}
                            y2={rowY + 21}
                            stroke={palette.writeLineStroke}
                            strokeWidth={0.6}
                          />
                        )}

                        {cIdx < contactRows.length - 1 ? (
                          <line
                            x1={boxX}
                            y1={rowY + contactRowH - 3}
                            x2={boxX + boxW}
                            y2={rowY + contactRowH - 3}
                            stroke={palette.colGuideStroke}
                            strokeWidth={0.5}
                          />
                        ) : null}
                      </g>
                    );
                  })}

                  {/* Emergency 911 / Poison Control Bar */}
                  <rect
                    x={boxX}
                    y={emergencyTopY}
                    width={boxW}
                    height={emergencyH}
                    rx={3}
                    fill={palette.emergencyFill}
                    stroke={
                      data.themeId === 'ink-saver' ? palette.sectionRuleStroke : 'none'
                    }
                    strokeWidth={data.themeId === 'ink-saver' ? 0.85 : 0}
                  />
                  <text
                    x={boxX + boxW / 2}
                    y={emergencyTopY + emergencyH / 2 + 3}
                    fill={palette.emergencyTextFill}
                    fontFamily={palette.bodyFont}
                    fontSize={hc ? 8.3 : 7.6}
                    fontWeight={700}
                    textAnchor="middle"
                    dominantBaseline="alphabetic"
                  >
                    {clampText(
                      data.emergencyLine || 'Emergency: Call 911 · Poison Control: 1-800-222-1222',
                      hc ? 36 : 44
                    )}
                  </text>
                </>
              );
            })()}
          </g>
        </g>

        {/* 5. FOOTER METADATA & CONDITIONAL FREE-TIER CENTERED WATERMARK */}
        <g>
          <text
            x={innerX}
            y={footerY}
            fill={palette.mutedFill}
            fontFamily={palette.monoFont}
            fontSize={7.5}
            dominantBaseline="alphabetic"
          >
            {`${paper.shortLabel} (${widthPt} × ${heightPt} pt)`}
          </text>

          {showFreeWatermark ? (
            <text
              x={centerX}
              y={footerY}
              fill="#999999"
              fontFamily={palette.bodyFont}
              fontSize={7.8}
              fontWeight={400}
              letterSpacing={0.4}
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              PrintReadyTool.com
            </text>
          ) : null}

          <text
            x={innerX + innerW}
            y={footerY}
            fill={palette.headingFill}
            fontFamily={palette.monoFont}
            fontSize={7.5}
            fontWeight={700}
            textAnchor="end"
            dominantBaseline="alphabetic"
          >
            Page 1 of 1
          </text>
        </g>
      </svg>
    </div>
  );
}
