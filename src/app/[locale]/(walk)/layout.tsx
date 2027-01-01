import { MobileTabbar } from "@/components/layout/mobile-tabbar";
import { SiteHeader } from "@/components/layout/site-header";
import { WelcomeDialog } from "@/features/auth/components/welcome-dialog";
import { ClientMessages } from "@/i18n/client-messages";

// Pas de pied de page : la vidéo, ses pièces, puis la suivante.
export default function WalkLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClientMessages group="walk">
      <div className="flex min-h-svh flex-col">
        <SiteHeader />
        <main id="contenu" className="flex-1 pb-[calc(5.75rem+env(safe-area-inset-bottom))] md:pb-0">
          {children}
        </main>
        <MobileTabbar />
        <WelcomeDialog />
      </div>
    </ClientMessages>
  );
}
