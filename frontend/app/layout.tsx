import type { Metadata } from "next";
import { PwaRegister } from "./pwa-register";
import "sweetalert2/dist/sweetalert2.min.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "SIMADIN | Sistem Informasi Akademik Madrasah Diniyah",
  description: "Prototipe sistem informasi akademik Madrasah Diniyah.",
  applicationName: "SIMADIN",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
  appleWebApp: {
    capable: true,
    title: "SIMADIN",
    statusBarStyle: "default",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="min-h-full">
        <PwaRegister />
        {children}
      </body>
    </html>
  );
}
