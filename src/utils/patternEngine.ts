import { jsPDF } from 'jspdf';
import {
  MeasurementBasis,
  MeasurementUnit,
  PatternGarmentType,
  PatternSettings,
} from '../types';
import { cmToInch, inchToCm, round2 } from './formatters';

export interface PatternPiece {
  id: string;
  label: string;
  labelBn: string;
  cutQty: string;
  onFold: boolean;
  /** Offset origin in inches for sheet layout */
  x: number;
  y: number;
  width: number;
  height: number;
  /** Main stitching line polygon/path in local inches */
  stitchPath: string;
  /** Outer cut line polygon/path including seam/hem allowance in local inches */
  cutPath: string;
  /** Optional dart polylines in local inches */
  darts?: Array<{ points: string; label?: string }>;
  /** Grainline arrow in local inches */
  grainline: { x1: number; y1: number; x2: number; y2: number };
  /** Fold line indicator (x=0 vertical or top edge) */
  foldLine?: { x1: number; y1: number; x2: number; y2: number };
  /** Dimension annotations in local inches */
  dimensions: Array<{ x1: number; y1: number; x2: number; y2: number; text: string }>;
}

export interface FormulaBreakdownRow {
  label: string;
  labelBn: string;
  formula: string;
  valueInch: number;
  displayValue: string;
}

export interface PatternDraftResult {
  garmentType: PatternGarmentType;
  pieces: PatternPiece[];
  sheetWidthInch: number;
  sheetHeightInch: number;
  warnings: string[];
  breakdown: FormulaBreakdownRow[];
  isValid: boolean;
  easeAppliedInch: number;
}

export const DEFAULT_PATTERN_MEASUREMENTS_INCH: Record<PatternGarmentType, Record<string, number>> = {
  kameez: {
    fullLength: 42,
    chest: 38,
    waist: 33,
    hip: 40,
    shoulder: 14.5,
    armhole: 16.5,
    neckWidth: 6,
    frontNeckDepth: 6.5,
    backNeckDepth: 4.5,
    sleeveLength: 18,
    sleeveOpening: 9.5,
    upperArm: 13,
    bottomWidth: 23,
    waistLength: 15,
    hipDepth: 21,
  },
  blouse: {
    blouseLength: 15,
    bust: 36,
    waist: 30,
    shoulder: 14,
    armhole: 16,
    neckWidth: 6,
    frontNeckDepth: 6.5,
    backNeckDepth: 8.5,
    sleeveLength: 10,
    sleeveOpening: 11.5,
    bustPointDistance: 7.5,
    shoulderToBustPoint: 10,
    dartMeasurement: 1.5,
  },
  tshirt: {
    bodyLength: 28,
    chest: 40,
    shoulder: 17.5,
    neckWidth: 7,
    frontNeckDepth: 3.5,
    backNeckDepth: 1.25,
    sleeveLength: 8.5,
    sleeveOpening: 13,
    bottomWidth: 20,
    ribWidth: 0.75,
  },
  shirt: {
    fullLength: 29,
    chest: 40,
    waist: 36,
    hip: 40,
    shoulder: 17.5,
    neck: 15.5,
    armhole: 18.5,
    sleeveLength: 24,
    cuff: 9.5,
    bottomWidth: 20.5,
  },
  trouser: {
    fullLength: 39,
    waist: 32,
    hip: 39,
    crotchDepth: 10.5,
    thigh: 23,
    knee: 16,
    kneeLength: 20,
    bottomOpening: 14,
    waistbandWidth: 1.5,
  },
  skirt: {
    fullLength: 36,
    waist: 28,
    hip: 38,
    hipDepth: 8,
    bottomRound: 68,
    waistbandWidth: 1.5,
    flare: 12,
  },
};

function fmt(n: number): string {
  return (Math.round(n * 100) / 100).toString();
}

function fmtUnit(inch: number, unit: MeasurementUnit): string {
  return unit === 'cm' ? `${fmt(inchToCm(inch))} cm` : `${fmt(inch)}"`;
}

function rectCutOffset(w: number, h: number, sa: number, hem: number, onFoldLeft: boolean): string {
  const xL = onFoldLeft ? 0 : -sa;
  const xR = w + sa;
  const yT = -sa;
  const yB = h + hem;
  return `M ${fmt(xL)} ${fmt(yT)} L ${fmt(xR)} ${fmt(yT)} L ${fmt(xR)} ${fmt(yB)} L ${fmt(xL)} ${fmt(yB)} Z`;
}

function computeTotalEase(settings: PatternSettings, basis: MeasurementBasis): number {
  if (basis === 'finished') {
    // Finished garment measurements already include wearing ease
    return settings.designEaseInch;
  }
  const fitBonus = settings.fit === 'loose' ? 2 : settings.fit === 'slim' ? -0.5 : 0;
  const knitAdjust = settings.fabricType === 'knit' ? -Math.min(settings.stretchPercent, 35) * 0.08 : 0;
  return round2(Math.max(-2, settings.wearingEaseInch + settings.designEaseInch + fitBonus + knitAdjust));
}

/**
 * Generates real parametric 2D garment block patterns in inches.
 */
