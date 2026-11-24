import { AccountShell } from "@/components/account/AccountShell";

/** Account area: mock-auth guard + side nav (see AccountShell). */
export default function AccountLayout({ children }: LayoutProps<"/llogaria">) {
  return <AccountShell>{children}</AccountShell>;
}
