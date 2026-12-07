export interface PsalmVerse { label: string; html: string }
export function isPsalmTone(src: string): boolean;
export function isGospelCanticle(src: string): boolean;
export function splitPsalm(src: string): { first: string; verses: PsalmVerse[] } | null;
export function versesHtml(verses: PsalmVerse[]): string;
