import type { Person, ProtoEvent } from "@/kit";
import type { Db } from "./model";
import { hashPassword } from "./rules";

/** The seeded people's password; the panel shows it so a tester can also sign in by hand. */
const PASSWORD = "analytical-engine";

/** A drawn stand-in for the picture a sign-in provider holds. */
const PICTURE = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#7c5a4a"/><circle cx="32" cy="26" r="12" fill="#f0d5c0"/><path d="M10 64c0-30 44-30 44 0z" fill="#22303c"/></svg>')}`;

/** The world a new prototype starts from: two accounts in Logto, one without a provider picture. */
export const seed = (): Db => ({
  accounts: [
    {
      id: "ada",
      name: "Ada Lovelace",
      email: "ada@example.com",
      passwordHash: hashPassword(PASSWORD),
      photo: null,
      picture: PICTURE,
    },
    {
      id: "grace",
      name: "Grace Hopper",
      email: "grace@example.com",
      passwordHash: hashPassword(PASSWORD),
      photo: null,
      picture: null,
    },
  ],
});

/** Who a tab can take the eyes of: everyone with an account. */
export const people = (db: Db): Person[] =>
  db.accounts.map((a) => ({
    id: a.id,
    name: a.name,
    note: `${a.email}\npassword: ${PASSWORD}`,
  }));

/** What happens outside the screen: nothing yet — a product adds its events here. */
export const EVENTS: Record<string, ProtoEvent<Db>> = {};
