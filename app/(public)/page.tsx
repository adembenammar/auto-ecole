import Link from "next/link"
import {
  ArrowRight,
  BellRing,
  CalendarDays,
  Check,
  CircleCheck,
  Clock3,
  GraduationCap,
  LayoutDashboard,
  Smartphone,
  UserRoundCog,
  type LucideIcon,
} from "lucide-react"

import { ApercuHero } from "@/components/accueil/apercu-hero"
import { EnTetePublic } from "@/components/accueil/en-tete-public"
import { ProgressionDefilement, TitreAnime } from "@/components/accueil/titre-anime"
import { MotifEspace } from "@/components/accueil/motifs"
import { PiedDePage } from "@/components/accueil/pied-de-page"
import { Apparition } from "@/components/animations"
import { Inclinaison } from "@/components/inclinaison"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const OBJECTIFS = [
  { valeur: "−50 %", texte: "de temps passé à planifier chaque semaine" },
  { valeur: "−30 %", texte: "d'absences non prévenues grâce aux rappels" },
  { valeur: "+10 pts", texte: "de réussite des élèves présentés à l'examen" },
]

const FONCTIONNALITES: { titre: string; texte: string; icone: LucideIcon; tuile: string }[] = [
  {
    titre: "Planning moniteurs et véhicules",
    texte: "Vue semaine par moniteur, détection automatique des conflits de véhicule, de moniteur ou d'élève.",
    icone: CalendarDays,
    tuile: "bg-primary text-white",
  },
  {
    titre: "Suivi des heures en temps réel",
    texte: "Heures effectuées, planifiées et restantes sur le forfait, visibles par l'équipe et par l'élève.",
    icone: Clock3,
    tuile: "bg-corail text-nuit",
  },
  {
    titre: "Rappels et relances",
    texte: "Rappel la veille et deux heures avant la leçon, relances de paiement et de documents manquants.",
    icone: BellRing,
    tuile: "bg-jaune text-nuit",
  },
  {
    titre: "Espace élève",
    texte: "Réservation en ligne dans la limite du forfait, progression, commentaires du moniteur et paiements.",
    icone: Smartphone,
    tuile: "bg-menthe text-nuit",
  },
  {
    titre: "Confirmation de présence",
    texte: "L'élève confirme sa leçon en un clic depuis son espace ; le moniteur et l'administration le voient aussitôt.",
    icone: CircleCheck,
    tuile: "bg-encre text-jaune",
  },
  {
    titre: "Préparation à l'examen",
    texte: "Un score de réussite à l'examen, ses trois facteurs principaux et les heures restantes estimées. La décision reste au moniteur.",
    icone: GraduationCap,
    tuile: "bg-accent text-lien-fort",
  },
]

const ETAPES = [
  {
    titre: "Paramétrez l'auto-école",
    texte: "Moniteurs, véhicules, forfaits et horaires d'ouverture. Les élèves reçoivent une invitation par e-mail.",
  },
  {
    titre: "Planifiez et validez",
    texte: "Les élèves réservent, les moniteurs valident chaque leçon et évaluent les compétences sur 4 niveaux.",
  },
  {
    titre: "Présentez au bon moment",
    texte: "Après chaque leçon validée, le score de préparation est mis à jour. Le moniteur sait quand proposer l'examen.",
  },
]

const ESPACES = [
  {
    href: "/admin",
    titre: "Administration",
    texte: "Tableau de bord, planning, fiches élèves et suivi des modèles.",
    icone: LayoutDashboard,
    fond: "bg-primary text-white",
    pastille: "bg-jaune text-nuit",
    motif: "graphique" as const,
  },
  {
    href: "/moniteur",
    titre: "Moniteur",
    texte: "Leçons du jour, validation et compétences à travailler.",
    icone: UserRoundCog,
    fond: "bg-corail text-nuit",
    pastille: "bg-white text-[#C2391C]",
    motif: "route" as const,
  },
  {
    href: "/eleve",
    titre: "Élève",
    texte: "Prochaine leçon, heures restantes et réservation en ligne.",
    icone: GraduationCap,
    fond: "bg-jaune text-nuit",
    pastille: "bg-encre text-jaune",
    motif: "cible" as const,
  },
]

const INCLUS = [
  "Planning, réservation et validation des leçons",
  "Espace élève installable sur téléphone",
  "Rappels par e-mail et SMS",
  "Score de préparation à l'examen, activable",
  "Données hébergées dans l'Union européenne",
]

function Surtitre({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-ligne-forte bg-surface/70 px-3 py-1 text-xs font-extrabold tracking-wide text-lien-fort uppercase">
      {children}
    </span>
  )
}

