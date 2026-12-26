import { Link } from "@tanstack/react-router";
import { LogIn, LogOut, RotateCw, TriangleAlert } from "lucide-react";
import type { FC } from "react";
import { useQuery } from "urql";
import { AppShell } from "@/components/AppShell";
import { MeDocument } from "@/generated/graphql";
import { errorText, t, useSession } from "@/kit";
import { Alert, AlertDescription, AlertTitle } from "@/ui/alert";
import { Button } from "@/ui/button";

/** The template's home page: a placeholder a product replaces, with the header's account controls. */
export const Home: FC = () => {
  const token = useSession((s) => s.token);
  const setToken = useSession((s) => s.setToken);
  const [{ data, error, fetching }, reload] = useQuery({
    query: MeDocument,
    pause: !token,
  });
  const me = token ? data?.me : null;
  // Until the account is known the header stays empty: a signed-in person never sees
  // "Sign in" for a moment, nor when the account cannot load: they are signed in, so the page
  // says what is wrong instead. A token whose account is gone (the world was reset) ends as a stranger.
  const unknown = Boolean(token) && data === undefined;

  const actions = unknown ? null : me ? (
    <>
      <span className="truncate text-sm text-muted-foreground">{me.email}</span>
      <Button variant="outline" size="sm" onClick={() => setToken(null)}>
        <LogOut /> Sign out
      </Button>
    </>
  ) : (
    <Button size="sm" asChild>
      <Link to="/sign-in">
        <LogIn /> Sign in
      </Link>
    </Button>
  );

  return (
    <AppShell actions={actions}>
      <div className="mx-auto flex max-w-2xl flex-1 flex-col justify-center gap-3 px-6 py-20 text-center">
        <h1 className="text-3xl font-bold tracking-tight">
          {me ? `Welcome, ${me.name}` : "Welcome"}
        </h1>
        <p className="text-muted-foreground">
          The home page of the template. A product made from it puts its own
          first screen here.
        </p>
        {unknown && error && (
          <Alert className="mt-4 text-left">
            <TriangleAlert />
            <AlertTitle>Couldn't load your account</AlertTitle>
            <AlertDescription>
              {errorText(error)}
              <Button
                variant="outline"
                size="sm"
                className="mt-2"
                aria-disabled={fetching}
                onClick={() => {
                  if (!fetching) reload({ requestPolicy: "network-only" });
                }}
              >
                <RotateCw /> {t.retry}
              </Button>
            </AlertDescription>
          </Alert>
        )}
      </div>
    </AppShell>
  );
};
