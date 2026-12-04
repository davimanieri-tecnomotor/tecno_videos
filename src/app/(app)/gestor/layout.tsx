import { Restrito } from "@/components/area-logada";

export default function LayoutGestor({ children }: { children: React.ReactNode }) {
  return <Restrito area="gestor">{children}</Restrito>;
}
