import type { Metadata } from "next";
import "./globals.css";
import { getSessionUser } from "@/lib/auth";
import { SessionProvider } from "@/components/SessionContext";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: "Best Community Service — Community Hub",
  description:
    "Accessible community services portal for classes, events, facility rentals, shuttle transit, home care, and donations.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialUser = await getSessionUser();

  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <SessionProvider initialUser={initialUser}>
          <AppShell>{children}</AppShell>
        </SessionProvider>
      </body>
    </html>
  );
}
