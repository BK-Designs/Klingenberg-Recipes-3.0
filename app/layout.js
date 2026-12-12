import Link from "next/link";
import { EB_Garamond, DM_Sans } from "next/font/google";
import BottomNav from "@/components/BottomNav";
import WakeLock from "@/components/WakeLock";
import "./globals.css";

const serif = EB_Garamond({ subsets: ["latin"], weight: ["400", "500"], style: ["normal", "italic"], variable: "--font-serif" });
const sans = DM_Sans({ subsets: ["latin"], variable: "--font-sans" });

export const metadata = {
  title: "Klingenberg Recipes",
  description: "Recipes for the Klingenberg family",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <header className="topbar">
          <div className="topbar-inner">
            <nav className="topnav start" aria-label="Main">
              <Link href="/">Recipes</Link>
            </nav>
            <Link href="/" className="brand">
              <img className="brand-mark" src="/logo.svg" alt="" width="40" height="40" />
              <span>Klingenberg Recipes</span>
            </Link>
            <div className="topbar-end">
              <nav className="topnav" aria-label="Add">
                <Link href="/recipes/new">Add recipe</Link>
              </nav>
              <WakeLock />
            </div>
          </div>
        </header>
        <main>{children}</main>
        <BottomNav />
      </body>
    </html>
  );
}
