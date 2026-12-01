"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import CustomButton from "../CustomButton";

export default function LoginForm({ admin = false }: { admin?: boolean }) {
  const router = useRouter();
  const params = useSearchParams();
  const solicitado = params.get("retorno") || "";
  const retorno = solicitado.startsWith("/") && !solicitado.startsWith("//") && !solicitado.startsWith("/\\") && !solicitado.startsWith("/admin") ? solicitado : "/resgate";
  const retornoAdmin = solicitado === "/admin" || (solicitado.startsWith("/admin/") && !solicitado.startsWith("/admin/login"));
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [manterConectado, setManterConectado] = useState(true);
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (carregando) return;
    setCarregando(true);
    setErro("");
    try {
      const resposta = await fetch("/api/auth/login", {
        method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, senha, admin, manterConectado }),
      });
      const resultado = await resposta.json();
      if (!resposta.ok) throw new Error(resultado.erro || "Falha ao entrar.");
      // Confirma que o navegador recebeu o cookie antes de acessar páginas protegidas.
      const sessao = await fetch(admin?"/api/auth/admin/me":"/api/auth/me", { cache: "no-store", credentials: "same-origin" });
      const atual = await sessao.json() as { usuario?: { id: number } | null };
      if (!sessao.ok || !atual.usuario) throw new Error("Não foi possível confirmar a sessão. Confira se os cookies estão habilitados.");
      window.dispatchEvent(new Event("resgate-auth"));
      router.replace(admin ? (retornoAdmin ? solicitado : "/admin") : retorno);
      router.refresh();
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Não foi possível entrar.");
    } finally { setCarregando(false); }
  }
  return (
    <main className="form-shell">
      <header className="form-heading">
        <span className="eyebrow">{admin ? "Acesso restrito • Prefeitura" : "Área do cidadão"}</span>
        <h1>{admin ? "ACESSO ADMINISTRATIVO" : "ENTRAR"}</h1>
        {!admin&&<p>Entre para registrar animais e conversar com outros usuários.</p>}
      </header>
      <form className="form-panel" onSubmit={enviar}>
        <div className="form-grid">
          <label className="form-field">E-mail<input type="email" required autoComplete="username" maxLength={254} value={email} onChange={e => setEmail(e.target.value)}/></label>
          <label className="form-field">Senha<input type="password" required autoComplete="current-password" value={senha} onChange={e => setSenha(e.target.value)}/></label>
        </div>
        {!admin&&<>
          <label className="form-field login-persistencia"><input type="checkbox" checked={manterConectado} onChange={e=>setManterConectado(e.target.checked)} /> Manter conectado</label>
        </>}
        {erro && <p role="alert" className="note note-warning" style={{marginTop:18}}>{erro}</p>}
        <div className="action-row action-row-form">
          <CustomButton href="/" variant="gray">Voltar</CustomButton>
          <CustomButton type="submit" disabled={carregando}>{carregando ? "Autenticando..." : "ENTRAR"}</CustomButton>
        </div>
        {!admin && <p style={{marginTop:22}}>Ainda não possui conta? <Link href={"/cadastro?retorno="+encodeURIComponent(retorno)} style={{color:"var(--cor-verde-agua)",fontWeight:700}}>Cadastre-se</Link> · <Link href="/recuperar-senha" style={{color:"var(--cor-verde-agua)",fontWeight:700}}>Esqueci minha senha</Link></p>}
      </form>
    </main>
  );
}
