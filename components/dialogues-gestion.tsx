"use client"

// Boîtes de dialogue de création (administration) : élève, moniteur, véhicule.
import { useState, useTransition } from "react"
import { Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ajouterMoniteur, ajouterVehicule, inscrireEleve } from "@/lib/actions/inscriptions"
import { CHAMP_SELECT } from "@/lib/styles"

type Personne = { id: string; prenom: string; nom: string }
type Forfait = { id: string; libelle: string; heuresIncluses: number; tarif: number }
type Vehicule = { id: string; modele: string; immatriculation: string }

const CHAMP = "h-11 rounded-xl bg-background"
const ENVOI_LOCAL = "Aucun fournisseur d'e-mail configuré : l'invitation est dans stockage/boite-envoi."

function Champ({ id, label, children, className }: { id: string; label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`flex flex-col gap-2 ${className ?? ""}`}>
      <Label htmlFor={id} className="font-bold">
        {label}
      </Label>
      {children}
    </div>
  )
}

function Fenetre({
  titre,
  description,
  libelle,
  className,
  formulaireId,
  envoi,
  ouvert,
  setOuvert,
  children,
}: {
  titre: string
  description: string
  libelle: React.ReactNode
  className?: string
  formulaireId: string
  envoi: boolean
  ouvert: boolean
  setOuvert: (o: boolean) => void
  children: React.ReactNode
}) {
  return (
    <>
      <Button className={className} onClick={() => setOuvert(true)}>
        {libelle}
      </Button>
      <Dialog open={ouvert} onOpenChange={setOuvert}>
        <DialogContent className="max-h-[92vh] overflow-y-auto rounded-carte sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl font-extrabold">{titre}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>
          {children}
          <DialogFooter className="gap-2">
            <Button variant="outline" className="h-11 rounded-xl font-bold" onClick={() => setOuvert(false)}>
              Annuler
            </Button>
            <Button type="submit" form={formulaireId} disabled={envoi} className="h-11 rounded-xl px-5 font-extrabold">
              {envoi && <Loader2 aria-hidden="true" className="animate-spin" />}
              Enregistrer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

const texte = (f: FormData, cle: string) => String(f.get(cle) ?? "")

export function InscrireEleve({
  forfaits,
  moniteurs,
  libelle = "+ Inscrire un élève",
  className = "h-11 rounded-xl px-4 font-bold",
}: {
  forfaits: Forfait[]
  moniteurs: Personne[]
  libelle?: React.ReactNode
  className?: string
}) {
  const [ouvert, setOuvert] = useState(false)
  const [envoi, demarrer] = useTransition()
  const router = useRouter()

  function envoyer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    demarrer(async () => {
      const r = await inscrireEleve({
        prenom: texte(f, "prenom"),
        nom: texte(f, "nom"),
        email: texte(f, "email"),
        telephone: texte(f, "telephone"),
        dateNaissance: texte(f, "naissance"),
        categorie: texte(f, "categorie") as "B",
        boite: texte(f, "boite") as "manuelle",
        forfaitId: texte(f, "forfait"),
        moniteurReferentId: texte(f, "moniteur"),
      })
      if (!r.ok) return void toast.error("Inscription impossible", { description: r.erreur })
      setOuvert(false)
      toast.success(`${texte(f, "prenom")} ${texte(f, "nom")} est inscrit·e`, {
        description: r.local ? ENVOI_LOCAL : "Un e-mail l'invite à choisir son mot de passe.",
        action: { label: "Voir la fiche", onClick: () => router.push(`/admin/eleves/${r.id}`) },
      })
    })
  }

  return (
    <Fenetre
      titre="Inscrire un élève"
      description="L'élève reçoit un e-mail pour activer son espace. Le forfait est ajouté à son solde."
      libelle={libelle}
      className={className}
      formulaireId="f-eleve"
      envoi={envoi}
      ouvert={ouvert}
      setOuvert={setOuvert}
    >
      <form id="f-eleve" onSubmit={envoyer} className="grid grid-cols-2 gap-3">
        <Champ id="ie-prenom" label="Prénom">
          <Input id="ie-prenom" name="prenom" required maxLength={60} autoComplete="off" className={CHAMP} />
        </Champ>
        <Champ id="ie-nom" label="Nom">
          <Input id="ie-nom" name="nom" required maxLength={60} autoComplete="off" className={CHAMP} />
        </Champ>
        <Champ id="ie-email" label="E-mail" className="col-span-2">
          <Input id="ie-email" name="email" type="email" required autoComplete="off" className={CHAMP} />
        </Champ>
        <Champ id="ie-tel" label="Téléphone">
          <Input id="ie-tel" name="telephone" type="tel" required placeholder="06 12 34 56 78" className={CHAMP} />
        </Champ>
        <Champ id="ie-naissance" label="Date de naissance">
          <Input id="ie-naissance" name="naissance" type="date" required className={CHAMP} />
        </Champ>
        <Champ id="ie-categorie" label="Permis">
          <select id="ie-categorie" name="categorie" defaultValue="B" className={CHAMP_SELECT}>
            <option value="B">B</option>
            <option value="AAC">AAC (conduite accompagnée)</option>
            <option value="A2">A2</option>
          </select>
        </Champ>
        <Champ id="ie-boite" label="Boîte">
          <select id="ie-boite" name="boite" defaultValue="manuelle" className={CHAMP_SELECT}>
            <option value="manuelle">Manuelle</option>
            <option value="automatique">Automatique</option>
          </select>
        </Champ>
        <Champ id="ie-forfait" label="Forfait">
          <select id="ie-forfait" name="forfait" required defaultValue={forfaits[0]?.id} className={CHAMP_SELECT}>
            {forfaits.map((x) => (
              <option key={x.id} value={x.id}>
                {x.libelle} · {x.tarif} €
              </option>
            ))}
          </select>
        </Champ>
        <Champ id="ie-moniteur" label="Moniteur référent">
          <select id="ie-moniteur" name="moniteur" required defaultValue={moniteurs[0]?.id} className={CHAMP_SELECT}>
            {moniteurs.map((m) => (
              <option key={m.id} value={m.id}>
                {m.prenom} {m.nom}
              </option>
            ))}
          </select>
        </Champ>
      </form>
    </Fenetre>
  )
}

export function AjouterMoniteur({ vehicules }: { vehicules: Vehicule[] }) {
  const [ouvert, setOuvert] = useState(false)
  const [envoi, demarrer] = useTransition()

  function envoyer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    demarrer(async () => {
      const r = await ajouterMoniteur({
        prenom: texte(f, "prenom"),
        nom: texte(f, "nom"),
        email: texte(f, "email"),
        telephone: texte(f, "telephone"),
        vehiculeId: texte(f, "vehicule"),
        heuresContrat: Number(texte(f, "contrat")),
      })
      if (!r.ok) return void toast.error("Ajout impossible", { description: r.erreur })
      setOuvert(false)
      toast.success(`${texte(f, "prenom")} a rejoint l'équipe`, {
        description: r.local ? ENVOI_LOCAL : "Un e-mail l'invite à choisir son mot de passe.",
      })
    })
  }

  return (
    <Fenetre
      titre="Ajouter un moniteur"
      description="Semaine type par défaut : du lundi au vendredi, 9 h–12 h et 14 h–18 h. Le moniteur l'ajuste ensuite."
      libelle="+ Ajouter un moniteur"
      className="h-11 rounded-xl px-4 font-bold"
      formulaireId="f-moniteur"
      envoi={envoi}
      ouvert={ouvert}
      setOuvert={setOuvert}
    >
      <form id="f-moniteur" onSubmit={envoyer} className="grid grid-cols-2 gap-3">
        <Champ id="am-prenom" label="Prénom">
          <Input id="am-prenom" name="prenom" required maxLength={60} className={CHAMP} />
        </Champ>
        <Champ id="am-nom" label="Nom">
          <Input id="am-nom" name="nom" required maxLength={60} className={CHAMP} />
        </Champ>
        <Champ id="am-email" label="E-mail" className="col-span-2">
          <Input id="am-email" name="email" type="email" required className={CHAMP} />
        </Champ>
        <Champ id="am-tel" label="Téléphone">
          <Input id="am-tel" name="telephone" type="tel" required className={CHAMP} />
        </Champ>
        <Champ id="am-contrat" label="Heures au contrat">
          <Input id="am-contrat" name="contrat" type="number" min={1} max={48} defaultValue={35} required className={CHAMP} />
        </Champ>
        <Champ id="am-vehicule" label="Véhicule habituel" className="col-span-2">
          <select id="am-vehicule" name="vehicule" required defaultValue={vehicules[0]?.id} className={CHAMP_SELECT}>
            {vehicules.map((v) => (
              <option key={v.id} value={v.id}>
                {v.modele} · {v.immatriculation}
              </option>
            ))}
          </select>
        </Champ>
      </form>
    </Fenetre>
  )
}

