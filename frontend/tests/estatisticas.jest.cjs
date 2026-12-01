/* eslint-disable @typescript-eslint/no-require-imports -- Jest em CommonJS. */
/* global describe, test, expect */
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const ts = require("typescript");
const fonte = readFileSync(join(__dirname, "../src/lib/estatisticas.ts"), "utf8");
const codigo = ts.transpileModule(fonte, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
const modulo = { exports: {} };
new Function("exports", "require", "module", codigo)(modulo.exports, require, modulo);
const { filtrarEstatisticas, indicadoresEstatisticas, listarRegioes, hojeVotorantim, validarIntervalo } = modulo.exports;
const hoje = "2026-12-01";
const filtros = { periodo: "todos", especie: "todos", tipo: "todos", regiao: "", inicio: "", fim: "" };
const item = (data, tipo = "PERDIDO", status_caso = "ABERTO", especie = "Cachorro", status_aprovacao = "APROVADO", bairro = "Centro") => ({ data, tipo, status_caso, especie, status_aprovacao, bairro });
describe("Estatísticas administrativas", () => {
  test("períodos incluem hoje e exatamente a quantidade de dias indicada", () => {
    const dados = [item(hoje), item("2026-11-25"), item("2026-11-24"), item("2026-11-17"), item("2026-11-16"), item("2026-11-02"), item("2026-11-01"), item("2025-12-02"), item("2025-12-01"), item("2026-12-02")];
    for (const [periodo, quantidade] of [["7dias", 2], ["15dias", 4], ["30dias", 6], ["365dias", 8]]) {
      expect(filtrarEstatisticas(dados, { ...filtros, periodo }, hoje)).toHaveLength(quantidade);
    }
  });
  test("intervalo personalizado é inclusivo e rejeita datas inválidas", () => {
    const dados = [item("2026-11-20"), item("2026-11-21"), item("2026-11-22")];
    const intervalo = { ...filtros, periodo: "personalizado", inicio: "2026-11-20", fim: "2026-11-21" };
    expect(filtrarEstatisticas(dados, intervalo, hoje)).toHaveLength(2);
    for (const fim of ["", "2026-11-19", "2026-12-02", "2026-11-31"]) {
      expect(validarIntervalo({ ...intervalo, fim }, hoje)).not.toBe("");
      expect(filtrarEstatisticas(dados, { ...intervalo, fim }, hoje)).toEqual([]);
    }
  });
  test("filtros combinam espécie, tipo e aprovação; três indicadores permanecem visíveis", () => {
    const dados = [item(hoje), item(hoje, "ENCONTRADO", "ABERTO", "Gato"), item(hoje, "PERDIDO", "RESOLVIDO"), item(hoje, "PERDIDO", "ENCERRADO"), item(hoje, "PERDIDO", "ABERTO", "Gato", "PENDENTE")];
    const todos = filtrarEstatisticas(dados, filtros, hoje);
    expect(indicadoresEstatisticas(todos).map(c => [c.id, c.valor])).toEqual([["perdidos",3],["encontrados",1],["total",4]]);
    const perdidos = filtrarEstatisticas(dados, { ...filtros, tipo: "perdido", especie: "cachorro" }, hoje);
    expect(indicadoresEstatisticas(perdidos).map(c => [c.id, c.valor])).toEqual([["perdidos",3],["encontrados",0],["total",3]]);
    const encontrados = filtrarEstatisticas(dados, { ...filtros, tipo: "encontrado" }, hoje);
    expect(indicadoresEstatisticas(encontrados).map(c => [c.id, c.valor])).toEqual([["perdidos",0],["encontrados",1],["total",1]]);
    expect(indicadoresEstatisticas(filtrarEstatisticas(dados, { ...filtros, tipo: "encontrado", especie: "cachorro" }, hoje)).map(c => [c.id, c.valor])).toEqual([["perdidos",0],["encontrados",0],["total",0]]);
  });
  test("regiões são únicas, ordenadas e combináveis com os demais filtros", () => {
    const dados = [
      item(hoje, "PERDIDO", "ABERTO", "Cachorro", "APROVADO", "Centro"),
      item(hoje, "ENCONTRADO", "ABERTO", "Gato", "APROVADO", "Centro"),
      item(hoje, "PERDIDO", "ABERTO", "Cachorro", "APROVADO", "Jardim Icatu"),
      item(hoje, "PERDIDO", "ABERTO", "Cachorro", "PENDENTE", "Outro bairro"),
      item(hoje, "PERDIDO", "ABERTO", "Cachorro", "APROVADO", " Centro "),
    ];
    expect(listarRegioes(dados)).toEqual(["Centro", "Jardim Icatu"]);
    const centro = filtrarEstatisticas(dados, { ...filtros, regiao: "Centro" }, hoje);
    expect(indicadoresEstatisticas(centro).map(c => c.valor)).toEqual([2,1,3]);
    const gatos = filtrarEstatisticas(dados, { ...filtros, regiao: "Centro", especie: "gato", tipo: "encontrado", periodo: "7dias" }, hoje);
    expect(indicadoresEstatisticas(gatos).map(c => c.valor)).toEqual([0,1,1]);
    expect(indicadoresEstatisticas(filtrarEstatisticas(dados, { ...filtros, regiao: "Jardim Icatu", especie: "gato" }, hoje)).map(c => c.valor)).toEqual([0,0,0]);
  });
  test("data de referência respeita o fuso de Votorantim", () => {
    expect(hojeVotorantim(new Date("2026-12-02T01:00:00Z"))).toBe("2026-12-01");
  });
});
