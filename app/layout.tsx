import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["300", "400", "500", "600", "700"],
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Znxis | Offensive Cyber Security Consultancy & Red Teaming",
  description:
    "Adversarial penetration testing, zero-day vulnerability research, cloud hardening, and 24/7 incident response for high-stakes enterprises.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${mono.variable} scroll-smooth`}
    >
      <body className="bg-[#090c14] font-sans text-[#0d152b] antialiased selection:bg-[#00e5a0] selection:text-[#090c14]">
        {children}
      </body>
    </html>
  );
}
