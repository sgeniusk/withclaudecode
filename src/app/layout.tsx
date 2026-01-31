import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI 아웃라인 생성기",
  description: "AI가 도와주는 마인드맵 & 아웃라이너",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
