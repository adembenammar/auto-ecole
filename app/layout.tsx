import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import { Fournisseurs } from "@/components/fournisseurs";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Auto-école",
    template: "%s · Auto-école",
  },
  description:
    "Gestion d'auto-école : planning, suivi des élèves et préparation à l'examen.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" dir="ltr" suppressHydrationWarning className={`${manrope.variable} h-full antialiased`}>
      <body className="min-h-full">
        <Fournisseurs>{children}</Fournisseurs>
      </body>
    </html>
  );
}
