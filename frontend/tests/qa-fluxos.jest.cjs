/* eslint-disable @typescript-eslint/no-require-imports -- Testes Jest em CommonJS. */
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const fonte = p => readFileSync(join(__dirname, "..", p), "utf8");
describe("Regressões de fluxo do PI", () => {
  test("cadastro finalizado limpa campos e fotos e retorna à listagem", () => {
    const c = fonte("src/components/RegistroPetFinal.tsx");
    expect(c).toContain("bloqueioEnvio.current = true");
    expect(c).toContain("formik.resetForm()");
    expect(c).toContain("key={versaoFotos}");
    expect(c).toContain("aoFechar={concluirCadastro}");
    expect(c).toContain('router.replace(administrativo ? "/admin/ocorrencias" : "/minhas-ocorrencias")');
    expect(c.indexOf(">CANCELAR</CustomButton>")).toBeLessThan(c.indexOf(">VOLTAR</CustomButton>"));
    expect(c.indexOf(">VOLTAR</CustomButton>")).toBeLessThan(c.indexOf(">PRÓXIMO</CustomButton>"));
  });
  test("login e logout preservam a sessão do outro perfil", () => {
    const auth = fonte("src/lib/auth.ts");
    expect(auth).not.toContain('await encerrarSessao(perfil===');
    expect(auth).not.toContain("cidadao.id!==administrador.id");
    expect(fonte("src/app/api/auth/logout/route.ts")).not.toContain('encerrarSessao("administrador")');
    expect(fonte("src/app/api/auth/admin/logout/route.ts")).not.toContain('encerrarSessao("cidadao")');
    expect(auth).toContain('request.headers.get("X-Resgate-Perfil")');
    expect(fonte("src/app/admin/cadastro-animal/page.tsx")).toContain("administrativo />");
  });
  test("dashboard atualiza após retomada de foco", () => {
    expect(fonte("src/app/admin/page.tsx")).toContain("<AtualizarPainelAdmin />");
    const c = fonte("src/components/admin/AtualizarPainelAdmin.tsx");
    expect(c).toContain("router.refresh()");
    expect(c).toContain('document.visibilityState === "visible"');
    expect(c).toContain("clearInterval");
  });
});
