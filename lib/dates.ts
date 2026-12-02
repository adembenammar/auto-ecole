// Les dates de l'application sont des heures locales de l'auto-école
// ("AAAA-MM-JJTHH:MM"). On les manipule en UTC pour obtenir le même
// affichage côté serveur et côté navigateur, quel que soit leur fuseau.

const FUSEAU = "UTC"

export function versDate(locale: string): Date {
  const complete = locale.length === 10 ? `${locale}T00:00` : locale
  return new Date(`${complete}:00Z`)
}

export function versLocale(d: Date): string {
  return d.toISOString().slice(0, 16)
}

export function jour(locale: string): string {
  return locale.slice(0, 10)
}

export function heure(locale: string): string {
  return locale.slice(11, 16)
}

export function heureNum(locale: string): number {
  return Number(locale.slice(11, 13)) + Number(locale.slice(14, 16)) / 60
}

export function ajouterMinutes(locale: string, minutes: number): string {
  return versLocale(new Date(versDate(locale).getTime() + minutes * 60_000))
}

export function ajouterJours(locale: string, jours: number): string {
  return ajouterMinutes(locale, jours * 24 * 60).slice(0, locale.length)
}

/** 0 = lundi … 6 = dimanche */
export function jourSemaine(locale: string): number {
  return (versDate(locale).getUTCDay() + 6) % 7
}

export function lundiDe(locale: string): string {
  return ajouterJours(jour(locale), -jourSemaine(locale))
}

export function joursEntre(a: string, b: string): number {
  return Math.round((versDate(jour(b)).getTime() - versDate(jour(a)).getTime()) / 86_400_000)
}

function formater(locale: string, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("fr-FR", { timeZone: FUSEAU, ...options }).format(
    versDate(locale)
  )
}

const majuscule = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** « Vendredi 16 octobre » */
export function dateLongue(locale: string) {
  return majuscule(formater(locale, { weekday: "long", day: "numeric", month: "long" }))
}

/** « 3 juin 2026 » */
export function dateComplete(locale: string) {
  return formater(locale, { day: "numeric", month: "long", year: "numeric" })
}

/** « Mer 14 oct. » */
export function dateCourte(locale: string) {
  return majuscule(
    formater(locale, { weekday: "short", day: "numeric", month: "short" }).replace(/\.(?= )/, "")
  )
}

/** « lun. » → « LUN » */
export function abregeJour(locale: string) {
  return formater(locale, { weekday: "short" }).replace(".", "").toUpperCase()
}

export function numeroJour(locale: string) {
  return formater(locale, { day: "numeric" })
}

export function plageHoraire(debut: string, dureeMin: number) {
  return `${heure(debut)}–${heure(ajouterMinutes(debut, dureeMin))}`
}

export function dureeTexte(dureeMin: number) {
  const h = Math.floor(dureeMin / 60)
  const m = dureeMin % 60
  return m ? `${h} h ${String(m).padStart(2, "0")}` : `${h} h`
}

/** Numéro de semaine ISO 8601 (« 42 ») */
export function semaineIso(locale: string): number {
  const d = versDate(jour(locale))
  d.setUTCDate(d.getUTCDate() + 3 - ((d.getUTCDay() + 6) % 7))
  const premierJeudi = new Date(Date.UTC(d.getUTCFullYear(), 0, 4))
  return 1 + Math.round(((d.getTime() - premierJeudi.getTime()) / 86_400_000 - 3 + ((premierJeudi.getUTCDay() + 6) % 7)) / 7)
}
