import { redirect } from "next/navigation";
import { administradorAtual } from "../../../lib/auth";
import AdminShell from "../../../components/admin/AdminShell";
import CaixaEntrada from "../../../components/chat/CaixaEntrada";
export const dynamic = "force-dynamic";
export default async function MensagensAdmin() {
  const usuario = await administradorAtual();
  if (!usuario?.adminResgate) redirect("/admin/login");
  return <AdminShell nome={usuario.nome} titulo="MENSAGENS"><CaixaEntrada administrativo /></AdminShell>;
}
