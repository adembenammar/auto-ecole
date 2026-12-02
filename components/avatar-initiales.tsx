import { cn } from "@/lib/utils"

// Couleurs de la palette, toutes avec un texte contrasté (AA).
const TEINTES = [
  "bg-primary text-white",
  "bg-corail text-nuit",
  "bg-jaune text-nuit",
  "bg-menthe text-nuit",
  "bg-encre text-jaune",
  "bg-accent text-lien-fort",
  "bg-[#FFE1DA] text-[#A3240E]",
  "bg-[#DDF5EA] text-[#11704A]",
]

function teinte(cle: string) {
  let h = 0
  for (const c of cle) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return TEINTES[h % TEINTES.length]
}

const TAILLES = {
  xs: "size-7 text-[11px] rounded-lg",
  sm: "size-9 text-xs rounded-xl",
  md: "size-11 text-sm rounded-2xl",
  lg: "size-16 text-xl rounded-[18px]",
}

/** Avatar à initiales, couleur stable dérivée du nom. Décoratif : le nom est toujours écrit à côté. */
export function AvatarInitiales({
  prenom,
  nom,
  taille = "sm",
  rond = false,
  className,
}: {
  prenom: string
  nom: string
  taille?: keyof typeof TAILLES
  rond?: boolean
  className?: string
}) {
  const initiales = `${prenom.charAt(0)}${nom.charAt(0)}`.toUpperCase()
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center font-extrabold select-none",
        TAILLES[taille],
        rond && "rounded-full",
        teinte(`${prenom} ${nom}`),
        className
      )}
    >
      {initiales}
    </span>
  )
}
