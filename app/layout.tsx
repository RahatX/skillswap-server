import type { Metadata } from "next";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "SkillSwap — Small tasks, serious talent",
    template: "%s | SkillSwap",
  },
  description:
    "A focused marketplace where clients post quick tasks and skilled freelancers turn them into finished work.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  ),
  openGraph: {
    title: "SkillSwap — Small tasks, serious talent",
    description:
      "Post a focused task, compare proposals, hire securely, and keep momentum.",
    type: "website",
  },
};

const themeScript = `
  try {
    const stored = localStorage.getItem("skillswap-theme");
    const theme = stored || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    document.documentElement.dataset.theme = theme;
  } catch {}
`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Header />
        <main className="page-main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
