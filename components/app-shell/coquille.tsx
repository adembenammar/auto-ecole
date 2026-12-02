"use client"

import { useEffect, useState } from "react"

import { cn } from "@/lib/utils"

import { BarreHaut, type DonneesEntete } from "@/components/app-shell/barre-haut"
import { MenuLateral, type UtilisateurMenu } from "@/components/app-shell/menu-lateral"
import { NavBasMobile } from "@/components/app-shell/nav-bas-mobile"
import { MENUS, type Espace } from "@/components/app-shell/navigation"

const CLE_REPLI = "auto-ecole:menu-replie"

const LIBELLES_COURTS: Record<string, string> = {
  "Mon planning": "Planning",
  "Mes élèves": "Élèves",
  Disponibilités: "Dispos",
  "Mon profil": "Profil",
}

/** Structure des espaces internes : menu latéral + barre du haut + contenu. */
export function Coquille({
  espace,
  utilisateur,
  badges,
  entete,
  sousTitre,
  children,
}: {
  espace: Espace
  /** Sous-titre du logo (par défaut celui du menu de l'espace) */
  sousTitre?: string
  utilisateur: UtilisateurMenu
  badges?: Record<string, number>
  entete: DonneesEntete
  children: React.ReactNode
}) {
  const [replie, setReplie] = useState(false)
  const titre = sousTitre ?? MENUS[espace].sousTitre

  // Préférence d'affichage propre au navigateur (lue après le montage).
  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture unique d'une préférence locale
      if (localStorage.getItem(CLE_REPLI) === "1") setReplie(true)
    } catch {}
  }, [])

  const basculer = () =>
    setReplie((r) => {
      try {
        localStorage.setItem(CLE_REPLI, r ? "0" : "1")
      } catch {}
      return !r
    })

  return (
    <div className="min-h-screen lg:flex">
      <MenuLateral espace={espace} sousTitre={titre} utilisateur={utilisateur} badges={badges} replie={replie} onBasculer={basculer} />
      <div className="flex min-w-0 flex-1 flex-col">
        <BarreHaut espace={espace} sousTitre={titre} utilisateur={utilisateur} badges={badges} entete={entete} />
        <main
          className={cn(
            "flex min-w-0 flex-1 flex-col gap-6 px-4 py-6 sm:px-8 lg:px-10 lg:py-8",
            espace === "moniteur" && "pb-28 lg:pb-8"
          )}
        >
          {children}
        </main>
      </div>
      {/* Le moniteur utilise surtout son téléphone : onglets en bas de l'écran */}
      {espace === "moniteur" && (
        <NavBasMobile
          libelle="Navigation moniteur"
          entrees={MENUS.moniteur.entrees.map((e) => ({
            libelle: LIBELLES_COURTS[e.libelle] ?? e.libelle,
            href: e.href!,
            icone: e.icone,
            racine: e.href === "/moniteur",
          }))}
        />
      )}
    </div>
  )
}
