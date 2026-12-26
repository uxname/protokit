import { Link } from "@tanstack/react-router";
import { LogIn, LogOut, RotateCw, TriangleAlert } from "lucide-react";
import type { FC } from "react";
import { useQuery } from "urql";
import { MeDocument, type MeQuery } from "@/generated/graphql";
import { errorText, t, useSession } from "@/kit";
import { cn } from "@/lib/cn";
import { Alert, AlertDescription, AlertTitle } from "@/ui/alert";
import { Avatar, AvatarFallback, AvatarImage } from "@/ui/avatar";
import { Button } from "@/ui/button";

/**
 * Who is signed in. `unknown` until the account is known: a signed-in person never sees
 * "Sign in" for a moment, nor when the account cannot load. A token whose account is gone
 * (the world was reset) ends as a stranger: `me` is null.
 */
export const useMe = () => {
  const token = useSession((s) => s.token);
  const [{ data, error, fetching }, reload] = useQuery({
    query: MeDocument,
    pause: !token,
  });
  return {
    me: token ? data?.me : null,
    unknown: Boolean(token) && data === undefined,
    error,
    fetching,
    retry: () => reload({ requestPolicy: "network-only" }),
  };
};

type Me = NonNullable<MeQuery["me"]>;

/** The uploaded photo, else the provider's picture, else initials (also when a picture fails to load). */
export const UserAvatar: FC<{ me: Me; className?: string }> = ({
  me,
  className,
}) => {
  const src = me.photo ?? me.picture;
  return (
    <Avatar className={className}>
      {src && <AvatarImage src={src} alt="" className="object-cover" />}
      <AvatarFallback className={cn("border", className && "text-2xl")}>
        {me.name
          .split(/\s+/)
          .slice(0, 2)
          .map((word) => word[0])
          .join("")
          .toUpperCase()}
      </AvatarFallback>
    </Avatar>
  );
};

/** The header's account controls, the same on every screen with the frame. */
export const AccountControls: FC = () => {
  const setToken = useSession((s) => s.setToken);
  const { me, unknown } = useMe();

  if (unknown) return null;
  if (!me)
    return (
      <Button size="sm" asChild>
        <Link to="/sign-in">
          <LogIn /> Sign in
        </Link>
      </Button>
    );
  return (
    <>
      <Link
        to="/account"
        className="flex min-w-0 items-center gap-2 rounded-full text-sm font-medium outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
      >
        <UserAvatar me={me} />
        <span className="truncate">{me.name}</span>
      </Link>
      <Button variant="outline" size="sm" onClick={() => setToken(null)}>
        <LogOut /> <span className="sr-only sm:not-sr-only">Sign out</span>
      </Button>
    </>
  );
};

/** What a screen shows when the account cannot load. */
export const AccountError: FC = () => {
  const { unknown, error, fetching, retry } = useMe();
  if (!unknown || !error) return null;
  return (
    <Alert className="mx-auto max-w-md text-left">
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
            if (!fetching) retry();
          }}
        >
          <RotateCw /> {t.retry}
        </Button>
      </AlertDescription>
    </Alert>
  );
};
