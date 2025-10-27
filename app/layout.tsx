import type { Metadata } from "next";
import QueryClientLayout from "../lib/queryClientLayout";

import "./globals.css";

export const metadata: Metadata = {
  title: "Zenior",
  description: "Make project management easy",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko-KR">
      <body>
        <QueryClientLayout>
          {children}
        </QueryClientLayout>
      </body>
    </html>
  );
}
