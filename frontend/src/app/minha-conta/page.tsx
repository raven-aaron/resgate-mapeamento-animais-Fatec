import { redirect } from "next/navigation";
import LogoutButton from "../../components/auth/LogoutButton";
import CustomButton from "../../components/CustomButton";
import FormPage, { FormPanel } from "../../components/FormPage";
import { usuarioAtual } from "../../lib/auth";

export const dynamic = "force-dynamic";

export default async function MinhaContaPage() {
  const usuario = await usuarioAtual();
  if (!usuario) redirect("/login?retorno=%2Fminha-conta");

  return (
    <FormPage eyebrow="Área do usuário" title="MINHA CONTA" description="Gerencie seus dados e ocorrências.">
      <FormPanel aria-label="Dados da conta conectada">
        <h2>{usuario.nome}</h2>
        <p><strong>E-mail:</strong> {usuario.email}</p>
        <div className="action-row">
          <CustomButton href="/mensagens" variant="gray">Minhas conversas</CustomButton>
          <CustomButton href="/notificacoes" variant="outline">Notificações</CustomButton>
          <CustomButton href="/minhas-ocorrencias" variant="orange">Minhas ocorrências</CustomButton>
        </div>
        <div className="action-row"><LogoutButton destino="/" texto="Sair da minha conta" /></div>
      </FormPanel>
    </FormPage>
  );
}
