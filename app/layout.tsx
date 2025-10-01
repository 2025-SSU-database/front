import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import QueryClientLayout from "./queryClientLayout";

import "./globals.css";

export const metadata: Metadata = {
  title: "Senior - make project management easy",
  description: "Senior - make project management easy",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <QueryClientLayout>
          {children}
        </QueryClientLayout>
      </body>
    </html>
  );
}
