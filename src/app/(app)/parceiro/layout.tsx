import { Restrito } from "@/components/area-logada";

export default function LayoutParceiro({ children }: { children: React.ReactNode }) {
  return <Restrito area="parceiro">{children}</Restrito>;
}
