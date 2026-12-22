import { GarmentCategory, MeasurementFieldDef } from '../types';

const F = (
  key: string,
  labelEn: string,
  labelBn: string,
  defaultInch: number,
  minInch = 1,
  maxInch = 80
): MeasurementFieldDef => ({ key, labelEn, labelBn, defaultInch, minInch, maxInch });

export const KAMEEZ_FIELDS: MeasurementFieldDef[] = [
  F('fullLength', 'Full Length', 'লম্বা / ঝুল', 42, 24, 64),
  F('chest', 'Chest', 'বুক / ছাতি', 38, 22, 62),
  F('waist', 'Waist', 'কোমর', 33, 18, 58),
  F('hip', 'Hip', 'হিপ', 40, 22, 66),
  F('shoulder', 'Shoulder', 'কাঁধ / পুট', 14.5, 10, 24),
  F('armhole', 'Armhole', 'বগল / আর্মহোল', 16.5, 10, 28),
  F('neckWidth', 'Neck Width', 'গলার চওড়া', 6, 3.5, 10),
  F('frontNeckDepth', 'Front Neck Depth', 'সামনের গলার গভীরতা', 6.5, 2, 12),
  F('backNeckDepth', 'Back Neck Depth', 'পিছনের গলার গভীরতা', 4.5, 1, 12),
  F('sleeveLength', 'Sleeve Length', 'হাতার লম্বা', 18, 3, 28),
  F('sleeveOpening', 'Sleeve Opening', 'হাতার মুখ', 9.5, 5, 20),
  F('upperArm', 'Upper Arm', 'বাহু / হাতার ঘের', 13, 7, 24),
  F('wrist', 'Wrist', 'কব্জি', 7.5, 4.5, 14),
  F('bottomWidth', 'Bottom Width', 'ঘের / নিচের চওড়া', 23, 14, 48),
  F('waistLength', 'Waist Length', 'কোমরের মাপ (লম্বায়)', 15, 9, 22),
  F('hipDepth', 'Hip Depth', 'হিপের গভীরতা', 21, 14, 30),
];

export const BLOUSE_FIELDS: MeasurementFieldDef[] = [
  F('blouseLength', 'Blouse Length', 'ব্লাউজের লম্বা', 15, 10, 24),
  F('bust', 'Bust', 'বুক / বাস্ট', 36, 24, 58),
  F('underBust', 'Under Bust', 'নিচের বুক', 31, 20, 52),
  F('waist', 'Waist', 'কোমর', 30, 20, 52),
  F('shoulder', 'Shoulder', 'কাঁধ / পুট', 14, 10, 22),
  F('armhole', 'Armhole', 'বগল / আর্মহোল', 16, 10, 26),
  F('neckWidth', 'Neck Width', 'গলার চওড়া', 6, 3.5, 10),
  F('frontNeckDepth', 'Front Neck Depth', 'সামনের গলা', 6.5, 2, 12),
  F('backNeckDepth', 'Back Neck Depth', 'পিছনের গলা', 8.5, 1, 14),
  F('sleeveLength', 'Sleeve Length', 'হাতার লম্বা', 10, 2, 26),
  F('sleeveOpening', 'Sleeve Opening', 'হাতার মুখ', 11.5, 6, 18),
  F('bustPointDistance', 'Bust Point Distance', 'বাস্ট পয়েন্ট দূরত্ব', 7.5, 4.5, 12),
  F('shoulderToBustPoint', 'Shoulder to Bust Point', 'কাঁধ থেকে বাস্ট পয়েন্ট', 10, 6.5, 15),
  F('dartMeasurement', 'Dart Measurement', 'টেকিন / ডার্ট মাপ', 1.5, 0.5, 4),
];

export const TROUSER_FIELDS: MeasurementFieldDef[] = [
  F('fullLength', 'Full Length', 'লম্বা / ঝুল', 39, 20, 50),
  F('waist', 'Waist', 'কোমর', 32, 18, 56),
  F('hip', 'Hip', 'হিপ', 39, 22, 64),
  F('hipDepth', 'Hip Depth', 'হিপ গভীরতা', 8.5, 4, 14),
  F('rise', 'Rise', 'হাই / রাইজ', 11.5, 6, 18),
  F('crotchDepth', 'Crotch Depth', 'ক্রচ গভীরতা', 10.5, 6, 18),
  F('thigh', 'Thigh', 'রান / থাই', 23, 12, 38),
  F('knee', 'Knee', 'হাঁটু', 16, 9, 26),
  F('kneeLength', 'Knee Length', 'হাঁটু পর্যন্ত লম্বা', 20, 12, 28),
  F('bottomOpening', 'Bottom Opening', 'পায়ের মুখ / মুহুরী', 14, 7, 36),
  F('inseam', 'Inseam', 'ভিতরের লম্বা', 28.5, 14, 38),
  F('waistbandWidth', 'Waistband Width', 'বেল্ট / কোমরপট্টির চওড়া', 1.5, 0.75, 4),
];

