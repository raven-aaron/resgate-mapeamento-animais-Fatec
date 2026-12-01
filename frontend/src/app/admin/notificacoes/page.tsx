import { redirect } from "next/navigation";
import { administradorAtual } from "../../../lib/auth";
import AdminShell from "../../../components/admin/AdminShell";
import PainelNotificacoes from "../../../components/notificacoes/PainelNotificacoes";
export const dynamic = "force-dynamic";
export default async function NotificacoesAdmin() {
  const usuario = await administradorAtual();
  if (!usuario?.adminResgate) redirect("/admin/login");
  return <AdminShell nome={usuario.nome} titulo="NOTIFICAÇÕES"><PainelNotificacoes administrativo /></AdminShell>;
}
