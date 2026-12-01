import type { Ocorrencia } from "./tipos";

export const PERIODOS = [
  ["todos", "Todos os registros"],
  ["7dias", "Últimos 7 dias"],
  ["15dias", "Últimos 15 dias"],
  ["30dias", "Últimos 30 dias"],
  ["365dias", "Último ano (365 dias)"],
  ["personalizado", "Selecionar intervalo de datas"],
] as const;

export type Periodo = typeof PERIODOS[number][0];
export type Especie = "todos" | "cachorro" | "gato";
export type Tipo = "todos" | "perdido" | "encontrado";
export type FiltrosEstatisticas = { periodo: Periodo; especie: Especie; tipo: Tipo; regiao: string; inicio: string; fim: string };
type Registro = Pick<Ocorrencia, "data" | "especie" | "tipo" | "status_aprovacao" | "status_caso" | "bairro">;
const DIA = 86_400_000;

export function hojeVotorantim(agora = new Date()): string {
  const partes = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(agora);
  const parte = (tipo: string) => partes.find(p => p.type === tipo)?.value ?? "";
  return [parte("year"), parte("month"), parte("day")].join("-");
}

function dataUtc(valor: string): number | null {
  const data = String(valor).slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return null;
  const [ano, mes, dia] = data.split("-").map(Number);
  const instante = new Date(Date.UTC(ano, mes - 1, dia));
  if (instante.getUTCFullYear() !== ano || instante.getUTCMonth() !== mes - 1 || instante.getUTCDate() !== dia) return null;
  return instante.getTime();
}

export function validarIntervalo(filtros: FiltrosEstatisticas, hoje: string): string {
  if (filtros.periodo !== "personalizado") return "";
  const inicio = dataUtc(filtros.inicio), fim = dataUtc(filtros.fim), limite = dataUtc(hoje);
  if (inicio === null || fim === null) return "Informe as datas inicial e final.";
  if (inicio > fim) return "A data inicial deve ser anterior ou igual à data final.";
  if (limite === null || fim > limite) return "A data final não pode estar no futuro.";
  return "";
}

export function listarRegioes(registros: readonly Registro[]): string[] {
  return [...new Set(registros
    .filter(item => item.status_aprovacao === "APROVADO")
    .map(item => item.bairro?.trim())
    .filter((bairro): bairro is string => Boolean(bairro)))]
    .sort((a, b) => a.localeCompare(b, "pt-BR"));
}

export function filtrarEstatisticas<T extends Registro>(registros: readonly T[], filtros: FiltrosEstatisticas, hoje: string): T[] {
  if (validarIntervalo(filtros, hoje)) return [];
  const fimHoje = dataUtc(hoje);
  const dias = { "7dias": 7, "15dias": 15, "30dias": 30, "365dias": 365 } as const;
  return registros.filter(item => {
    if (item.status_aprovacao !== "APROVADO") return false;
    if (filtros.especie !== "todos" && item.especie.toLocaleLowerCase("pt-BR") !== filtros.especie) return false;
    if (filtros.tipo !== "todos" && item.tipo !== (filtros.tipo === "perdido" ? "PERDIDO" : "ENCONTRADO")) return false;
    if (filtros.regiao && item.bairro?.trim() !== filtros.regiao) return false;
    if (filtros.periodo === "todos") return true;
    const data = dataUtc(item.data);
    if (data === null) return false;
    if (filtros.periodo === "personalizado") {
      const inicio = dataUtc(filtros.inicio), fim = dataUtc(filtros.fim);
      return inicio !== null && fim !== null && data >= inicio && data <= fim;
    }
    return fimHoje !== null && data <= fimHoje && data >= fimHoje - (dias[filtros.periodo] - 1) * DIA;
  });
}

export function indicadoresEstatisticas(registros: readonly Registro[]) {
  const aprovadas = registros.filter(item => item.status_aprovacao === "APROVADO");
  const perdidos = aprovadas.filter(item => item.tipo === "PERDIDO").length;
  const encontrados = aprovadas.filter(item => item.tipo === "ENCONTRADO").length;
  return [
    { id: "perdidos", titulo: "Animais perdidos", valor: perdidos },
    { id: "encontrados", titulo: "Animais encontrados", valor: encontrados },
    { id: "total", titulo: "Total de animais", valor: perdidos + encontrados },
  ];
}