export const SKIRT_FIELDS: MeasurementFieldDef[] = [
  F('fullLength', 'Full Length', 'লম্বা / ঝুল', 36, 12, 54),
  F('waist', 'Waist', 'কোমর', 28, 16, 52),
  F('hip', 'Hip', 'হিপ', 38, 22, 62),
  F('hipDepth', 'Hip Depth', 'হিপ গভীরতা', 8, 4, 14),
  F('bottomRound', 'Bottom Round', 'নিচের ঘের', 68, 30, 220),
  F('waistbandWidth', 'Waistband Width', 'বেল্টের চওড়া', 1.5, 0.75, 4),
  F('flare', 'Flare', 'ফ্লেয়ার / ঘেরের মাপ', 12, 0, 60),
  F('layerQuantity', 'Layer Quantity', 'লেয়ার সংখ্যা', 1, 1, 10),
];

export const SHIRT_FIELDS: MeasurementFieldDef[] = [
  F('fullLength', 'Full Length', 'লম্বা / ঝুল', 29, 18, 38),
  F('chest', 'Chest', 'বুক / ছাতি', 40, 24, 62),
  F('waist', 'Waist', 'কোমর', 36, 20, 58),
  F('hip', 'Hip', 'হিপ', 40, 22, 62),
  F('shoulder', 'Shoulder', 'কাঁধ / পুট', 17.5, 11, 24),
  F('neck', 'Neck', 'গলা / কলার', 15.5, 10, 22),
  F('armhole', 'Armhole', 'বগল / আর্মহোল', 18.5, 11, 28),
  F('sleeveLength', 'Sleeve Length', 'হাতার লম্বা', 24, 6, 30),
  F('cuff', 'Cuff', 'কাফ / হাতার মুখ', 9.5, 6, 14),
  F('bottomWidth', 'Bottom Width', 'নিচের চওড়া', 20.5, 12, 34),
];

export const TSHIRT_FIELDS: MeasurementFieldDef[] = [
  F('bodyLength', 'Body Length', 'বডি লম্বা', 28, 16, 38),
  F('chest', 'Chest', 'বুক / ছাতি', 40, 22, 62),
  F('shoulder', 'Shoulder', 'কাঁধ / পুট', 17.5, 10, 24),
  F('neckWidth', 'Neck Width', 'গলার চওড়া', 7, 4, 11),
  F('frontNeckDepth', 'Front Neck Depth', 'সামনের গলা', 3.5, 1.5, 8),
  F('backNeckDepth', 'Back Neck Depth', 'পিছনের গলা', 1.25, 0.5, 4),
  F('sleeveLength', 'Sleeve Length', 'হাতার লম্বা', 8.5, 4, 28),
  F('sleeveOpening', 'Sleeve Opening', 'হাতার মুখ', 13, 6, 22),
  F('bottomWidth', 'Bottom Width', 'নিচের চওড়া', 20, 12, 34),
  F('ribWidth', 'Rib Width', 'রিবের চওড়া', 0.75, 0.25, 2.5),
];

export const PANJABI_FIELDS: MeasurementFieldDef[] = [
  F('fullLength', 'Full Length', 'লম্বা / ঝুল', 42, 26, 56),
  F('chest', 'Chest', 'বুক / ছাতি', 40, 24, 62),
  F('waist', 'Waist', 'কোমর', 38, 22, 60),
  F('hip', 'Hip', 'হিপ', 42, 24, 64),
  F('shoulder', 'Shoulder', 'কাঁধ / পুট', 18, 11, 24),
  F('neck', 'Neck / Collar', 'গলা / কলার', 16, 10, 22),
  F('armhole', 'Armhole', 'বগল', 19, 11, 28),
  F('sleeveLength', 'Sleeve Length', 'হাতার লম্বা', 24, 10, 30),
  F('sleeveOpening', 'Sleeve Opening', 'হাতার মুখ', 10.5, 6, 16),
  F('bottomWidth', 'Bottom Width', 'ঘের', 23, 14, 38),
  F('placketLength', 'Placket Length', 'প্লেকেট লম্বা', 11, 6, 18),
];

