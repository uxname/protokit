import { Link } from "@tanstack/react-router";
import type { FC } from "react";
import { AppShell } from "@/components/AppShell";
import { AccountControls, AccountError } from "@/components/account";
import { APP_NAME } from "@/components/brand";
import { Button } from "@/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/ui/card";

const CARDS = [
  ["Sign-in and account", "Secure sign-in, settings and password."],
  ["Your profile", "Your name and photo."],
  ["Two languages and themes", "English and Russian, light and dark."],
];

/** The template's home page: a neutral first screen a product replaces with its own. */
export const Home: FC = () => (
  <AppShell actions={<AccountControls />}>
    <div className="flex flex-1 flex-col gap-10 bg-muted px-6 py-14">
      <AccountError />
      <div className="mx-auto flex max-w-xl flex-col items-center gap-4 text-center">
        <h1 className="text-4xl font-bold tracking-tight">{APP_NAME}</h1>
        <p className="text-muted-foreground">
          Everything starts with your account. Sign in and set up your profile.
        </p>
        <Button size="lg" className="mt-2" asChild>
          <Link to="/account">Open your profile</Link>
        </Button>
      </div>
      <div className="mx-auto grid w-full max-w-4xl gap-4 md:grid-cols-3">
        {CARDS.map(([title, text]) => (
          <Card key={title}>
            <CardHeader>
              <CardTitle>
                <h2>{title}</h2>
              </CardTitle>
              <CardDescription>{text}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>
    </div>
  </AppShell>
);
