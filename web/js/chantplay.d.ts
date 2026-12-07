export type MelodyItem = { midi: number; beats: number; i?: number } | { rest: number; i?: number };
export function melodyOfGabc(src: string): MelodyItem[];
export function chantPitch(): number;
export function chantSound(): 'soft' | 'clear';