export function AjouterVehicule({ aujourdhui }: { aujourdhui: string }) {
  const [ouvert, setOuvert] = useState(false)
  const [envoi, demarrer] = useTransition()

  function envoyer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    demarrer(async () => {
      const r = await ajouterVehicule({
        modele: texte(f, "modele"),
        immatriculation: texte(f, "immat"),
        boite: texte(f, "boite") as "manuelle",
        annee: Number(texte(f, "annee")),
        kilometrage: Number(texte(f, "km")),
        prochaineRevisionKm: Number(texte(f, "revision")),
        controleTechnique: texte(f, "ct"),
        assurance: texte(f, "assurance"),
      })
      if (!r.ok) return void toast.error("Ajout impossible", { description: r.erreur })
      setOuvert(false)
      toast.success(`${texte(f, "modele")} ajouté à la flotte`)
    })
  }

  return (
    <Fenetre
      titre="Ajouter un véhicule"
      description="Les échéances (contrôle technique, assurance, révision) sont suivies automatiquement."
      libelle="+ Ajouter un véhicule"
      className="h-11 rounded-xl px-4 font-bold"
      formulaireId="f-vehicule"
      envoi={envoi}
      ouvert={ouvert}
      setOuvert={setOuvert}
    >
      <form id="f-vehicule" onSubmit={envoyer} className="grid grid-cols-2 gap-3">
        <Champ id="av-modele" label="Modèle">
          <Input id="av-modele" name="modele" required maxLength={60} placeholder="Clio 5" className={CHAMP} />
        </Champ>
        <Champ id="av-immat" label="Immatriculation">
          <Input id="av-immat" name="immat" required placeholder="AB-123-CD" pattern="[A-Za-z]{2}-\d{3}-[A-Za-z]{2}" className={CHAMP} />
        </Champ>
        <Champ id="av-boite" label="Boîte">
          <select id="av-boite" name="boite" defaultValue="manuelle" className={CHAMP_SELECT}>
            <option value="manuelle">Manuelle</option>
            <option value="automatique">Automatique</option>
          </select>
        </Champ>
        <Champ id="av-annee" label="Année">
          <Input id="av-annee" name="annee" type="number" min={1990} max={2030} required defaultValue={2024} className={CHAMP} />
        </Champ>
        <Champ id="av-km" label="Kilométrage">
          <Input id="av-km" name="km" type="number" min={0} required defaultValue={0} className={CHAMP} />
        </Champ>
        <Champ id="av-revision" label="Prochaine révision (km)">
          <Input id="av-revision" name="revision" type="number" min={0} required defaultValue={15000} className={CHAMP} />
        </Champ>
        <Champ id="av-ct" label="Contrôle technique">
          <Input id="av-ct" name="ct" type="date" required min={aujourdhui} className={CHAMP} />
        </Champ>
        <Champ id="av-assurance" label="Fin d'assurance">
          <Input id="av-assurance" name="assurance" type="date" required min={aujourdhui} className={CHAMP} />
        </Champ>
      </form>
    </Fenetre>
  )
}
