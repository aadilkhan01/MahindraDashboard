import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import Script from "next/script";
import { ThemeProvider } from "@/lib/theme-context";
import "./globals.css";

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-mono",
});
const sans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "Mahindra EV — Range Intelligence",
  description: "Real-world EV driving range loss prediction, drivers, and engineering recommendations",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${mono.variable} ${sans.variable}`}>
      <body className="antialiased">
        {/* Set data-theme before hydration so light-mode users don't see a dark flash on load. */}
        <Script id="theme-init" strategy="beforeInteractive">
          {`try{document.documentElement.setAttribute("data-theme",localStorage.getItem("mahindra_btms_theme")||"dark")}catch(e){}`}
        </Script>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