export const DRESS_GOWN_FIELDS: MeasurementFieldDef[] = [
  F('fullLength', 'Full Length', 'লম্বা / ঝুল', 54, 24, 68),
  F('chest', 'Chest / Bust', 'বুক / বাস্ট', 38, 20, 62),
  F('waist', 'Waist', 'কোমর', 32, 18, 58),
  F('hip', 'Hip', 'হিপ', 40, 22, 66),
  F('shoulder', 'Shoulder', 'কাঁধ', 14.5, 9, 22),
  F('armhole', 'Armhole', 'বগল', 16.5, 9, 26),
  F('neckWidth', 'Neck Width', 'গলার চওড়া', 6, 3.5, 10),
  F('frontNeckDepth', 'Front Neck Depth', 'সামনের গলা', 6, 2, 12),
  F('backNeckDepth', 'Back Neck Depth', 'পিছনের গলা', 5, 1, 12),
  F('sleeveLength', 'Sleeve Length', 'হাতার লম্বা', 19, 2, 28),
  F('sleeveOpening', 'Sleeve Opening', 'হাতার মুখ', 9.5, 5, 18),
  F('bottomRound', 'Bottom Flare', 'নিচের ঘের', 90, 36, 220),
  F('waistLength', 'Yoke / Waist Length', 'কোমর পর্যন্ত লম্বা', 15, 7, 22),
];

export const SALWAR_FIELDS: MeasurementFieldDef[] = [
  F('fullLength', 'Full Length', 'লম্বা / ঝুল', 39, 20, 48),
  F('waist', 'Waist / Belt', 'কোমর / বেল্ট', 34, 18, 56),
  F('hip', 'Hip', 'হিপ', 40, 22, 64),
  F('highLength', 'High / Rise', 'হাইয়ের মাপ', 14, 8, 22),
  F('beltLength', 'Belt Height', 'বেল্টের লম্বা', 6.5, 0, 12),
  F('thigh', 'Thigh', 'রান / থাই', 25, 14, 42),
  F('bottomOpening', 'Bottom Opening (Muhuri)', 'পায়ের মুখ / মুহুরী', 13, 8, 40),
  F('beltWidth', 'Elastic Width', 'ইলাস্টিকের চওড়া', 1.5, 0.5, 3),
];

export const ABAYA_FIELDS: MeasurementFieldDef[] = [
  F('fullLength', 'Full Length', 'লম্বা / ঝুল', 56, 38, 66),
  F('chest', 'Chest', 'বুক', 42, 26, 66),
  F('waist', 'Waist', 'কোমর', 40, 24, 64),
  F('hip', 'Hip', 'হিপ', 46, 26, 70),
  F('shoulder', 'Shoulder', 'কাঁধ', 15.5, 11, 24),
  F('armhole', 'Armhole', 'বগল', 18, 11, 28),
  F('sleeveLength', 'Sleeve Length', 'হাতার লম্বা', 23, 14, 28),
  F('sleeveOpening', 'Sleeve Opening', 'হাতার মুখ', 9.5, 5, 20),
  F('bottomRound', 'Bottom Flare', 'নিচের ঘের', 66, 40, 140),
  F('neckWidth', 'Neck Width', 'গলার চওড়া', 6, 4, 9),
];

export const SHORTS_FIELDS: MeasurementFieldDef[] = [
  F('fullLength', 'Full Length', 'লম্বা', 18, 8, 28),
  F('waist', 'Waist', 'কোমর', 32, 16, 56),
  F('hip', 'Hip', 'হিপ', 38, 20, 62),
  F('rise', 'Rise / High', 'হাই / রাইজ', 11, 6, 17),
  F('thigh', 'Thigh', 'রান', 23, 12, 36),
  F('bottomOpening', 'Leg Opening', 'পায়ের মুখ', 20, 10, 32),
  F('waistbandWidth', 'Waistband Width', 'বেল্টের চওড়া', 1.5, 0.75, 3),
];

