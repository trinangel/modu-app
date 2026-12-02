import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MODU — 어떤 교과서든 모두 모였다! 재미있는 영단어 어드벤처",
  description:
    "Play Together, Learn Together, MODU — 어떤 교과서든 모두 모였다! 재미있는 영단어 어드벤처",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Fredoka:wght@400..700&family=Jua&family=Londrina+Sketch&family=Londrina+Solid:wght@300;400;900&family=Poor+Story&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-gradient-to-b from-amber-50/90 via-orange-50/50 to-sky-50/60 text-slate-800 antialiased selection:bg-amber-200 selection:text-amber-950">
        {children}
      </body>
    </html>
  );
}
