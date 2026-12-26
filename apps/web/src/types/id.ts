/**
 * Branded types for stronger type safety
 */

export type UUID = string & { readonly __brand: "UUID" };
export type Email = string & { readonly __brand: "Email" };
export type ISOString = string & { readonly __brand: "ISOString" };

export const asUUID = (val: string) => val as UUID;
export const asEmail = (val: string) => val as Email;
export const asISOString = (val: string) => val as ISOString;
