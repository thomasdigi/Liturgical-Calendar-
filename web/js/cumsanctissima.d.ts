// Types for cumsanctissima.js (used by the tests and the build scripts).
export const PROTECTED: Record<string, any>;
export const NEW_SAINTS: any[];
export const COMMONS: Record<string, any>;
export function paschaltide(date: string): boolean;
export function cumSanctissima(date: string, mass: any, version: string): any;
export function martyrologySaints(date: string): Promise<[string, ...any[]][]>;
export function newSaints(date: string): any[];
