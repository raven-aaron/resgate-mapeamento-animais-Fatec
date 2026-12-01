import { redirect, notFound } from "next/navigation";
import { administradorAtual } from "../../../../lib/auth";
import AdminShell from "../../../../components/admin/AdminShell";
import SalaConversa from "../../../../components/chat/SalaConversa";
export const dynamic = "force-dynamic";
export default async function ConversaAdmin({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[1-9]\d{0,9}$/.test(id)) notFound();
  const usuario = await administradorAtual();
  if (!usuario?.adminResgate) redirect("/admin/login");
  return <AdminShell nome={usuario.nome} titulo="CONVERSA"><SalaConversa id={Number(id)} administrativo /></AdminShell>;
}
