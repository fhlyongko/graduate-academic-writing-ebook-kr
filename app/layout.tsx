import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host") ?? "localhost:3000";
  const protocol = requestHeaders.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const image = `${protocol}://${host}/og.png`;
  return {
    title: "대학원생을 위한 학술 영어 논문 작성 | 개정 확장판",
    description: "연구 설계에서 투고와 심사 대응까지 다루는 이용직 교수의 대학원생 학술 영어 논문 작성 e-book.",
    openGraph: { title: "대학원생을 위한 학술 영어 논문 작성", description: "연구 설계에서 투고와 심사 대응까지 - 개정 확장판", type: "book", images: [{ url: image }] },
    twitter: { card: "summary_large_image", title: "대학원생을 위한 학술 영어 논문 작성", description: "개정 확장판 · 이용직", images: [image] },
    icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ko"><body>{children}</body></html>;
}
