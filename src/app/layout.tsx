import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { draftMode } from "next/headers";
import { VisualEditing } from "next-sanity/visual-editing";
import { DisableDraftMode } from "@/components/DisableDraftMode";
import { shareMetadata, siteDescription, siteTitle } from "@/lib/site-metadata";

export const metadata: Metadata = {
  metadataBase: new URL("https://wehub.rashmiranjanparija.in"),
  title: siteTitle,
  description: siteDescription,
  ...shareMetadata(siteTitle, siteDescription),
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        {(await draftMode()).isEnabled && (
          <>
            <DisableDraftMode />
            <VisualEditing />
          </>
        )}
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          {" "}
          {/* Wrap children with ThemeProvider> */}
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
