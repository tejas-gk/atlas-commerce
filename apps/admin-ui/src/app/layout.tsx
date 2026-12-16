import React from "react";
import "./global.css";
import "@workspace/ui/commerce.css";
import Providers from "./provider";

export const metadata = {
  title: "Atlas Commerce | Admin",
  description: "admin",
};


export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`min-h-screen font-sans antialiased `}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
