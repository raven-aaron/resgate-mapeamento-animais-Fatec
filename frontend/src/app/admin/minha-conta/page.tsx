import { redirect } from "next/navigation";
import { administradorAtual } from "../../../lib/auth";
import AdminShell from "../../../components/admin/AdminShell";
import CustomButton from "../../../components/CustomButton";
export const dynamic = "force-dynamic";
export default async function MinhaContaAdmin() {
  const usuario = await administradorAtual();
  if (!usuario?.adminResgate) redirect("/admin/login");
  return <AdminShell nome={usuario.nome} titulo="MINHA CONTA">
    <section className="form-panel">
      <h2>{usuario.nome}</h2><p><strong>E-mail:</strong> {usuario.email}</p>
      <div className="action-row action-row-navigation">
        <CustomButton href="/admin" variant="gray">Voltar ao painel administrativo</CustomButton>
        <CustomButton href="/admin/mensagens" variant="orange">Minhas conversas</CustomButton>
        <CustomButton href="/admin/notificacoes" variant="outline">Notificações</CustomButton>
      </div>
    </section>
  </AdminShell>;
}
