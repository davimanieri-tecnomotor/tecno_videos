import { Restrito } from "@/components/area-logada";

export default function LayoutAdmin({ children }: { children: React.ReactNode }) {
  return <Restrito area="admin">{children}</Restrito>;
}
