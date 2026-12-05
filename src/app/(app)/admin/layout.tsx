import { Restrito } from "@/components/area-logada";
import { CascaEquipe } from "@/components/casca-equipe";

export default function LayoutAdmin({ children }: { children: React.ReactNode }) {
  return (
    <Restrito area="admin">
      <CascaEquipe area="admin">{children}</CascaEquipe>
    </Restrito>
  );
}
