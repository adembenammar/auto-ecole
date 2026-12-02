// Chaque page publique compose sa propre mise en page
// (accueil avec en-tête et pied de page, connexion en écran partagé).
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
