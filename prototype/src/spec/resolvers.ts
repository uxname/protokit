import type { Ctx } from "./model";
import { hashPassword, WRONG_PASSWORD } from "./rules";

type Args = Record<string, string>;

/** Root resolvers for schema.graphql; graphql-js calls each with (args, context). */
export const resolvers = {
  // The schema decides which fields leave: the password hash is not one of them.
  me: (_: Args, { db, me }: Ctx) =>
    db.accounts.find((x) => x.id === me) ?? null,

  signIn: ({ email, password }: Args, { db, tokenFor }: Ctx) => {
    const a = db.accounts.find((x) => x.email === email.trim().toLowerCase());
    if (!a || a.passwordHash !== hashPassword(password))
      throw new Error(WRONG_PASSWORD);
    return tokenFor(a.id);
  },

  setPhoto: ({ photo }: { photo?: string | null }, { db, me, update }: Ctx) => {
    if (!db.accounts.some((x) => x.id === me))
      throw new Error("Sign in again.");
    if (photo && !photo.startsWith("data:image/"))
      throw new Error("That file is not a picture.");
    update((next) => {
      const a = next.accounts.find((x) => x.id === me);
      if (a) a.photo = photo ?? null;
    });
    return true;
  },
};
