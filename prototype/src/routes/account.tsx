import { createFileRoute } from "@tanstack/react-router";
import { APP_NAME } from "@/components/brand";
import { Account } from "@/screens/Account";

export const Route = createFileRoute("/account")({
  component: Account,
  head: () => ({ meta: [{ title: `Your profile — ${APP_NAME}` }] }),
});
