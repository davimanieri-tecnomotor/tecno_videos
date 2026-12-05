import { Restrito } from "@/components/area-logada";
import { CascaParceiro } from "@/components/casca-parceiro";

export default function LayoutParceiro({ children }: { children: React.ReactNode }) {
  return (
    <Restrito area="parceiro">
      <CascaParceiro>{children}</CascaParceiro>
    </Restrito>
  );
}
