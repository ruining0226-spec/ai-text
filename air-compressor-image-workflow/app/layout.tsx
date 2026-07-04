import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "空压机场景化图片批量生成器",
  description: "空压机场景图片 Prompt 批量生成与 mock 生图工作流",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