export default function Accueil() {
  return (
    <div className="relative overflow-x-clip">
      {/* Décor : cercles flous et grille en pointillés */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[980px]">
        <div className="grille-points absolute inset-0 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_30%,black,transparent)]" />
        <div className="anim-deriver absolute -top-40 -left-32 size-[520px] rounded-full bg-primary/25 blur-[110px]" />
        <div className="anim-deriver absolute top-24 -right-24 size-[420px] rounded-full bg-corail/25 blur-[110px] [animation-delay:-6s]" />
        <div className="anim-deriver absolute top-[520px] left-1/3 size-[360px] rounded-full bg-jaune/30 blur-[110px] [animation-delay:-12s]" />
      </div>

      <ProgressionDefilement />
      <EnTetePublic />

      <main>
        {/* Section principale */}
        <section className="mx-auto grid max-w-[1240px] items-center gap-12 px-4 pt-10 pb-16 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:pt-16 lg:pb-24">
          <Apparition className="flex flex-col items-start gap-6">
            <Surtitre>Gestion d&apos;auto-école + préparation à l&apos;examen</Surtitre>
            <TitreAnime debut="Moins d'absences, des élèves" accent="mieux préparés" fin="." />
            <p className="max-w-xl text-lg leading-relaxed text-encre-2">
              Planning, suivi des heures et rappels au même endroit. L&apos;application estime les chances de
              réussite de chaque élève à l&apos;examen et indique les compétences à travailler. Elle aide
              l&apos;équipe, elle ne décide jamais à sa place.
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href="#tarifs"
                className={cn(
                  buttonVariants(),
                  "h-12 rounded-xl px-6 text-[15px] font-bold shadow-[0_10px_24px_-10px_rgb(91_63_217/0.8)] hover:bg-violet-fonce"
                )}
              >
                Demander une démo
              </a>
              <a
                href="#pour-qui"
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "group h-12 rounded-xl border-input bg-surface px-6 text-[15px] font-bold text-foreground"
                )}
              >
                Voir les espaces
                <ArrowRight
                  aria-hidden="true"
                  className="transition-transform group-hover:translate-x-0.5 rtl:rotate-180"
                />
              </a>
            </div>
          </Apparition>
          <ApercuHero />
        </section>

        {/* Objectifs */}
        <section aria-label="Objectifs" className="mx-auto max-w-[1240px] px-4 sm:px-8">
          <Apparition className="grid gap-px overflow-hidden rounded-carte bg-[#2E2566] shadow-carte sm:grid-cols-3">
            {OBJECTIFS.map((o) => (
              <div key={o.valeur} className="flex flex-col gap-1 bg-encre px-7 py-7">
                <span className="text-4xl font-extrabold tracking-tight text-jaune">{o.valeur}</span>
                <span className="text-sm font-semibold text-sidebar-foreground">{o.texte}</span>
              </div>
            ))}
          </Apparition>
          <p className="mt-3 text-center text-xs text-muted-foreground">
            Objectifs fixés par le cahier des charges, à mesurer avec l&apos;auto-école pilote.
          </p>
        </section>

        {/* Fonctionnalités */}
        <section id="fonctionnalites" className="mx-auto max-w-[1240px] scroll-mt-24 px-4 py-24 sm:px-8">
          <Apparition className="mx-auto mb-12 flex max-w-2xl flex-col items-center gap-4 text-center">
            <Surtitre>Fonctionnalités</Surtitre>
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-[40px]">Tout ce qu&apos;il faut, rien de plus</h2>
            <p className="text-base text-encre-2">
              Pensée pour être utilisée sans formation par l&apos;administration, et sur téléphone par les moniteurs et les
              élèves.
            </p>
          </Apparition>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FONCTIONNALITES.map(({ titre, texte, icone: Icone, tuile }, i) => (
              <li key={titre}>
                <Apparition delai={(i % 3) * 0.08} className="h-full">
                  <Inclinaison className="h-full rounded-carte">
                  <article className="group flex h-full flex-col gap-4 rounded-carte border border-border bg-surface p-6 shadow-carte transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-carte-survol">
                    <span
                      className={cn(
                        "flex size-12 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3",
                        tuile
                      )}
                    >
                      <Icone aria-hidden="true" className="size-6" />
                    </span>
                    <h3 className="text-lg font-extrabold">{titre}</h3>
                    <p className="text-sm leading-relaxed text-encre-2">{texte}</p>
                  </article>
                  </Inclinaison>
                </Apparition>
              </li>
            ))}
          </ul>
        </section>

        {/* Comment ça marche */}
        <section aria-labelledby="t-etapes" className="bg-surface/60 py-24">
          <div className="mx-auto max-w-[1240px] px-4 sm:px-8">
            <Apparition className="mx-auto mb-14 flex max-w-2xl flex-col items-center gap-4 text-center">
              <Surtitre>Comment ça marche</Surtitre>
              <h2 id="t-etapes" className="text-3xl font-extrabold tracking-tight sm:text-[40px]">
                Opérationnel en trois étapes
              </h2>
            </Apparition>
            <ol className="relative grid gap-10 md:grid-cols-3 md:gap-8">
              <span
                aria-hidden="true"
                className="absolute top-7 bottom-7 left-7 w-0.5 bg-gradient-to-b from-primary via-corail to-jaune md:top-7 md:right-[16.6%] md:bottom-auto md:left-[16.6%] md:h-0.5 md:w-auto md:bg-gradient-to-r"
              />
              {ETAPES.map((e, i) => (
                <li key={e.titre}>
                  <Apparition delai={i * 0.12} className="relative flex gap-5 md:flex-col md:items-center md:text-center">
                    <span className="relative z-10 flex size-14 shrink-0 items-center justify-center rounded-full border-4 border-background bg-encre text-xl font-extrabold text-jaune shadow-carte">
                      {i + 1}
                    </span>
                    <div className="flex flex-col gap-2 pt-2 md:pt-0">
                      <h3 className="text-lg font-extrabold">{e.titre}</h3>
                      <p className="max-w-xs text-sm leading-relaxed text-encre-2">{e.texte}</p>
                    </div>
                  </Apparition>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Espaces de démonstration */}
        <section id="pour-qui" className="mx-auto max-w-[1240px] scroll-mt-24 px-4 py-24 sm:px-8">
          <Apparition className="mb-12 flex flex-col items-start gap-4">
            <Surtitre>Pour qui</Surtitre>
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-[40px]">Un espace pour chaque rôle</h2>
            <p className="max-w-2xl text-base text-encre-2">
              Ouvrez les espaces de démonstration avec des données d&apos;exemple. Chacun ne voit que ce dont il a
              besoin.
            </p>
          </Apparition>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {ESPACES.map(({ href, titre, texte, icone: Icone, fond, pastille, motif }, i) => (
              <li key={href}>
                <Apparition delai={i * 0.08} className="h-full">
                  <Inclinaison className="h-full rounded-carte" intensite={8}>
                  <Link
                    href={href}
                    className={cn(
                      "group relative flex h-full min-h-[260px] flex-col gap-3 overflow-hidden rounded-carte p-6 shadow-carte outline-none transition-[transform,box-shadow] duration-300 hover:-translate-y-1.5 hover:shadow-carte-survol focus-visible:ring-4 focus-visible:ring-ring/60",
                      fond
                    )}
                  >
                    <MotifEspace motif={motif} />
                    <span
                      className={cn(
                        "relative flex size-12 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110",
                        pastille
                      )}
                    >
                      <Icone aria-hidden="true" className="size-6" />
                    </span>
                    <span className="relative mt-2 text-xl font-extrabold">{titre}</span>
                    <span className="relative max-w-[16rem] text-sm font-medium opacity-90">{texte}</span>
                    <span className="relative mt-auto inline-flex items-center gap-1.5 text-sm font-extrabold">
                      Ouvrir l&apos;espace
                      <ArrowRight
                        aria-hidden="true"
                        className="size-4 transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180"
                      />
                    </span>
                  </Link>
                  </Inclinaison>
                </Apparition>
              </li>
            ))}
          </ul>
        </section>

        {/* Tarifs */}
        <section id="tarifs" className="mx-auto max-w-[1240px] scroll-mt-24 px-4 pb-24 sm:px-8">
          <Apparition className="relative overflow-hidden rounded-[28px] bg-encre px-6 py-12 text-white shadow-flottante sm:px-12">
            <div aria-hidden="true" className="absolute -top-24 -right-16 size-80 rounded-full bg-primary/50 blur-[90px]" />
            <div aria-hidden="true" className="absolute -bottom-28 left-10 size-72 rounded-full bg-corail/30 blur-[90px]" />
            <div className="relative grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
              <div className="flex flex-col gap-4">
                <span className="text-xs font-extrabold tracking-wide text-jaune uppercase">Tarifs</span>
                <h2 className="text-3xl font-extrabold tracking-tight sm:text-[40px]">
                  Une formule simple, à la taille de votre auto-école
                </h2>
                <p className="max-w-xl text-base text-sidebar-foreground">
                  Le tarif est en cours de définition avec l&apos;auto-école pilote. Demandez une démo pour en
                  discuter et tester l&apos;application sur vos propres données.
                </p>
                <div className="mt-2 flex flex-wrap gap-3">
                  <Link
                    href="/connexion"
                    className={cn(buttonVariants(), "h-12 rounded-xl bg-jaune px-6 text-[15px] font-extrabold text-nuit hover:bg-jaune/90")}
                  >
                    Demander une démo
                  </Link>
                  <a
                    href="#pour-qui"
                    className={cn(
                      buttonVariants({ variant: "outline" }),
                      "h-12 rounded-xl border-white/30 bg-transparent px-6 text-[15px] font-bold text-white hover:bg-white/10 hover:text-white"
                    )}
                  >
                    Voir les espaces
                  </a>
                </div>
              </div>
              <ul className="flex flex-col gap-3 rounded-carte border border-white/10 bg-white/5 p-6 backdrop-blur">
                {INCLUS.map((x) => (
                  <li key={x} className="flex items-start gap-3 text-sm font-semibold">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-menthe text-nuit">
                      <Check aria-hidden="true" className="size-3.5" strokeWidth={3} />
                    </span>
                    {x}
                  </li>
                ))}
              </ul>
            </div>
          </Apparition>
        </section>
      </main>

      <PiedDePage />
    </div>
  )
}
