
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import NavLinks from "@/components/nav-links";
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
    default: "Page Turners",
    template: "%s | Page Turners",
  },
  description:
    "A book club for discovering books, sharing reviews, and finding your next great read.",
};

export default function RootLayout({
  children,
}: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <header>
          <div>
            <Link href="/" aria-label="Page Turners home">
              <span>Page Turners</span>
            </Link>
            <NavLinks />
          </div>
        </header>

        <main>{children}</main>

        <footer>
          <p>Page Turners — Read, share, and discover.</p>
        </footer>
      </body>
    </html>
  );
}
