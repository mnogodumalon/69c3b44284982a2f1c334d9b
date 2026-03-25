// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export type LookupValue = { key: string; label: string };
export type GeoLocation = { lat: number; long: number; info?: string };

export interface HandwerkerEintrag {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    firmenname?: string;
    ansprechpartner_vorname?: string;
    ansprechpartner_nachname?: string;
    gewerk?: LookupValue;
    telefonnummer?: string;
    email?: string;
    zuletzt_beauftragt?: string; // Format: YYYY-MM-DD oder ISO String
    kosten_letzter_auftrag?: number;
    zufriedenheit?: LookupValue;
    notizen?: string;
  };
}

export const APP_IDS = {
  HANDWERKER_EINTRAG: '69c3b421d269e3e657c2d84a',
} as const;


export const LOOKUP_OPTIONS: Record<string, Record<string, {key: string, label: string}[]>> = {
  handwerker_eintrag: {
    gewerk: [{ key: "elektriker", label: "Elektriker" }, { key: "maler", label: "Maler" }, { key: "klempner", label: "Klempner" }, { key: "gaertner", label: "Gärtner" }, { key: "reinigung", label: "Reinigung" }, { key: "sonstiges", label: "Sonstiges" }],
    zufriedenheit: [{ key: "bewertung_1", label: "1 – Sehr unzufrieden" }, { key: "bewertung_2", label: "2 – Unzufrieden" }, { key: "bewertung_3", label: "3 – Neutral" }, { key: "bewertung_4", label: "4 – Zufrieden" }, { key: "bewertung_5", label: "5 – Sehr zufrieden" }],
  },
};

export const FIELD_TYPES: Record<string, Record<string, string>> = {
  'handwerker_eintrag': {
    'firmenname': 'string/text',
    'ansprechpartner_vorname': 'string/text',
    'ansprechpartner_nachname': 'string/text',
    'gewerk': 'lookup/select',
    'telefonnummer': 'string/tel',
    'email': 'string/email',
    'zuletzt_beauftragt': 'date/date',
    'kosten_letzter_auftrag': 'number',
    'zufriedenheit': 'lookup/radio',
    'notizen': 'string/textarea',
  },
};

type StripLookup<T> = {
  [K in keyof T]: T[K] extends LookupValue | undefined ? string | undefined
    : T[K] extends LookupValue[] | undefined ? string[] | undefined
    : T[K];
};

// Helper Types for creating new records (lookup fields as plain strings for API)
export type CreateHandwerkerEintrag = StripLookup<HandwerkerEintrag['fields']>;