export const KIDS_TOP_FIELDS: MeasurementFieldDef[] = [
  F('fullLength', 'Full Length', 'লম্বা', 22, 10, 38),
  F('chest', 'Chest', 'বুক', 26, 16, 38),
  F('waist', 'Waist', 'কোমর', 24, 15, 36),
  F('shoulder', 'Shoulder', 'কাঁধ', 11.5, 7, 16),
  F('armhole', 'Armhole', 'বগল', 12, 7, 18),
  F('neckWidth', 'Neck Width', 'গলার চওড়া', 4.5, 2.5, 7),
  F('sleeveLength', 'Sleeve Length', 'হাতার লম্বা', 12, 2, 22),
  F('sleeveOpening', 'Sleeve Opening', 'হাতার মুখ', 8, 4, 14),
  F('bottomWidth', 'Bottom Width', 'ঘের', 18, 10, 48),
];

export const CUSTOM_FIELDS: MeasurementFieldDef[] = [
  F('fullLength', 'Full Length', 'লম্বা / ঝুল', 40, 1, 100),
  F('chest', 'Chest / Bust', 'বুক', 38, 1, 80),
  F('waist', 'Waist', 'কোমর', 32, 1, 80),
  F('hip', 'Hip', 'হিপ', 40, 1, 80),
  F('shoulder', 'Shoulder', 'কাঁধ', 15, 1, 30),
  F('sleeveLength', 'Sleeve Length', 'হাতার লম্বা', 18, 1, 40),
  F('bottomWidth', 'Bottom Width', 'নিচের ঘের', 22, 1, 120),
];

