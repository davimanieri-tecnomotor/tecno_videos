import { Restrito } from "@/components/area-logada";
import { CascaEquipe } from "@/components/casca-equipe";

export default function LayoutGestor({ children }: { children: React.ReactNode }) {
  return (
    <Restrito area="gestor">
      <CascaEquipe area="gestor">{children}</CascaEquipe>
    </Restrito>
  );
}
