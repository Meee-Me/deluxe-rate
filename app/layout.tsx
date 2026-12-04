import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Baloo_2, Hind } from "next/font/google";
import { siteUrl } from "@/lib/format";
import AccountButton from "@/components/AccountButton";
import "./globals.css";

const baloo = Baloo_2({ subsets: ["latin", "devanagari"], weight: ["600", "800"], variable: "--font-baloo", display: "swap" });
const hind = Hind({ subsets: ["latin", "devanagari"], weight: ["400", "500", "600"], variable: "--font-hind", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: "Deluxe Rate: know the fair price before you pay",
  description: "Real prices people near you actually paid: autos, sabzi, plumbers, haircuts, rent. Check the going rate, then bargain with confidence.",
  openGraph: { siteName: "Deluxe Rate", locale: "en_IN", type: "website" },
};
export const viewport: Viewport = { themeColor: "#ffb400", colorScheme: "light dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${baloo.variable} ${hind.variable}`}>
      <body>
        <nav>
          <Link className="brand" href="/">Deluxe <b>Rate</b></Link>
          <div className="links"><Link href="/#rates">Check a price</Link><Link href="/shop">Order online</Link><Link href="/#add">Add a price</Link><Link href="/#how">How it works</Link></div>
          <AccountButton />
        </nav>
        {children}
        <footer><span><strong>Deluxe Rate</strong> · a Deluxe website</span><span>Prices are shared by users and may vary.</span></footer>
        <script async src="https://deluxe-main.vercel.app/deluxe.js" data-app="rate" />
      </body>
    </html>
  );
}