export const DEFAULT_GARMENT_CATEGORIES: GarmentCategory[] = [
  // Women's
  { id: 'kameez', nameEn: 'Kameez', nameBn: 'কামিজ', group: 'women', defaultRate: 500, illustrationKey: 'kameez', hasPatternBlock: true, patternType: 'kameez', measurementFields: KAMEEZ_FIELDS },
  { id: 'blouse', nameEn: 'Blouse', nameBn: 'ব্লাউজ', group: 'women', defaultRate: 350, illustrationKey: 'blouse', hasPatternBlock: true, patternType: 'blouse', measurementFields: BLOUSE_FIELDS },
  { id: 'maxi', nameEn: 'Maxi', nameBn: 'ম্যাক্সি', group: 'women', defaultRate: 450, illustrationKey: 'maxi', hasPatternBlock: true, patternType: 'kameez', measurementFields: DRESS_GOWN_FIELDS },
  { id: 'gown', nameEn: 'Gown', nameBn: 'গাউন', group: 'women', defaultRate: 1200, illustrationKey: 'gown', hasPatternBlock: true, patternType: 'kameez', measurementFields: DRESS_GOWN_FIELDS },
  { id: 'salwar', nameEn: 'Salwar', nameBn: 'সালোয়ার', group: 'women', defaultRate: 250, illustrationKey: 'salwar', hasPatternBlock: true, patternType: 'trouser', measurementFields: SALWAR_FIELDS },
  { id: 'palazzo', nameEn: 'Palazzo', nameBn: 'প্লাজো', group: 'women', defaultRate: 300, illustrationKey: 'palazzo', hasPatternBlock: true, patternType: 'trouser', measurementFields: TROUSER_FIELDS },
  { id: 'skirt', nameEn: 'Skirt', nameBn: 'স্কার্ট', group: 'women', defaultRate: 400, illustrationKey: 'skirt', hasPatternBlock: true, patternType: 'skirt', measurementFields: SKIRT_FIELDS },
  { id: 'abaya', nameEn: 'Abaya', nameBn: 'আবায়া', group: 'women', defaultRate: 800, illustrationKey: 'abaya', hasPatternBlock: true, patternType: 'kameez', measurementFields: ABAYA_FIELDS },
  { id: 'burqa', nameEn: 'Burqa', nameBn: 'বোরকা', group: 'women', defaultRate: 850, illustrationKey: 'burqa', hasPatternBlock: true, patternType: 'kameez', measurementFields: ABAYA_FIELDS },
  { id: 'kurti', nameEn: 'Kurti', nameBn: 'কুর্তি', group: 'women', defaultRate: 450, illustrationKey: 'kurti', hasPatternBlock: true, patternType: 'kameez', measurementFields: KAMEEZ_FIELDS },
  { id: 'lehenga', nameEn: 'Lehenga', nameBn: 'লেহেঙ্গা', group: 'women', defaultRate: 2000, illustrationKey: 'lehenga', hasPatternBlock: true, patternType: 'skirt', measurementFields: SKIRT_FIELDS },
  { id: 'night_dress', nameEn: 'Night Dress', nameBn: 'নাইট ড্রেস', group: 'women', defaultRate: 400, illustrationKey: 'night_dress', hasPatternBlock: true, patternType: 'kameez', measurementFields: DRESS_GOWN_FIELDS },
  { id: 'ladies_trouser', nameEn: 'Ladies Trousers', nameBn: 'লেডিস ট্রাউজার', group: 'women', defaultRate: 350, illustrationKey: 'trouser', hasPatternBlock: true, patternType: 'trouser', measurementFields: TROUSER_FIELDS },
  { id: 'frock', nameEn: 'Frock', nameBn: 'ফ্রক', group: 'women', defaultRate: 550, illustrationKey: 'frock', hasPatternBlock: true, patternType: 'kameez', measurementFields: DRESS_GOWN_FIELDS },

  // Men's
  { id: 'shirt', nameEn: 'Shirt', nameBn: 'শার্ট', group: 'men', defaultRate: 450, illustrationKey: 'shirt', hasPatternBlock: true, patternType: 'shirt', measurementFields: SHIRT_FIELDS },
  { id: 'tshirt', nameEn: 'T-shirt', nameBn: 'টি-শার্ট', group: 'men', defaultRate: 280, illustrationKey: 'tshirt', hasPatternBlock: true, patternType: 'tshirt', measurementFields: TSHIRT_FIELDS },
  { id: 'polo', nameEn: 'Polo Shirt', nameBn: 'পোলো শার্ট', group: 'men', defaultRate: 350, illustrationKey: 'polo', hasPatternBlock: true, patternType: 'tshirt', measurementFields: TSHIRT_FIELDS },
  { id: 'panjabi', nameEn: 'Panjabi', nameBn: 'পাঞ্জাবি', group: 'men', defaultRate: 600, illustrationKey: 'panjabi', hasPatternBlock: true, patternType: 'shirt', measurementFields: PANJABI_FIELDS },
  { id: 'trouser', nameEn: 'Trouser', nameBn: 'ট্রাউজার / প্যান্ট', group: 'men', defaultRate: 500, illustrationKey: 'trouser', hasPatternBlock: true, patternType: 'trouser', measurementFields: TROUSER_FIELDS },
  { id: 'pajama', nameEn: 'Pajama', nameBn: 'পায়জামা', group: 'men', defaultRate: 300, illustrationKey: 'salwar', hasPatternBlock: true, patternType: 'trouser', measurementFields: SALWAR_FIELDS },
  { id: 'shorts', nameEn: 'Shorts', nameBn: 'হাফ প্যান্ট / শর্টস', group: 'men', defaultRate: 250, illustrationKey: 'shorts', hasPatternBlock: true, patternType: 'trouser', measurementFields: SHORTS_FIELDS },

  // Children's
  { id: 'baby_dress', nameEn: 'Baby Dress', nameBn: 'বেবি ড্রেস', group: 'children', defaultRate: 300, illustrationKey: 'baby_dress', hasPatternBlock: true, patternType: 'kameez', measurementFields: KIDS_TOP_FIELDS },
  { id: 'kids_frock', nameEn: 'Kids Frock', nameBn: 'বাচ্চাদের ফ্রক', group: 'children', defaultRate: 380, illustrationKey: 'frock', hasPatternBlock: true, patternType: 'kameez', measurementFields: KIDS_TOP_FIELDS },
  { id: 'kids_shirt', nameEn: 'Kids Shirt', nameBn: 'বাচ্চাদের শার্ট', group: 'children', defaultRate: 320, illustrationKey: 'shirt', hasPatternBlock: true, patternType: 'shirt', measurementFields: KIDS_TOP_FIELDS },
  { id: 'kids_tshirt', nameEn: 'Kids T-shirt', nameBn: 'বাচ্চাদের টি-শার্ট', group: 'children', defaultRate: 200, illustrationKey: 'tshirt', hasPatternBlock: true, patternType: 'tshirt', measurementFields: TSHIRT_FIELDS },
  { id: 'kids_pant', nameEn: 'Kids Pant', nameBn: 'বাচ্চাদের প্যান্ট', group: 'children', defaultRate: 280, illustrationKey: 'trouser', hasPatternBlock: true, patternType: 'trouser', measurementFields: TROUSER_FIELDS },

  // Other
  { id: 'custom', nameEn: 'Custom Garment', nameBn: 'কাস্টম পোশাক', group: 'other', defaultRate: 500, illustrationKey: 'custom', hasPatternBlock: false, measurementFields: CUSTOM_FIELDS },
];
