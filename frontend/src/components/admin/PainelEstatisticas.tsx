"use client";

import { useEffect, useMemo, useState } from "react";
import { listarOcorrenciasAdministrativas } from "../../lib/frontend-api";
import type { Ocorrencia } from "../../lib/tipos";
import styles from "./PainelEstatisticas.module.css";

import { PERIODOS, hojeVotorantim, filtrarEstatisticas, indicadoresEstatisticas, listarRegioes, validarIntervalo, type Periodo, type Especie, type Tipo } from "../../lib/estatisticas";

export default function PainelEstatisticas() {
  const [periodoFiltro, setPeriodoFiltro] = useState<Periodo>("todos");
  const [especieFiltro, setEspecieFiltro] = useState<Especie>("todos");
  const [tipoFiltro, setTipoFiltro] = useState<Tipo>("todos");
  const [regiaoFiltro, setRegiaoFiltro] = useState("");
  const [inicio, setInicio] = useState("");
  const [fim, setFim] = useState("");
  const [ocorrencias, setOcorrencias] = useState<Ocorrencia[]>([]);
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    let ativo = true;
    listarOcorrenciasAdministrativas("APROVADO")
      .then(({ ocorrencias: registros }) => {
        if (ativo) setOcorrencias(registros.filter((registro) =>
          registro.status_aprovacao === "APROVADO"
        ));
      })
      .catch((error: unknown) => {
        if (ativo) setErro(error instanceof Error ? error.message : "Não foi possível carregar as estatísticas.");
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });
    return () => {
      ativo = false;
    };
  }, []);

  const hoje = hojeVotorantim();
  const filtros = useMemo(() => ({ periodo: periodoFiltro, especie: especieFiltro, tipo: tipoFiltro, regiao: regiaoFiltro, inicio, fim }), [periodoFiltro, especieFiltro, tipoFiltro, regiaoFiltro, inicio, fim]);
  const regioes = useMemo(() => listarRegioes(ocorrencias), [ocorrencias]);
  const erroIntervalo = validarIntervalo(filtros, hoje);
  const dadosFiltrados = useMemo(() => filtrarEstatisticas(ocorrencias, filtros, hoje), [ocorrencias, filtros, hoje]);
  const indicadores = indicadoresEstatisticas(dadosFiltrados);

  const total = dadosFiltrados.length;
  const totalCachorros = dadosFiltrados.filter((item) => item.especie.toLocaleLowerCase("pt-BR") === "cachorro").length;
  const totalGatos = dadosFiltrados.filter((item) => item.especie.toLocaleLowerCase("pt-BR") === "gato").length;
  const porcentagem = (valor: number) => total ? Math.round(valor / total * 100) : 0;
  const contagemBairros = dadosFiltrados.reduce<Record<string, number>>((acumulado, item) => {
    const bairro = item.bairro?.trim() || "Bairro não informado";
    acumulado[bairro] = (acumulado[bairro] || 0) + 1;
    return acumulado;
  }, {});
  const rankingBairros = Object.entries(contagemBairros).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "pt-BR"));
  const maiorBairro = Math.max(1, ...rankingBairros.map(([, quantidade]) => quantidade));

  return (
    <div className={styles.main}>
      <div className={styles.containerFiltros}>
        <label className={styles.grupoFiltro}>
          <span>Período</span>
          <select value={periodoFiltro} onChange={(evento) => {
            const valor = evento.target.value;
            const periodo = PERIODOS.find(([chave]) => chave === valor);
            if (periodo) setPeriodoFiltro(periodo[0]);
          }}>
            {PERIODOS.map(([chave, rotulo]) => <option key={chave} value={chave}>{rotulo}</option>)}
          </select>
        </label>
        <label className={styles.grupoFiltro}>
          <span>Espécie</span>
          <select value={especieFiltro} onChange={(evento) => {
            const valor = evento.target.value;
            if (valor === "todos" || valor === "cachorro" || valor === "gato") setEspecieFiltro(valor);
          }}>
            <option value="todos">Todas as espécies</option>
            <option value="cachorro">Cachorros</option>
            <option value="gato">Gatos</option>
          </select>
        </label>
        <label className={styles.grupoFiltro}>
          <span>Tipo de ocorrência</span>
          <select value={tipoFiltro} onChange={(evento) => {
            const valor = evento.target.value;
            if (valor === "todos" || valor === "perdido" || valor === "encontrado") setTipoFiltro(valor);
          }}>
            <option value="todos">Todos os animais</option>
            <option value="perdido">Animais perdidos</option>
            <option value="encontrado">Animais encontrados</option>
          </select>
        </label>
        <label className={styles.grupoFiltro}>
          <span>Região</span>
          <select value={regiaoFiltro} onChange={evento => setRegiaoFiltro(evento.target.value)}>
            <option value="">Todas as regiões</option>
            {regioes.map(bairro => <option key={bairro} value={bairro}>{bairro}</option>)}
          </select>
        </label>
        {periodoFiltro === "personalizado" && <>
          <label className={styles.grupoFiltro}>
            <span>Data inicial da ocorrência</span>
            <input type="date" value={inicio} max={fim || hoje} onChange={evento => setInicio(evento.target.value)} />
          </label>
          <label className={styles.grupoFiltro}>
            <span>Data final da ocorrência</span>
            <input type="date" value={fim} min={inicio || undefined} max={hoje} onChange={evento => setFim(evento.target.value)} />
          </label>
        </>}
      </div>

      {erro && <p className="note note-warning" role="alert">{erro}</p>}
      {carregando && <p role="status">Carregando estatísticas...</p>}
      {!carregando && !erro && (erroIntervalo ? (
        <p role="status" className={styles.semResultados}>{erroIntervalo}</p>
      ) : (
        <div className={styles.gridKpis} aria-label="Indicadores das ocorrências filtradas">
          {indicadores.map(card => <article key={card.id} className={styles.cardKpi}>
            <p className={styles.valorKpi}>{card.valor}</p>
            <h2 className={styles.tituloKpi}>{card.titulo}</h2>
          </article>)}
        </div>
      ))}

      {!carregando && !erro && !erroIntervalo &&
      <div className={styles.containerGraficos}>
        <section className={styles.cardGrafico}>
          <h2 className={styles.tituloGrafico}>Distribuição por espécie</h2>
          <div className={styles.linhaGrafico}>
            <div className={styles.infoLinha}><span>Cachorros</span><span>{porcentagem(totalCachorros)}% ({totalCachorros})</span></div>
            <div className={styles.barraCompleta} role="progressbar" aria-label="Percentual de cachorros" aria-valuemin={0} aria-valuemax={100} aria-valuenow={porcentagem(totalCachorros)}>
              <div className={`${styles.barraProgresso} ${styles.corLaranja}`} style={{ width: `${porcentagem(totalCachorros)}%` }} />
            </div>
          </div>
          <div className={styles.linhaGrafico}>
            <div className={styles.infoLinha}><span>Gatos</span><span>{porcentagem(totalGatos)}% ({totalGatos})</span></div>
            <div className={styles.barraCompleta} role="progressbar" aria-label="Percentual de gatos" aria-valuemin={0} aria-valuemax={100} aria-valuenow={porcentagem(totalGatos)}>
              <div className={`${styles.barraProgresso} ${styles.corVerdeAgua}`} style={{ width: `${porcentagem(totalGatos)}%` }} />
            </div>
          </div>
        </section>
        <section className={styles.cardGrafico}>
          <h2 className={styles.tituloGrafico}>Ocorrências por bairro (Votorantim)</h2>
          <div className={styles.listaBairros}>
            {rankingBairros.length
              ? rankingBairros.map(([bairro, quantidade]) => (
                <div key={bairro} className={styles.itemBairro}>
                  <span className={styles.nomeBairro} title={bairro}>{bairro}</span>
                  <div className={styles.barraCompleta} role="progressbar" aria-label={`Ocorrências em ${bairro}`} aria-valuemin={0} aria-valuemax={maiorBairro} aria-valuenow={quantidade}>
                    <div className={`${styles.barraProgresso} ${styles.corVermelho}`} style={{ width: `${Math.round(quantidade / maiorBairro * 100)}%` }} />
                  </div>
                  <span className={styles.quantidadeBairro}>{quantidade}</span>
                </div>
              ))
              : <p className={styles.semResultados}>Nenhum caso nos filtros selecionados.</p>}
          </div>
        </section>
      </div>}
    </div>
  );
}
