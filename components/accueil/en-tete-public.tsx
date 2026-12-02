"use client"

import Link from "next/link"
import { useState } from "react"
import { useMotionValueEvent, useScroll } from "framer-motion"
import { Menu } from "lucide-react"

import { Logo } from "@/components/app-shell/logo"
import { BasculeTheme } from "@/components/bascule-theme"
import { Button, buttonVariants } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"

const LIENS = [
  { libelle: "Fonctionnalités", href: "#fonctionnalites" },
  { libelle: "Pour qui", href: "#pour-qui" },
  { libelle: "Tarifs", href: "#tarifs" },
]

export function EnTetePublic() {
  const { scrollY } = useScroll()
  const [defile, setDefile] = useState(false)
  const [ouvert, setOuvert] = useState(false)
  useMotionValueEvent(scrollY, "change", (y) => setDefile(y > 12))

  return (
    <header
      className={cn(
        "sticky top-0 z-50 transition-[background-color,box-shadow,border-color] duration-300",
        defile
          ? "border-b border-border/70 bg-surface/75 shadow-[0_8px_24px_-16px_rgb(27_20_70/0.25)] backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      )}
    >
      <div className="mx-auto flex h-[72px] max-w-[1240px] items-center gap-8 px-4 sm:px-8">
        <Logo surFond="clair" />
        <nav aria-label="Navigation du site" className="hidden flex-1 md:block">
          <ul className="flex gap-1">
            {LIENS.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className="rounded-lg px-3.5 py-2 text-sm font-semibold text-encre-2 outline-none transition-colors hover:bg-accent hover:text-lien-fort focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  {l.libelle}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <BasculeTheme className="ms-auto" />
        <Link
          href="/connexion"
          className={cn(
            buttonVariants(),
            "hidden h-11 rounded-xl px-5 font-bold shadow-[0_8px_20px_-8px_rgb(91_63_217/0.7)] hover:bg-violet-fonce md:inline-flex"
          )}
        >
          Se connecter
        </Link>

        <Sheet open={ouvert} onOpenChange={setOuvert}>
          <SheetTrigger asChild>
            <Button variant="ghost" aria-label="Ouvrir le menu" className="size-11 md:hidden">
              <Menu className="size-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-72 gap-2 p-6">
            <SheetTitle className="mb-4">Menu</SheetTitle>
            {LIENS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOuvert(false)}
                className="flex min-h-11 items-center rounded-lg px-3 text-base font-semibold hover:bg-accent"
              >
                {l.libelle}
              </a>
            ))}
            <Link href="/connexion" className={cn(buttonVariants(), "mt-4 h-11 rounded-xl font-bold")}>
              Se connecter
            </Link>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  )
}