export function generateGarmentPattern(
  garmentType: PatternGarmentType,
  rawMeasurements: Record<string, number>,
  inputUnit: MeasurementUnit,
  basis: MeasurementBasis,
  settings: PatternSettings
): PatternDraftResult {
  const m = (key: string, fallback: number): number => {
    const val = rawMeasurements[key];
    if (val === undefined || val === null || !Number.isFinite(val) || val <= 0) {
      return fallback;
    }
    return inputUnit === 'cm' ? cmToInch(val) : val;
  };

  const warnings: string[] = [];
  const breakdown: FormulaBreakdownRow[] = [];
  const pieces: PatternPiece[] = [];
  const sa = Math.max(0.25, settings.seamAllowanceInch || 0.5);
  const hem = Math.max(0.5, settings.hemAllowanceInch || 1.5);
  const ease = computeTotalEase(settings, basis);

  const pushRow = (label: string, labelBn: string, formula: string, valueInch: number) => {
    breakdown.push({ label, labelBn, formula, valueInch: round2(valueInch), displayValue: fmtUnit(valueInch, inputUnit) });
  };

  const ov = settings.formulaOverrides || {};
  const shoulderDrop = ov.shoulderDrop ?? 0.75;

  if (garmentType === 'kameez') {
    const L = m('fullLength', 42);
    const C = m('chest', 38);
    const W = m('waist', 33);
    const H = m('hip', 40);
    const S = m('shoulder', 14.5);
    const AH = m('armhole', 16.5);
    const NW = m('neckWidth', 6);
    const FND = m('frontNeckDepth', 6.5);
    const BND = m('backNeckDepth', 4.5);
    const SL = m('sleeveLength', 18);
    const SO = m('sleeveOpening', 9.5);
    const UA = m('upperArm', 13);
    const BW = m('bottomWidth', 23);
    const WL = m('waistLength', 15);
    const HD = m('hipDepth', 21);

    if (W > C + 12) warnings.push('Waist is unusually larger than Chest. Please verify measurements.');
    if (H < W - 4) warnings.push('Hip is smaller than Waist. Verify customer hip measurement.');
    if (S > C * 0.55) warnings.push('Shoulder width seems too wide relative to Chest.');
    if (HD >= L) warnings.push('Hip depth must be less than Full Length.');
    if (WL >= HD) warnings.push('Waist length should be less than Hip depth.');
    if (NW >= S - 1) warnings.push('Neck width leaves almost no shoulder seam.');

    const halfShoulder = S / 2;
    const armDepth = ov.armholeDepth ?? Math.max(5.5, AH / 2 - 1);
    const chestQ = (C + ease) / 4;
    const waistQ = (W + ease) / 4;
    const hipQ = (H + ease) / 4;
    const bottomHalf = Math.max(hipQ, BW / 2);
    const neckHalf = NW / 2;

    pushRow('Quarter Chest', 'বুকের ১/৪ অংশ', `(Chest ${fmt(C)} + Ease ${fmt(ease)}) / 4`, chestQ);
    pushRow('Quarter Waist', 'কোমরের ১/৪ অংশ', `(Waist ${fmt(W)} + Ease ${fmt(ease)}) / 4`, waistQ);
    pushRow('Quarter Hip', 'হিপের ১/৪ অংশ', `(Hip ${fmt(H)} + Ease ${fmt(ease)}) / 4`, hipQ);
    pushRow('Half Shoulder', 'কাঁধের ১/২ অংশ', `Shoulder / 2`, halfShoulder);
    pushRow('Armhole Depth', 'বগলের গভীরতা', `Armhole/2 - 1`, armDepth);
    pushRow('Half Bottom Flare', 'নিচের ঘের ১/২', `max(Hip/4, BottomWidth/2)`, bottomHalf);

    const buildBodice = (id: string, label: string, labelBn: string, neckD: number, isFront: boolean, ox: number): PatternPiece => {
      const ahCurveX = isFront ? halfShoulder - 0.6 : halfShoulder - 0.2;
      const stitch = [
        `M 0 ${fmt(neckD)}`,
        `Q ${fmt(neckHalf * 0.85)} ${fmt(neckD)}, ${fmt(neckHalf)} 0`,
        `L ${fmt(halfShoulder)} ${fmt(shoulderDrop)}`,
        `Q ${fmt(ahCurveX)} ${fmt(armDepth * 0.72)}, ${fmt(chestQ)} ${fmt(armDepth)}`,
        `Q ${fmt(waistQ)} ${fmt((armDepth + WL) / 2)}, ${fmt(waistQ)} ${fmt(WL)}`,
        `L ${fmt(hipQ)} ${fmt(HD)}`,
        `L ${fmt(bottomHalf)} ${fmt(L)}`,
        `L 0 ${fmt(L)}`,
        'Z',
      ].join(' ');

      const cut = [
        `M 0 ${fmt(Math.max(0, neckD - 0.35))}`,
        `Q ${fmt(neckHalf * 0.85)} ${fmt(Math.max(0, neckD - 0.35))}, ${fmt(neckHalf)} ${fmt(-sa * 0.6)}`,
        `L ${fmt(halfShoulder + sa * 0.7)} ${fmt(shoulderDrop - sa * 0.6)}`,
        `Q ${fmt(ahCurveX + sa * 0.5)} ${fmt(armDepth * 0.72)}, ${fmt(chestQ + sa)} ${fmt(armDepth)}`,
        `L ${fmt(waistQ + sa)} ${fmt(WL)}`,
        `L ${fmt(hipQ + sa)} ${fmt(HD)}`,
        `L ${fmt(bottomHalf + sa)} ${fmt(L + hem)}`,
        `L 0 ${fmt(L + hem)}`,
        'Z',
      ].join(' ');

      return {
        id,
        label,
        labelBn,
        cutQty: 'Cut 1 on Fold',
        onFold: true,
        x: ox,
        y: 3,
        width: Math.max(bottomHalf, chestQ),
        height: L,
        stitchPath: stitch,
        cutPath: cut,
        foldLine: { x1: 0, y1: neckD, x2: 0, y2: L },
        grainline: { x1: 2.2, y1: armDepth + 2, x2: 2.2, y2: L - 3 },
        dimensions: [
          { x1: 0, y1: armDepth, x2: chestQ, y2: armDepth, text: `Chest/4: ${fmtUnit(chestQ, inputUnit)}` },
          { x1: 0, y1: WL, x2: waistQ, y2: WL, text: `Waist/4: ${fmtUnit(waistQ, inputUnit)}` },
          { x1: 0, y1: HD, x2: hipQ, y2: HD, text: `Hip/4: ${fmtUnit(hipQ, inputUnit)}` },
          { x1: bottomHalf + 2.2, y1: 0, x2: bottomHalf + 2.2, y2: L, text: `Len: ${fmtUnit(L, inputUnit)}` },
        ],
      };
    };

    const bodiceW = Math.max(bottomHalf, chestQ);
    pieces.push(buildBodice('front', 'Kameez Front', 'কামিজ সামনের পার্ট', FND, true, 2));
    pieces.push(buildBodice('back', 'Kameez Back', 'কামিজ পিছনের পার্ট', BND, false, bodiceW + 7));

    // Sleeve piece
    const sleeveCapH = Math.max(2.75, armDepth * 0.48);
    const sleeveHalfTop = Math.max(UA / 2 + 0.5, armDepth * 0.92);
    const sleeveHalfBot = SO / 2;
    const sleeveX = (bodiceW + 7) * 2 - 2;
    const sleeveStitch = [
      `M 0 0`,
      `Q ${fmt(sleeveHalfTop * 0.55)} ${fmt(0)}, ${fmt(sleeveHalfTop)} ${fmt(sleeveCapH)}`,
      `L ${fmt(sleeveHalfBot)} ${fmt(SL)}`,
      `L 0 ${fmt(SL)}`,
      'Z',
    ].join(' ');
    const sleeveCut = [
      `M 0 ${fmt(-sa)}`,
      `Q ${fmt(sleeveHalfTop * 0.55)} ${fmt(-sa)}, ${fmt(sleeveHalfTop + sa)} ${fmt(sleeveCapH)}`,
      `L ${fmt(sleeveHalfBot + sa)} ${fmt(SL + hem)}`,
      `L 0 ${fmt(SL + hem)}`,
      'Z',
    ].join(' ');
    pieces.push({
      id: 'sleeve',
      label: 'Sleeve (Fold)',
      labelBn: 'হাতা (ভাঁজে কাটা)',
      cutQty: 'Cut 2 on Fold',
      onFold: true,
      x: sleeveX,
      y: 3,
      width: sleeveHalfTop,
      height: SL,
      stitchPath: sleeveStitch,
      cutPath: sleeveCut,
      foldLine: { x1: 0, y1: 0, x2: 0, y2: SL },
      grainline: { x1: 1.5, y1: 3, x2: 1.5, y2: SL - 2 },
      dimensions: [
        { x1: 0, y1: sleeveCapH, x2: sleeveHalfTop, y2: sleeveCapH, text: `Cap: ${fmtUnit(sleeveHalfTop, inputUnit)}` },
        { x1: 0, y1: SL - 0.5, x2: sleeveHalfBot, y2: SL - 0.5, text: `Open/2: ${fmtUnit(sleeveHalfBot, inputUnit)}` },
        { x1: sleeveHalfTop + 1.5, y1: 0, x2: sleeveHalfTop + 1.5, y2: SL, text: `SL: ${fmtUnit(SL, inputUnit)}` },
      ],
    });

    // Neck Facing Piece
    const neckPieceX = sleeveX;
    const neckPieceY = SL + 9;
    const fw = neckHalf + 1.5;
    const fh = FND + 1.5;
    pieces.push({
      id: 'neck',
      label: 'Front Neck Facing',
      labelBn: 'সামনের গলার পট্টি',
      cutQty: 'Cut 1 on Fold',
      onFold: true,
      x: neckPieceX,
      y: neckPieceY,
      width: fw,
      height: fh,
      stitchPath: `M 0 ${fmt(FND)} Q ${fmt(neckHalf * 0.9)} ${fmt(FND)}, ${fmt(neckHalf)} 0 L ${fmt(fw)} 0 Q ${fmt(fw)} ${fmt(fh)}, 0 ${fmt(fh)} Z`,
      cutPath: `M 0 ${fmt(FND - 0.3)} Q ${fmt(neckHalf * 0.9)} ${fmt(FND - 0.3)}, ${fmt(neckHalf)} ${fmt(-0.3)} L ${fmt(fw + 0.4)} ${fmt(-0.3)} Q ${fmt(fw + 0.4)} ${fmt(fh + 0.4)}, 0 ${fmt(fh + 0.4)} Z`,
      foldLine: { x1: 0, y1: FND, x2: 0, y2: fh },
      grainline: { x1: 1.2, y1: FND + 0.2, x2: 1.2, y2: fh - 0.2 },
      dimensions: [{ x1: 0, y1: -0.9, x2: neckHalf, y2: -0.9, text: `N/2: ${fmtUnit(neckHalf, inputUnit)}` }],
    });

    return {
      garmentType,
      pieces,
      sheetWidthInch: sleeveX + sleeveHalfTop + 5,
      sheetHeightInch: Math.max(L + hem + 6, neckPieceY + fh + 4),
      warnings,
      breakdown,
      isValid: warnings.length === 0,
      easeAppliedInch: ease,
    };
  }

  if (garmentType === 'blouse') {
    const L = m('blouseLength', 15);
    const B = m('bust', 36);
    const W = m('waist', 30);
    const S = m('shoulder', 14);
    const AH = m('armhole', 16);
    const NW = m('neckWidth', 6);
    const FND = m('frontNeckDepth', 6.5);
    const BND = m('backNeckDepth', 8.5);
    const SL = m('sleeveLength', 10);
    const SO = m('sleeveOpening', 11.5);
    const BPD = m('bustPointDistance', 7.5);
    const SBP = m('shoulderToBustPoint', 10);
    const DART = m('dartMeasurement', 1.5);

    if (W > B + 4) warnings.push('Waist cannot typically exceed Bust for a fitted blouse.');
    if (SBP >= L) warnings.push('Shoulder-to-bust-point distance should be less than Blouse Length.');
    if (BND > L - 1.5) warnings.push('Back neck depth leaves less than 1.5" back band.');

    const halfS = S / 2;
    const bustQ = (B + Math.min(ease, 2)) / 4;
    const waistQ = (W + Math.min(ease, 1.5)) / 4 + DART / 2;
    const armD = Math.max(5.2, AH / 2 - 1.2);
    const neckH = NW / 2;
    const dartX = BPD / 2;

    pushRow('Quarter Bust', 'বুকের ১/৪ অংশ', `(Bust + Ease)/4`, bustQ);
    pushRow('Quarter Waist + Dart', 'কোমর ১/৪ + ডার্ট', `(Waist + Ease)/4 + Dart/2`, waistQ);
    pushRow('Armhole Depth', 'বগলের গভীরতা', `Armhole/2 - 1.2`, armD);
    pushRow('Bust Point X', 'ডার্ট অবস্থান', `BustPointDist / 2`, dartX);

    const buildBlouse = (id: string, label: string, labelBn: string, neckD: number, isFront: boolean, ox: number): PatternPiece => {
      const fExtra = isFront ? 0.75 : 0;
      const stitch = [
        `M 0 ${fmt(neckD)}`,
        `Q ${fmt(neckH * 0.85)} ${fmt(neckD)}, ${fmt(neckH)} 0`,
        `L ${fmt(halfS)} ${fmt(0.6)}`,
        `Q ${fmt(halfS - (isFront ? 0.6 : 0.2))} ${fmt(armD * 0.7)}, ${fmt(bustQ)} ${fmt(armD)}`,
        `L ${fmt(waistQ)} ${fmt(L + fExtra)}`,
        `L 0 ${fmt(L + fExtra)}`,
        'Z',
      ].join(' ');
      const cut = [
        `M 0 ${fmt(Math.max(0, neckD - 0.35))}`,
        `Q ${fmt(neckH * 0.85)} ${fmt(Math.max(0, neckD - 0.35))}, ${fmt(neckH)} ${fmt(-0.35)}`,
        `L ${fmt(halfS + 0.5)} ${fmt(0.1)}`,
        `Q ${fmt(halfS)} ${fmt(armD * 0.7)}, ${fmt(bustQ + sa)} ${fmt(armD)}`,
        `L ${fmt(waistQ + sa)} ${fmt(L + fExtra + hem * 0.6)}`,
        `L 0 ${fmt(L + fExtra + hem * 0.6)}`,
        'Z',
      ].join(' ');
      const darts = isFront
        ? [
            { points: `${fmt(dartX - DART / 2)},${fmt(L + fExtra)} ${fmt(dartX)},${fmt(SBP)} ${fmt(dartX + DART / 2)},${fmt(L + fExtra)}`, label: 'Dart' },
            { points: `${fmt(bustQ)},${fmt(SBP)} ${fmt(dartX + 1)},${fmt(SBP)}`, label: 'Side' },
          ]
        : [{ points: `${fmt(dartX - 0.5)},${fmt(L)} ${fmt(dartX)},${fmt(armD + 1.5)} ${fmt(dartX + 0.5)},${fmt(L)}`, label: 'Dart' }];

      return {
        id, label, labelBn, cutQty: isFront ? 'Cut 2 (or 1 on Fold)' : 'Cut 1 on Fold', onFold: !isFront,
        x: ox, y: 3, width: bustQ, height: L + fExtra, stitchPath: stitch, cutPath: cut, darts,
        foldLine: { x1: 0, y1: neckD, x2: 0, y2: L + fExtra },
        grainline: { x1: 2, y1: armD + 1, x2: 2, y2: L - 1.5 },
        dimensions: [
          { x1: 0, y1: armD, x2: bustQ, y2: armD, text: `Bust/4: ${fmtUnit(bustQ, inputUnit)}` },
          { x1: 0, y1: L + fExtra - 0.4, x2: waistQ, y2: L + fExtra - 0.4, text: `Waist/4+D: ${fmtUnit(waistQ, inputUnit)}` },
        ],
      };
    };

    pieces.push(buildBlouse('front', 'Blouse Front', 'ব্লাউজ সামনে', FND, true, 2));
    pieces.push(buildBlouse('back', 'Blouse Back', 'ব্লাউজ পিছন', BND, false, bustQ + 6));

    const sCap = Math.max(2.75, armD * 0.5);
    const sTop = armD * 0.96;
    const sBot = SO / 2;
    const sx = (bustQ + 6) * 2 - 1;
    pieces.push({
      id: 'sleeve', label: 'Blouse Sleeve', labelBn: 'ব্লাউজ হাতা', cutQty: 'Cut 2 on Fold', onFold: true,
      x: sx, y: 3, width: sTop, height: SL,
      stitchPath: `M 0 0 Q ${fmt(sTop * 0.55)} 0, ${fmt(sTop)} ${fmt(sCap)} L ${fmt(sBot)} ${fmt(SL)} L 0 ${fmt(SL)} Z`,
      cutPath: `M 0 ${fmt(-sa)} Q ${fmt(sTop * 0.55)} ${fmt(-sa)}, ${fmt(sTop + sa)} ${fmt(sCap)} L ${fmt(sBot + sa)} ${fmt(SL + hem * 0.7)} L 0 ${fmt(SL + hem * 0.7)} Z`,
      foldLine: { x1: 0, y1: 0, x2: 0, y2: SL },
      grainline: { x1: 1.5, y1: 2, x2: 1.5, y2: SL - 1.5 },
      dimensions: [{ x1: sTop + 1.2, y1: 0, x2: sTop + 1.2, y2: SL, text: `SL: ${fmtUnit(SL, inputUnit)}` }],
    });

    return {
      garmentType, pieces,
      sheetWidthInch: sx + sTop + 5,
      sheetHeightInch: Math.max(L, SL) + hem + 8,
      warnings, breakdown, isValid: warnings.length === 0, easeAppliedInch: ease,
    };
  }

  if (garmentType === 'trouser') {
    const L = m('fullLength', 39);
    const W = m('waist', 32);
    const H = m('hip', 39);
    const CD = m('crotchDepth', 10.5);
    const TH = m('thigh', 23);
    const KN = m('knee', 16);
    const KL = m('kneeLength', 20);
    const BO = m('bottomOpening', 14);
    const WBW = m('waistbandWidth', 1.5);

    if (H < W - 2) warnings.push('Hip measurement is smaller than Waist.');
    if (CD >= KL) warnings.push('Crotch depth should be less than Knee length.');
    if (KL >= L) warnings.push('Knee length must be less than Full Length.');
    if (TH < BO) warnings.push('Bottom opening exceeds Thigh width (verify palazzo/wide style).');

    const waistQ = (W + (basis === 'body' ? 1 : 0)) / 4;
    const hipQ = (H + ease * 0.5) / 4;
    const frontCrotchExt = H / 16;
    const backCrotchExt = H / 10;
    const thighW = Math.max(hipQ + frontCrotchExt, TH / 2 + 0.5);
    const kneeH = KN / 4;
    const botH = BO / 4;
    const cx = thighW / 2;

    pushRow('Quarter Hip', 'হিপ ১/৪', `(Hip + Ease*0.5)/4`, hipQ);
    pushRow('Front Crotch Ext.', 'সামনের ক্রচ', `Hip / 16`, frontCrotchExt);
    pushRow('Back Crotch Ext.', 'পিছনের ক্রচ', `Hip / 10`, backCrotchExt);
    pushRow('Trouser Length (excl. belt)', 'বেল্ট ছাড়া লম্বা', `Length - Waistband`, L - WBW);

    const effL = Math.max(15, L - WBW);
    // Trouser Front
    const fStitch = [
      `M 0 0`,
      `L ${fmt(waistQ)} 0`,
      `L ${fmt(hipQ)} ${fmt(CD * 0.72)}`,
      `Q ${fmt(hipQ + frontCrotchExt * 0.4)} ${fmt(CD)}, ${fmt(hipQ + frontCrotchExt)} ${fmt(CD)}`,
      `L ${fmt(cx + kneeH)} ${fmt(KL)}`,
      `L ${fmt(cx + botH)} ${fmt(effL)}`,
      `L ${fmt(cx - botH)} ${fmt(effL)}`,
      `L ${fmt(cx - kneeH)} ${fmt(KL)}`,
      `L 0 ${fmt(CD)}`,
      'Z',
    ].join(' ');
    const fCut = [
      `M ${fmt(-sa)} ${fmt(-sa)}`,
      `L ${fmt(waistQ + sa)} ${fmt(-sa)}`,
      `L ${fmt(hipQ + sa)} ${fmt(CD * 0.72)}`,
      `L ${fmt(hipQ + frontCrotchExt + sa)} ${fmt(CD)}`,
      `L ${fmt(cx + kneeH + sa)} ${fmt(KL)}`,
      `L ${fmt(cx + botH + sa)} ${fmt(effL + hem)}`,
      `L ${fmt(cx - botH - sa)} ${fmt(effL + hem)}`,
      `L ${fmt(cx - kneeH - sa)} ${fmt(KL)}`,
      `L ${fmt(-sa)} ${fmt(CD)}`,
      'Z',
    ].join(' ');

    pieces.push({
      id: 'trouser_front', label: 'Trouser Front', labelBn: 'ট্রাউজার সামনের পার্ট', cutQty: 'Cut 2', onFold: false,
      x: 2.5, y: 3, width: thighW, height: effL, stitchPath: fStitch, cutPath: fCut,
      grainline: { x1: cx, y1: 4, x2: cx, y2: effL - 3 },
      dimensions: [
        { x1: 0, y1: -1, x2: waistQ, y2: -1, text: `W/4: ${fmtUnit(waistQ, inputUnit)}` },
        { x1: 0, y1: CD + 1, x2: hipQ + frontCrotchExt, y2: CD + 1, text: `Thigh: ${fmtUnit(hipQ + frontCrotchExt, inputUnit)}` },
        { x1: cx - botH, y1: effL - 1, x2: cx + botH, y2: effL - 1, text: `Bot/2: ${fmtUnit(botH * 2, inputUnit)}` },
      ],
    });

    // Trouser Back (wider & slightly higher center back rise)
    const bx = thighW + 7;
    const bRise = 1.25;
    const bWaist = waistQ + 1;
    const bHip = hipQ + 1;
    const bStitch = [
      `M 0 0`,
      `L ${fmt(bWaist)} ${fmt(-bRise)}`,
      `L ${fmt(bHip)} ${fmt(CD * 0.72)}`,
      `Q ${fmt(bHip + backCrotchExt * 0.35)} ${fmt(CD)}, ${fmt(bHip + backCrotchExt)} ${fmt(CD)}`,
      `L ${fmt(cx + kneeH + 0.75)} ${fmt(KL)}`,
      `L ${fmt(cx + botH + 0.5)} ${fmt(effL)}`,
      `L ${fmt(cx - botH - 0.5)} ${fmt(effL)}`,
      `L ${fmt(cx - kneeH - 0.75)} ${fmt(KL)}`,
      `L 0 ${fmt(CD)}`,
      'Z',
    ].join(' ');
    const bCut = [
      `M ${fmt(-sa)} ${fmt(-sa)}`,
      `L ${fmt(bWaist + sa)} ${fmt(-bRise - sa)}`,
      `L ${fmt(bHip + sa)} ${fmt(CD * 0.72)}`,
      `L ${fmt(bHip + backCrotchExt + sa)} ${fmt(CD)}`,
      `L ${fmt(cx + kneeH + 0.75 + sa)} ${fmt(KL)}`,
      `L ${fmt(cx + botH + 0.5 + sa)} ${fmt(effL + hem)}`,
      `L ${fmt(cx - botH - 0.5 - sa)} ${fmt(effL + hem)}`,
      `L ${fmt(cx - kneeH - 0.75 - sa)} ${fmt(KL)}`,
      `L ${fmt(-sa)} ${fmt(CD)}`,
      'Z',
    ].join(' ');

    pieces.push({
      id: 'trouser_back', label: 'Trouser Back', labelBn: 'ট্রাউজার পিছনের পার্ট', cutQty: 'Cut 2', onFold: false,
      x: bx, y: 3, width: bHip + backCrotchExt, height: effL, stitchPath: bStitch, cutPath: bCut,
      grainline: { x1: cx, y1: 4, x2: cx, y2: effL - 3 },
      dimensions: [
        { x1: 0, y1: -1.8, x2: bWaist, y2: -1.8, text: `Back W: ${fmtUnit(bWaist, inputUnit)}` },
        { x1: bHip + backCrotchExt + 1.5, y1: 0, x2: bHip + backCrotchExt + 1.5, y2: effL, text: `Len: ${fmtUnit(effL, inputUnit)}` },
      ],
    });

    // Waistband piece (half on fold)
    const wbW = W / 2 + 1;
    const wbH = WBW * 2;
    const wbY = effL + 7;
    pieces.push({
      id: 'waistband', label: 'Waistband Pattern', labelBn: 'কোমর বেল্ট / পট্টি', cutQty: 'Cut 1 on Fold', onFold: true,
      x: 2.5, y: wbY, width: wbW, height: wbH,
      stitchPath: `M 0 0 L ${fmt(wbW)} 0 L ${fmt(wbW)} ${fmt(wbH)} L 0 ${fmt(wbH)} Z`,
      cutPath: rectCutOffset(wbW, wbH, sa, sa, true),
      foldLine: { x1: 0, y1: 0, x2: 0, y2: wbH },
      grainline: { x1: 2, y1: wbH / 2, x2: wbW - 2, y2: wbH / 2 },
      dimensions: [
        { x1: 0, y1: -0.9, x2: wbW, y2: -0.9, text: `W/2+1": ${fmtUnit(wbW, inputUnit)}` },
        { x1: wbW + 1, y1: 0, x2: wbW + 1, y2: wbH, text: `2xBelt: ${fmtUnit(wbH, inputUnit)}` },
      ],
    });

    return {
      garmentType, pieces,
      sheetWidthInch: bx + bHip + backCrotchExt + 6,
      sheetHeightInch: wbY + wbH + 4,
      warnings, breakdown, isValid: warnings.length === 0, easeAppliedInch: ease,
    };
  }

  if (garmentType === 'skirt') {
    const L = m('fullLength', 36);
    const W = m('waist', 28);
    const H = m('hip', 38);
    const HD = m('hipDepth', 8);
    const BR = m('bottomRound', 68);
    const WBW = m('waistbandWidth', 1.5);
    const flare = m('flare', 12);

    if (H < W - 2) warnings.push('Hip is smaller than Waist.');
    if (HD >= L) warnings.push('Hip depth should be less than Skirt length.');

    const effL = Math.max(10, L - WBW);
    const waistQ = (W + (basis === 'body' ? 0.5 : 0)) / 4;
    const hipQ = (H + ease * 0.5) / 4;
    const botQ = Math.max(hipQ + flare / 4, BR / 4);

    pushRow('Quarter Waist', 'কোমর ১/৪', `(Waist + Ease)/4`, waistQ);
    pushRow('Quarter Hip', 'হিপ ১/৪', `(Hip + Ease*0.5)/4`, hipQ);
    pushRow('Quarter Hem Flare', 'নিচের ঘের ১/৪', `max(BottomRound/4, Hip/4 + Flare/4)`, botQ);

    const buildSkirtPanel = (id: string, label: string, labelBn: string, ox: number): PatternPiece => ({
      id, label, labelBn, cutQty: 'Cut 1 on Fold', onFold: true,
      x: ox, y: 3, width: botQ, height: effL,
      stitchPath: `M 0 0 Q ${fmt(waistQ * 0.6)} ${fmt(0.4)}, ${fmt(waistQ)} 0 Q ${fmt(hipQ)} ${fmt(HD * 0.6)}, ${fmt(hipQ)} ${fmt(HD)} L ${fmt(botQ)} ${fmt(effL)} Q ${fmt(botQ * 0.5)} ${fmt(effL + 0.5)}, 0 ${fmt(effL)} Z`,
      cutPath: `M 0 ${fmt(-sa)} L ${fmt(waistQ + sa)} ${fmt(-sa)} L ${fmt(hipQ + sa)} ${fmt(HD)} L ${fmt(botQ + sa)} ${fmt(effL + hem)} L 0 ${fmt(effL + hem)} Z`,
      foldLine: { x1: 0, y1: 0, x2: 0, y2: effL },
      grainline: { x1: 2.5, y1: 4, x2: 2.5, y2: effL - 4 },
      dimensions: [
        { x1: 0, y1: -1, x2: waistQ, y2: -1, text: `W/4: ${fmtUnit(waistQ, inputUnit)}` },
        { x1: 0, y1: HD, x2: hipQ, y2: HD, text: `H/4: ${fmtUnit(hipQ, inputUnit)}` },
        { x1: 0, y1: effL - 1.2, x2: botQ, y2: effL - 1.2, text: `Hem/4: ${fmtUnit(botQ, inputUnit)}` },
      ],
    });

    pieces.push(buildSkirtPanel('skirt_front', 'Skirt Front Panel', 'স্কার্ট সামনের পার্ট', 2));
    pieces.push(buildSkirtPanel('skirt_back', 'Skirt Back Panel', 'স্কার্ট পিছনের পার্ট', botQ + 7));

    const wbW = W / 2 + 1;
    const wbH = WBW * 2;
    const wbY = effL + 7;
    pieces.push({
      id: 'waistband', label: 'Skirt Waistband', labelBn: 'স্কার্ট কোমর বেল্ট', cutQty: 'Cut 1 on Fold', onFold: true,
      x: 2, y: wbY, width: wbW, height: wbH,
      stitchPath: `M 0 0 L ${fmt(wbW)} 0 L ${fmt(wbW)} ${fmt(wbH)} L 0 ${fmt(wbH)} Z`,
      cutPath: rectCutOffset(wbW, wbH, sa, sa, true),
      foldLine: { x1: 0, y1: 0, x2: 0, y2: wbH },
      grainline: { x1: 1.5, y1: wbH / 2, x2: wbW - 1.5, y2: wbH / 2 },
      dimensions: [{ x1: 0, y1: -0.9, x2: wbW, y2: -0.9, text: `Belt: ${fmtUnit(wbW, inputUnit)}` }],
    });

    return {
      garmentType, pieces,
      sheetWidthInch: (botQ + 7) * 2 + 2,
      sheetHeightInch: wbY + wbH + 4,
      warnings, breakdown, isValid: warnings.length === 0, easeAppliedInch: ease,
    };
  }

  // Shirt & T-shirt parametric blocks
  const isShirt = garmentType === 'shirt';
  const L = m(isShirt ? 'fullLength' : 'bodyLength', isShirt ? 29 : 28);
  const C = m('chest', 40);
  const W = m('waist', isShirt ? 36 : 38);
  const S = m('shoulder', 17.5);
  const AH = m('armhole', 18.5);
  const N = m(isShirt ? 'neck' : 'neckWidth', isShirt ? 15.5 : 7);
  const neckW = isShirt ? N / 5.5 : N / 2;
  const fNeckD = isShirt ? N / 5 + 0.5 : m('frontNeckDepth', 3.5);
  const bNeckD = isShirt ? 1.0 : m('backNeckDepth', 1.25);
  const SL = m('sleeveLength', isShirt ? 24 : 8.5);
  const SO = m(isShirt ? 'cuff' : 'sleeveOpening', isShirt ? 9.5 : 13);
  const BW = m('bottomWidth', 20.5);

  if (S > C * 0.6) warnings.push('Shoulder width appears disproportionately large for Chest.');
  if (SL < 3) warnings.push('Sleeve length is very short. Please confirm.');

  const chestQ = (C + ease) / 4;
  const waistQ = (W + ease) / 4;
  const botQ = Math.max(chestQ - 0.5, BW / 2);
  const halfS = S / 2;
  const armD = Math.max(6, AH / 2 - 0.5);

  pushRow('Quarter Chest', 'বুকের ১/৪', `(Chest + Ease)/4`, chestQ);
  pushRow('Quarter Waist', 'কোমরের ১/৪', `(Waist + Ease)/4`, waistQ);
  pushRow('Half Shoulder', 'কাঁধের ১/২', `Shoulder / 2`, halfS);
  pushRow('Armhole Depth', 'বগলের গভীরতা', `Armhole/2 - 0.5`, armD);

  const buildTop = (id: string, label: string, labelBn: string, nd: number, isFront: boolean, ox: number): PatternPiece => ({
    id, label, labelBn,
    cutQty: isShirt && isFront ? 'Cut 2 (Placket)' : 'Cut 1 on Fold',
    onFold: !(isShirt && isFront),
    x: ox, y: 3, width: chestQ, height: L,
    stitchPath: `M 0 ${fmt(nd)} Q ${fmt(neckW * 0.85)} ${fmt(nd)}, ${fmt(neckW)} 0 L ${fmt(halfS)} ${fmt(1.0)} Q ${fmt(halfS - (isFront ? 0.5 : 0.1))} ${fmt(armD * 0.72)}, ${fmt(chestQ)} ${fmt(armD)} L ${fmt(waistQ)} ${fmt(L * 0.62)} L ${fmt(botQ)} ${fmt(L)} L 0 ${fmt(L)} Z`,
    cutPath: `M ${fmt(isShirt && isFront ? -1.25 : 0)} ${fmt(Math.max(0, nd - 0.35))} Q ${fmt(neckW * 0.85)} ${fmt(Math.max(0, nd - 0.35))}, ${fmt(neckW)} ${fmt(-sa * 0.6)} L ${fmt(halfS + sa)} ${fmt(0.6)} L ${fmt(chestQ + sa)} ${fmt(armD)} L ${fmt(waistQ + sa)} ${fmt(L * 0.62)} L ${fmt(botQ + sa)} ${fmt(L + hem)} L ${fmt(isShirt && isFront ? -1.25 : 0)} ${fmt(L + hem)} Z`,
    foldLine: isShirt && isFront ? undefined : { x1: 0, y1: nd, x2: 0, y2: L },
    grainline: { x1: 2.2, y1: armD + 2, x2: 2.2, y2: L - 2.5 },
    dimensions: [
      { x1: 0, y1: armD, x2: chestQ, y2: armD, text: `C/4: ${fmtUnit(chestQ, inputUnit)}` },
      { x1: chestQ + 1.5, y1: 0, x2: chestQ + 1.5, y2: L, text: `Len: ${fmtUnit(L, inputUnit)}` },
    ],
  });

  const topTitle = isShirt ? 'Shirt' : 'T-shirt';
  const topTitleBn = isShirt ? 'শার্ট' : 'টি-শার্ট';
  pieces.push(buildTop('front', `${topTitle} Front`, `${topTitleBn} সামনে`, fNeckD, true, 3));
  pieces.push(buildTop('back', `${topTitle} Back`, `${topTitleBn} পিছন`, bNeckD, false, chestQ + 8));

  const sCap = isShirt ? armD * 0.55 : armD * 0.4;
  const sTop = armD * 0.92;
  const sBot = SO / 2;
  const sx = (chestQ + 8) * 2;
  pieces.push({
    id: 'sleeve', label: `${topTitle} Sleeve`, labelBn: `${topTitleBn} হাতা`, cutQty: 'Cut 2 on Fold', onFold: true,
    x: sx, y: 3, width: sTop, height: SL,
    stitchPath: `M 0 0 Q ${fmt(sTop * 0.58)} 0, ${fmt(sTop)} ${fmt(sCap)} L ${fmt(sBot)} ${fmt(SL)} L 0 ${fmt(SL)} Z`,
    cutPath: `M 0 ${fmt(-sa)} Q ${fmt(sTop * 0.58)} ${fmt(-sa)}, ${fmt(sTop + sa)} ${fmt(sCap)} L ${fmt(sBot + sa)} ${fmt(SL + hem)} L 0 ${fmt(SL + hem)} Z`,
    foldLine: { x1: 0, y1: 0, x2: 0, y2: SL },
    grainline: { x1: 1.5, y1: 2.5, x2: 1.5, y2: SL - 1.5 },
    dimensions: [{ x1: sTop + 1.4, y1: 0, x2: sTop + 1.4, y2: SL, text: `SL: ${fmtUnit(SL, inputUnit)}` }],
  });

  if (isShirt) {
    // Collar pattern piece
    const colW = N / 2 + 0.5;
    const colH = 2.75;
    const cy = SL + 7;
    pieces.push({
      id: 'collar', label: 'Collar Pattern', labelBn: 'কলার প্যাটার্ন', cutQty: 'Cut 2 (1 Interlining)', onFold: true,
      x: sx, y: cy, width: colW, height: colH,
      stitchPath: `M 0 0 L ${fmt(colW)} 0 L ${fmt(colW + 0.6)} ${fmt(colH)} L 0 ${fmt(colH)} Z`,
      cutPath: `M 0 ${fmt(-0.4)} L ${fmt(colW + 0.4)} ${fmt(-0.4)} L ${fmt(colW + 1.0)} ${fmt(colH + 0.4)} L 0 ${fmt(colH + 0.4)} Z`,
      foldLine: { x1: 0, y1: 0, x2: 0, y2: colH },
      grainline: { x1: 1, y1: colH / 2, x2: colW - 1, y2: colH / 2 },
      dimensions: [{ x1: 0, y1: -0.9, x2: colW, y2: -0.9, text: `Neck/2: ${fmtUnit(colW, inputUnit)}` }],
    });
  }

  return {
    garmentType, pieces,
    sheetWidthInch: sx + sTop + 5,
    sheetHeightInch: Math.max(L + hem + 6, SL + 14),
    warnings, breakdown, isValid: warnings.length === 0, easeAppliedInch: ease,
  };
}

