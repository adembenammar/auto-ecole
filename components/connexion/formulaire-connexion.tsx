"use client";

import { useSearchParams } from "next/navigation";
import { useActionState, useState, useTransition } from "react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { demanderReinitialisation, seConnecter } from "@/lib/actions/auth";
import { cn } from "@/lib/utils";

// Connexion par e-mail et mot de passe uniquement (F-01).

function Champ({
  id,
  label,
  icone: Icone,
  children,
  action,
}: {
  id: string;
  label: string;
  icone: LucideIcon;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <Label htmlFor={id} className="text-sm font-bold">
          {label}
        </Label>
        {action}
      </div>
      <div className="group relative flex items-center">
        <Icone
          aria-hidden="true"
          className="pointer-events-none absolute start-3.5 size-[18px] text-muted-foreground transition-colors group-focus-within:text-lien"
        />
        {children}
      </div>
    </div>
  );
}

const CLASSES_INPUT =
  "h-12 w-full rounded-xl border border-input bg-surface ps-11 pe-4 text-[15px] text-foreground shadow-[0_1px_2px_rgb(27_20_70/0.04)] outline-none transition-[border-color,box-shadow] placeholder:text-[#8A84A8] hover:border-ligne-forte focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/15";

export function FormulaireConnexion() {
  const parametres = useSearchParams();
  const [voirMdp, setVoirMdp] = useState(false);
  const [etat, connecter, envoi] = useActionState(seConnecter, undefined);
  const [oubliOuvert, setOubliOuvert] = useState(false);
  const [envoiOubli, demarrerOubli] = useTransition();
  const erreur =
    etat?.erreur ??
    (parametres.get("erreur") === "acces"
      ? "Ce compte n'a pas accès à cet espace."
      : undefined);

  return (
    <div className="flex w-full max-w-[420px] flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-[32px] leading-tight font-extrabold tracking-tight">
          Bon retour parmi nous
        </h1>
        <p className="text-[15px] text-encre-2">
          Connectez-vous pour accéder à votre espace.
        </p>
      </div>

      <form
        action={connecter}
        className="flex flex-col gap-5"
        noValidate={false}
      >
        <input
          type="hidden"
          name="suivant"
          value={parametres.get("suivant") ?? ""}
        />
        {erreur && (
          <p
            role="alert"
            className="rounded-xl border border-doux-rouge-ligne bg-doux-rouge px-4 py-3 text-sm font-semibold text-doux-rouge-texte"
          >
            <span aria-hidden="true">▲ </span>
            {erreur}
          </p>
        )}
        <Champ id="email" label="Adresse e-mail" icone={Mail}>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="prenom.nom@exemple.fr"
            defaultValue={etat?.email}
            aria-invalid={Boolean(erreur)}
            className={CLASSES_INPUT}
          />
        </Champ>

        <Champ
          id="mdp"
          label="Mot de passe"
          icone={Lock}
          action={
            <Dialog open={oubliOuvert} onOpenChange={setOubliOuvert}>
              <DialogTrigger asChild>
                <button
                  type="button"
                  className="rounded text-sm font-bold text-lien outline-none hover:text-lien-fort hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  Mot de passe oublié ?
                </button>
              </DialogTrigger>
              <DialogContent className="rounded-carte sm:max-w-md">
                <DialogHeader>
                  <DialogTitle className="text-xl font-extrabold">
                    Réinitialiser le mot de passe
                  </DialogTitle>
                  <DialogDescription>
                    Indiquez votre adresse e-mail : vous recevrez un lien pour
                    choisir un nouveau mot de passe.
                  </DialogDescription>
                </DialogHeader>
                <form
                  className="flex flex-col gap-4"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const email = String(
                      new FormData(e.currentTarget).get("email") ?? "",
                    );
                    demarrerOubli(async () => {
                      const r = await demanderReinitialisation(email);
                      setOubliOuvert(false);
                      toast.success("Demande envoyée", {
                        description: r.message,
                      });
                    });
                  }}
                >
                  <Champ id="email-oubli" label="Adresse e-mail" icone={Mail}>
                    <input
                      id="email-oubli"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      className={CLASSES_INPUT}
                    />
                  </Champ>
                  <DialogFooter>
                    <Button
                      type="submit"
                      disabled={envoiOubli}
                      className="h-11 rounded-xl px-5 font-bold"
                    >
                      {envoiOubli && (
                        <Loader2 aria-hidden="true" className="animate-spin" />
                      )}
                      Envoyer le lien
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          }
        >
          <input
            id="mdp"
            name="mdp"
            type={voirMdp ? "text" : "password"}
            required
            autoComplete="current-password"
            className={cn(CLASSES_INPUT, "pe-12")}
          />
          <button
            type="button"
            onClick={() => setVoirMdp((v) => !v)}
            aria-label={
              voirMdp ? "Masquer le mot de passe" : "Afficher le mot de passe"
            }
            aria-pressed={voirMdp}
            className="absolute end-1.5 flex size-9 items-center justify-center rounded-lg text-muted-foreground outline-none hover:bg-accent hover:text-lien-fort focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {voirMdp ? (
              <EyeOff className="size-[18px]" />
            ) : (
              <Eye className="size-[18px]" />
            )}
          </button>
        </Champ>

        <Label
          htmlFor="souvenir"
          className="flex min-h-11 w-fit cursor-pointer items-center gap-2.5 text-sm font-semibold"
        >
          <Checkbox
            id="souvenir"
            name="souvenir"
            className="size-5 rounded-md"
          />
          Se souvenir de moi
        </Label>

        <Button
          type="submit"
          disabled={envoi}
          aria-busy={envoi}
          className="h-12 rounded-xl text-[15px] font-extrabold shadow-[0_10px_24px_-10px_rgb(91_63_217/0.8)] hover:bg-violet-fonce disabled:opacity-100"
        >
          {envoi ? (
            <>
              <Loader2 aria-hidden="true" className="size-5 animate-spin" />
              Connexion…
            </>
          ) : (
            <>
              Se connecter
              <ArrowRight
                aria-hidden="true"
                className="size-[18px] rtl:rotate-180"
              />
            </>
          )}
        </Button>
      </form>

    </div>
  );
}
