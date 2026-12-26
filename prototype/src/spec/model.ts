import type { ProtoCtx } from "@/kit";

export interface Account {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  photo: string | null;
  picture: string | null;
}

/** Everything the simulated server holds. */
export interface Db {
  accounts: Account[];
}

/**
 * The shape of `Db`. A field added, renamed or retyped → raise it: a world a browser saved
 * by the older shape is replaced by a fresh `seed()` instead of breaking screens.
 */
export const DB_VERSION = 1;

export type Ctx = ProtoCtx<Db>;
