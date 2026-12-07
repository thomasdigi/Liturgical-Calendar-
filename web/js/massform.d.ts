// Types for web/js/massform.js (used by the tests).
type Section = { heading: unknown; latin?: string; vernacular?: string };
export function applyMassForm(sections: Section[], langId: string): Section[];
