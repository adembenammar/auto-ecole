"use client"

import { useState, useTransition } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { CheckCircle2, Loader2, Lock } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { reinitialiserMotDePasse } from "@/lib/actions/auth"
import { cn } from "@/lib/utils"

export function FormulaireReinitialisation() {
  const jeton = useSearchParams().get("jeton") ?? ""
  const [erreur, setErreur] = useState<string | null>(jeton ? null : "Lien incomplet : ouvrez le lien reçu par e-mail.")
  const [fait, setFait] = useState(false)
  const [envoi, demarrer] = useTransition()

  function envoyer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const mdp = String(f.get("mdp") ?? "")
    if (mdp !== String(f.get("confirmation") ?? "")) {
      setErreur("Les deux mots de passe ne correspondent pas.")
      return
    }
    demarrer(async () => {
      const r = await reinitialiserMotDePasse(jeton, mdp)
      if (r.ok) setFait(true)
      else setErreur(r.erreur)
    })
  }

  if (fait) {
    return (
      <div role="status" className="flex w-full max-w-[420px] flex-col items-center gap-4 text-center">
        <CheckCircle2 aria-hidden="true" className="size-12 text-menthe" />
        <h1 className="text-2xl font-extrabold">Mot de passe modifié</h1>
        <p className="text-encre-2">Vous pouvez maintenant vous connecter avec votre nouveau mot de passe.</p>
        <Link href="/connexion" className={cn(buttonVariants(), "h-11 rounded-xl px-5 font-bold")}>
          Se connecter
        </Link>
      </div>
    )
  }

  return (
    <form onSubmit={envoyer} className="flex w-full max-w-[420px] flex-col gap-5">
      <div className="flex flex-col gap-2">
        <h1 className="text-[28px] leading-tight font-extrabold tracking-tight">Nouveau mot de passe</h1>
        <p className="text-sm text-encre-2">8 caractères minimum, avec au moins une lettre et un chiffre.</p>
      </div>
      {erreur && (
        <p role="alert" className="rounded-xl border border-doux-rouge-ligne bg-doux-rouge px-4 py-3 text-sm font-semibold text-doux-rouge-texte">
          <span aria-hidden="true">▲ </span>
          {erreur}
        </p>
      )}
      {[
        { id: "mdp", label: "Nouveau mot de passe" },
        { id: "confirmation", label: "Confirmer le mot de passe" },
      ].map(({ id, label }) => (
        <div key={id} className="flex flex-col gap-2">
          <Label htmlFor={id} className="font-bold">
            {label}
          </Label>
          <div className="relative flex items-center">
            <Lock aria-hidden="true" className="pointer-events-none absolute start-3.5 size-4 text-muted-foreground" />
            <Input id={id} name={id} type="password" required minLength={8} autoComplete="new-password" className="h-12 rounded-xl bg-surface ps-10" />
          </div>
        </div>
      ))}
      <Button type="submit" disabled={envoi || !jeton} className="h-12 rounded-xl text-[15px] font-extrabold">
        {envoi && <Loader2 aria-hidden="true" className="animate-spin" />}
        Enregistrer le mot de passe
      </Button>
    </form>
  )
}
