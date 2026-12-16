import React from "react";
import "./globals.css";
import "@workspace/ui/commerce.css";

import Providers from "./provider";


export const metadata = {
  title: "Atlas Commerce | Seller",
  description: "Manage your Atlas Commerce store",
};


export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`min-h-screen bg-background font-sans antialiased `}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