/**
 * Generates an SVG string containing the full pattern + 5 cm & 2 inch calibration square.
 */
export function buildPatternSVGString(result: PatternDraftResult, title: string, verified: boolean): string {
  const pxPerIn = 24;
  const w = Math.ceil((result.sheetWidthInch + 4) * pxPerIn);
  const h = Math.ceil((result.sheetHeightInch + 4) * pxPerIn);

  const pieceSvg = result.pieces
    .map((p) => {
      const tx = p.x * pxPerIn;
      const ty = p.y * pxPerIn;
      const darts = (p.darts || [])
        .map(
          (d) =>
            `<polyline points="${d.points
              .split(' ')
              .map((pt) => pt.split(',').map((v) => Number(v) * pxPerIn).join(','))
              .join(' ')}" fill="none" stroke="#b91c1c" stroke-width="1.4" stroke-dasharray="4 3"/>`
        )
        .join('');
      const dims = p.dimensions
        .map(
          (d) =>
            `<line x1="${d.x1 * pxPerIn}" y1="${d.y1 * pxPerIn}" x2="${d.x2 * pxPerIn}" y2="${d.y2 * pxPerIn}" stroke="#64748b" stroke-width="0.9"/>
             <text x="${((d.x1 + d.x2) / 2) * pxPerIn}" y="${((d.y1 + d.y2) / 2) * pxPerIn - 4}" font-size="10" fill="#334155" text-anchor="middle">${d.text}</text>`
        )
        .join('');
      return `<g transform="translate(${tx}, ${ty})">
        <path d="${p.cutPath}" transform="scale(${pxPerIn})" fill="rgba(212,160,23,0.06)" stroke="#0B1F3A" stroke-width="${1.6 / pxPerIn}" stroke-dasharray="${6 / pxPerIn} ${4 / pxPerIn}"/>
        <path d="${p.stitchPath}" transform="scale(${pxPerIn})" fill="none" stroke="#1D4ED8" stroke-width="${1.8 / pxPerIn}"/>
        ${darts}
        <line x1="${p.grainline.x1 * pxPerIn}" y1="${p.grainline.y1 * pxPerIn}" x2="${p.grainline.x2 * pxPerIn}" y2="${p.grainline.y2 * pxPerIn}" stroke="#0B1F3A" stroke-width="1"/>
        ${p.foldLine ? `<line x1="${p.foldLine.x1 * pxPerIn}" y1="${p.foldLine.y1 * pxPerIn}" x2="${p.foldLine.x2 * pxPerIn}" y2="${p.foldLine.y2 * pxPerIn}" stroke="#d97706" stroke-width="2" stroke-dasharray="8 3"/>` : ''}
        ${dims}
        <text x="${Math.max(40, (p.width * pxPerIn) / 2)}" y="${Math.max(30, (p.height * pxPerIn) / 2)}" font-size="13" font-weight="bold" fill="#0B1F3A" text-anchor="middle">${p.label}</text>
        <text x="${Math.max(40, (p.width * pxPerIn) / 2)}" y="${Math.max(46, (p.height * pxPerIn) / 2 + 16)}" font-size="10" fill="#475569" text-anchor="middle">${p.cutQty}</text>
      </g>`;
    })
    .join('\n');

  const cal5cm = (5 / 2.54) * pxPerIn;
  const cal2in = 2 * pxPerIn;
  const calY = h - cal2in - 28;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <rect width="100%" height="100%" fill="#ffffff"/>
  <text x="20" y="28" font-family="sans-serif" font-size="18" font-weight="bold" fill="#0B1F3A">${title} — Keya Fashion &amp; Tailor's</text>
  <text x="20" y="46" font-family="sans-serif" font-size="11" fill="${verified ? '#15803d' : '#b45309'}">${verified ? 'VERIFIED BY TAILOR' : 'DRAFT PREVIEW — Verify formulas before cutting fabric'}</text>
  ${pieceSvg}
  <g transform="translate(24, ${calY})">
    <rect x="0" y="0" width="${cal5cm}" height="${cal5cm}" fill="none" stroke="#0B1F3A" stroke-width="1.5"/>
    <text x="${cal5cm / 2}" y="${cal5cm / 2 + 4}" font-size="10" text-anchor="middle" fill="#0B1F3A">5 cm × 5 cm</text>
    <rect x="${cal5cm + 18}" y="0" width="${cal2in}" height="${cal2in}" fill="none" stroke="#d97706" stroke-width="1.5"/>
    <text x="${cal5cm + 18 + cal2in / 2}" y="${cal2in / 2 + 4}" font-size="10" text-anchor="middle" fill="#b45309">2" × 2"</text>
    <text x="0" y="${cal5cm + 16}" font-size="9" fill="#475569">Calibration Test Squares — Measure after printing at 100% scale</text>
  </g>
</svg>`;
}

/**
 * Exports a PDF with calibration squares. Uses scaled A4 summary for draft previews,
 * and allows full-scale 1:1 tiled printing for tailor-verified patterns.
 */
export function exportPatternPDF(result: PatternDraftResult, title: string, verified: boolean): void {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  const pageW = 297;
  const pageH = 210;
  doc.setFontSize(14);
  doc.setTextColor(11, 31, 58);
  doc.text(`${title} — Keya Fashion & Tailor's`, 12, 14);
  doc.setFontSize(9);
  doc.setTextColor(verified ? 22 : 180, verified ? 128 : 83, verified ? 61 : 9);
  doc.text(
    verified
      ? 'TAILOR VERIFIED PATTERN — Full-scale calibration test squares included below (print at 100% scale).'
      : 'DRAFT PREVIEW ONLY — Full-scale cutting requires tailor verification. Shown fitted to A4.',
    12,
    20
  );

  // Draw true physical 5 cm x 5 cm & 2 in x 2 in calibration squares in mm!
  const calX = 12;
  const calY = pageH - 60;
  doc.setDrawColor(11, 31, 58);
  doc.setLineWidth(0.4);
  doc.rect(calX, calY, 50, 50); // EXACT 5cm x 5cm
  doc.setFontSize(8);
  doc.setTextColor(11, 31, 58);
  doc.text('5 cm x 5 cm', calX + 25, calY + 25, { align: 'center' });

  doc.setDrawColor(212, 160, 23);
  doc.rect(calX + 58, calY, 50.8, 50.8); // EXACT 2 in x 2 in
  doc.setTextColor(160, 110, 10);
  doc.text('2 in x 2 in', calX + 58 + 25.4, calY + 25.4, { align: 'center' });

  doc.setFontSize(7.5);
  doc.setTextColor(80, 90, 100);
  doc.text('Calibration Check: Print at 100% / Actual Size and verify both squares with a ruler.', calX, pageH - 4);

  // Calculation breakdown table on the right side
  doc.setFontSize(10);
  doc.setTextColor(11, 31, 58);
  doc.text('Drafting Formula Breakdown', 135, 32);
  doc.setFontSize(8);
  let y = 39;
  for (const row of result.breakdown) {
    doc.setTextColor(30, 41, 59);
    doc.text(`${row.label}: ${row.displayValue}  (${row.formula})`, 135, y);
    y += 6;
  }

  // Scaled preview box of pieces (outline polygons)
  const boxX = 12;
  const boxY = 28;
  const boxW = 115;
  const boxH = 110;
  doc.setDrawColor(200, 210, 220);
  doc.rect(boxX, boxY, boxW, boxH);
  const scale = Math.min(boxW / (result.sheetWidthInch + 2), boxH / (result.sheetHeightInch + 2));

  doc.setFontSize(7);
  for (const p of result.pieces) {
    const px = boxX + (p.x + 1) * scale;
    const py = boxY + (p.y + 1) * scale;
    doc.setDrawColor(11, 31, 58);
    doc.rect(px, py, p.width * scale, p.height * scale);
    doc.setTextColor(11, 31, 58);
    doc.text(`${p.label} (${fmt(p.width)}"x${fmt(p.height)}")`, px + 2, py + 5);
  }

  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('Koloyala para, Barenda, Kashimpur, Gazipur, Bangladesh', pageW - 12, pageH - 4, { align: 'right' });

  doc.save(`pattern_${result.garmentType}_${verified ? 'verified' : 'draft'}.pdf`);
}
