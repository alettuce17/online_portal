import type { Metadata } from "next";
import { Inter } from "next/font/google";
// @ts-ignore: side-effect CSS import has no type declarations; add a "*.css" declaration file to fix properly
import "./globals.css";
import { SettingsProvider } from '@/components/SettingsProvider';

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "e-Lingkod Portal",
  description: "HR Management System",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <SettingsProvider>
          {children}
        </SettingsProvider>
      </body>
    </html>
  );
}