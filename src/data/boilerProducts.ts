import { asset } from "@/lib/asset";
/**
 * Boiler product data for ISCO GmbH
 * Glory / Helios / Master / Olympia: Condensing Combi Boiler — four series,
 * 24 / 30 / 36 / 60 / 90 kW. Technical data still pending the brochure.
 *
 * Selling points are categorized into 4 groups (shared across all products):
 * 1. Experience & Trust
 * 2. Product Range & Technology
 * 3. Flexibility & Customization
 * 4. Smart & Expandable
 */

/* ─── Combi Boiler variant (conventional) ─── */
export interface CombiVariant {
  power: string;
  nominalHeatInput: string;
  minimalHeatInput: string;
  nominalHeatOutput: string;
  minimalHeatOutput: string;
  hotWaterHeatInput: string;
  dhwFlowRate30K: string;
  maxHeatingPressure: string;
  dhwPressure: string;
  electricalSupply: string;
  electricalPower: string;
  protectionDegree: string;
  shockProtection: string;
  flueDiameter: string;
  dimensions: string;
  gasInlet: string;
  heatingConnection: string;
  dhwConnection: string;
}

/* ─── Condensing Boiler variant ─── */
export interface CondensingVariant {
  power: string;
  gasInlet: string;
  heatingConnection: string;
  dhwConnection: string;
  noxEmission: string;
  gasPressure: string;
  nominalHeatInput: string;
  minimalHeatInput: string;
  nominalHeatOutput: string;
  minimalHeatOutput: string;
  condensingEfficiency: string;
  hotWaterHeatInput: string;
  dhwFlowRate30K: string;
  maxHeatingPressure: string;
  dhwPressure: string;
  electricalSupply: string;
  electricalPower: string;
  protectionDegree: string;
  shockProtection: string;
  dimensions: string;
}

export interface SellingPointCategory {
  titleKey: string;
  icon: 'shield' | 'cpu' | 'settings' | 'wifi';
  pointKeys: string[];
}

export interface BoilerProduct {
  slug: string;
  name: string;
  series: string;
  type: 'combi' | 'condensing';
  image: string;
  /** Headline metric for the hero card */
  heroMetric: string;
  heroMetricLabel: string;
  powerRange: string;
  /** The individual outputs offered, e.g. ['24 kW', '30 kW', …] */
  powerRatings: string[];
  /** True while the datasheet has not been published — the detail page then
   *  lists the outputs and points to sales instead of showing an empty table. */
  specsPending?: boolean;
  /** Features shown as chips / bullet points — i18n translation keys */
  featureKeys: string[];
  /** Combi variants (only for type === 'combi') */
  combiVariants?: CombiVariant[];
  /** Condensing variants (only for type === 'condensing') */
  condensingVariants?: CondensingVariant[];
  certifications: string[];
}

/** Shared selling points for all boiler products — 4 categories */
export const SELLING_POINT_CATEGORIES: SellingPointCategory[] = [
  {
    titleKey: 'sp_trust_title',
    icon: 'shield',
    pointKeys: [
      'sp_trust_1', // 20 years, 30+ countries
      'sp_trust_2', // CE certified
      'sp_trust_3', // 5-year warranty
      'sp_trust_4', // Free installation toolkit
    ],
  },
  {
    titleKey: 'sp_tech_title',
    icon: 'cpu',
    pointKeys: [
      'sp_tech_1', // Conventional + condensing
      'sp_tech_2', // EU brand components
      'sp_tech_3', // ErP compliant, up to 105%
      'sp_tech_4', // Power range 20-150kW
    ],
  },
  {
    titleKey: 'sp_flex_title',
    icon: 'settings',
    pointKeys: [
      'sp_flex_1', // Heat-only and Combi
      'sp_flex_2', // Flexible core component config
      'sp_flex_3', // OEM/ODM accepted
      'sp_flex_4', // SKD available
      'sp_flex_5', // Standard + compact designs
    ],
  },
  {
    titleKey: 'sp_smart_title',
    icon: 'wifi',
    pointKeys: [
      'sp_smart_1', // Heat pump + water tank compatible
      'sp_smart_2', // WiFi control
      'sp_smart_3', // 10+ panel styles
    ],
  },
];

/* ─── Condensing range ───
 * Four series, all condensing combi (central heating + domestic hot water),
 * each with the same five outputs.  Technical data is not published yet: the
 * brochure is pending.  Set `specsPending: false` and fill `condensingVariants`
 * on a product once its datasheet arrives — the detail page then renders the
 * full specification table again.
 */

const CONDENSING_FEATURES = [
  'feat_cond_1', 'feat_cond_2', 'feat_cond_3', 'feat_cond_4',
  'feat_cond_5', 'feat_cond_6', 'feat_cond_7', 'feat_cond_8',
];

const CONDENSING_CERTIFICATIONS = [
  'CE Certified',
  'ErP Directive Compliant',
  'NOx Class 5',
  '5-Year Full Unit Warranty',
];

/** Outputs offered across the condensing range, in kW. */
export const BOILER_POWER_RATINGS = ['24', '30', '36', '60', '90'] as const;

export const BOILER_PRODUCTS: BoilerProduct[] = [
  {
    slug: 'glory',
    name: 'Glory Series',
    series: 'GLORY',
    type: 'condensing',
    image: asset('/images/condensing-boiler-glory.png'),
    heroMetric: '24–90 kW',
    heroMetricLabel: 'Power Range',
    powerRange: '24 / 30 / 36 / 60 / 90 kW',
    powerRatings: BOILER_POWER_RATINGS.map((p) => `${p} kW`),
    specsPending: true,
    featureKeys: CONDENSING_FEATURES,
    certifications: CONDENSING_CERTIFICATIONS,
  },
  {
    slug: 'helios',
    name: 'Helios Series',
    series: 'HELIOS',
    type: 'condensing',
    image: asset('/images/condensing-boiler-helios.png'),
    heroMetric: '24–90 kW',
    heroMetricLabel: 'Power Range',
    powerRange: '24 / 30 / 36 / 60 / 90 kW',
    powerRatings: BOILER_POWER_RATINGS.map((p) => `${p} kW`),
    specsPending: true,
    featureKeys: CONDENSING_FEATURES,
    certifications: CONDENSING_CERTIFICATIONS,
  },
  {
    slug: 'master',
    name: 'Master Series',
    series: 'MASTER',
    type: 'condensing',
    image: asset('/images/condensing-boiler-master.png'),
    heroMetric: '24–90 kW',
    heroMetricLabel: 'Power Range',
    powerRange: '24 / 30 / 36 / 60 / 90 kW',
    powerRatings: BOILER_POWER_RATINGS.map((p) => `${p} kW`),
    specsPending: true,
    featureKeys: CONDENSING_FEATURES,
    certifications: CONDENSING_CERTIFICATIONS,
  },
  {
    slug: 'olympia',
    name: 'Olympia Series',
    series: 'OLYMPIA',
    type: 'condensing',
    image: asset('/images/condensing-boiler-olympia.png'),
    heroMetric: '24–90 kW',
    heroMetricLabel: 'Power Range',
    powerRange: '24 / 30 / 36 / 60 / 90 kW',
    powerRatings: BOILER_POWER_RATINGS.map((p) => `${p} kW`),
    specsPending: true,
    featureKeys: CONDENSING_FEATURES,
    certifications: CONDENSING_CERTIFICATIONS,
  },
];

export function getBoilerBySlug(slug: string): BoilerProduct | undefined {
  return BOILER_PRODUCTS.find((p) => p.slug === slug);
}
