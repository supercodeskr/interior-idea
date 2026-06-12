import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Fraunces, DM_Mono } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces" });
const dmMono = DM_Mono({ weight: ["400", "500"], subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "HaksFurn — Collection 2026",
  description: "Mobile Catalog",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${jakarta.variable} ${fraunces.variable} ${dmMono.variable} font-sans antialiased bg-[#F7F3EC]`}>
        {children}
      </body>
    </html>
  );
}
