import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ToastProvider } from "@/components/gamification/ToastProvider";
import { GlobalCursorFX } from "@/components/ui/motion/GlobalCursorFX";
import { MotionProvider } from "@/components/ui/motion/MotionReveal";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "EduVR Quest — Oyunlaştırılmış VR Eğitim ve Simülasyon Portalı",
    template: "%s | EduVR Quest",
  },
  description:
    "K12 ve yükseköğretim öğrencileri için Unity VR ve web tabanlı simülasyonlarla XP, seviye, otomatik rozet ve liderlik tablosu sunan oyunlaştırma portalı.",
};

const THEME_INIT_SCRIPT = `(function(){try{var k="eduvr-theme";var saved=localStorage.getItem(k);var dark=saved?saved==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",dark);document.documentElement.setAttribute("data-theme",dark?"dark":"light");}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="tr"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <MotionProvider>
          <GlobalCursorFX />
          <ToastProvider>
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </ToastProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
