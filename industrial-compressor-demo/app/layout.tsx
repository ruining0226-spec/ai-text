import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Industrial Air Compressor Solutions",
  description:
    "Energy-saving compressed air systems for global factories and industrial applications.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-industrial-black text-industrial-text">
        {children}
      </body>
    </html>
  );
}
