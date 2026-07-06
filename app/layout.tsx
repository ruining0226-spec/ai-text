import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "命格卡片生成器",
  description: "一张出生信息，抽取你的本命签、五行气质与人生关键词"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
