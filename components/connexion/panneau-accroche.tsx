"use client"

import { motion } from "framer-motion"
import { CalendarClock, Check } from "lucide-react"

import { Flottant } from "@/components/animations"
import { Logo } from "@/components/app-shell/logo"

const POINTS = [
  "Planning des moniteurs et des véhicules",
  "Suivi des heures en temps réel",
  "Indicateurs qui aident, sans jamais décider",
]

export function PanneauAccroche({ nomAutoEcole }: { nomAutoEcole: string }) {
  return (
    <section
      aria-label="Présentation"
      className="relative flex flex-col overflow-hidden bg-encre px-6 py-8 text-white sm:px-10 lg:min-h-screen lg:px-14 lg:py-12"
    >
      {/* Dégradé subtil et formes floues */}
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(120%_80%_at_0%_0%,#3A2A9E_0%,transparent_60%),radial-gradient(90%_70%_at_100%_100%,#5B3FD9_0%,transparent_55%)] opacity-80" />
      <div aria-hidden="true" className="absolute -right-24 top-1/3 size-80 rounded-full bg-corail/25 blur-[100px]" />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.08)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent)]"
      />

      <div className="relative">
        <Logo sousTitre={nomAutoEcole} />
      </div>

      <div className="relative mt-10 flex flex-1 flex-col justify-center gap-8 lg:mt-0">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="flex max-w-md flex-col gap-4"
        >
          <h2 className="text-3xl leading-tight font-extrabold tracking-tight sm:text-4xl">
            Chaque leçon compte. <span className="text-jaune">Anticipez</span> plutôt que de rattraper.
          </h2>
          <ul className="hidden flex-col gap-2.5 sm:flex">
            {POINTS.map((p) => (
              <li key={p} className="flex items-center gap-3 text-sm font-semibold text-sidebar-foreground">
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-menthe text-nuit">
                  <Check aria-hidden="true" className="size-3.5" strokeWidth={3} />
                </span>
                {p}
              </li>
            ))}
          </ul>
        </motion.div>

        {/* Cartes flottantes d'illustration */}
        <div aria-hidden="true" className="relative hidden h-52 max-w-md lg:block">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="absolute top-0 left-0 w-72"
          >
            <Flottant amplitude={8} duree={6} className="-rotate-2">
              <div className="rounded-carte bg-white p-5 text-nuit shadow-flottante">
                <div className="flex items-center gap-3">
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-primary text-white">
                    <CalendarClock className="size-5" />
                  </span>
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-muted-foreground">Prochaine leçon</span>
                    <span className="text-lg font-extrabold">Vendredi · 09:00</span>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between rounded-xl bg-background px-3 py-2 text-xs font-semibold text-encre-2">
                  <span>Karim M. · Clio 2</span>
                  <span className="font-bold text-lien">RDV agence</span>
                </div>
              </div>
            </Flottant>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="absolute top-32 left-60 w-52"
          >
            <Flottant amplitude={6} duree={5} delai={0.8} className="rotate-3">
              <div className="rounded-2xl bg-jaune p-4 text-nuit shadow-flottante">
                <span className="text-xs font-bold">Mes heures</span>
                <div className="mt-1 text-2xl font-extrabold">12 h / 20 h</div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-encre/15">
                  <div className="h-full w-[60%] rounded-full bg-encre" />
                </div>
              </div>
            </Flottant>
          </motion.div>
        </div>
      </div>

      <p className="relative mt-8 hidden text-xs text-[#B4AEDB] lg:block">
        Données hébergées dans l&apos;Union européenne · conforme au RGPD
      </p>
    </section>
  )
}
