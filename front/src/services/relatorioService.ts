import { listarClientes } from "./clienteService";
import { listarProjetos } from "./projetoService";
import { listarRegistrosPorProjeto } from "./horasService";
import {
  filtrarRegistrosPorPeriodo,
  calcularValorProjeto,
  consolidarResultado,
  type FiltroRelatorio,
  type ResumoProjetoRelatorio,
  type ResultadoRelatorio,
} from "../utils/relatorio";
import type { Projeto } from "./projetoService";
import type { Cliente } from "./clienteService";

export type { ResultadoRelatorio, FiltroRelatorio, ResumoProjetoRelatorio };

// ─── Listagem para preenchimento de filtros ───────────────────────────────────

export const buscarClientesParaFiltro = async (): Promise<Cliente[]> => {
  return listarClientes();
};

export const buscarProjetosParaFiltro = async (): Promise<Projeto[]> => {
  return listarProjetos();
};

export const buscarProjetosPorCliente = async (
  clienteId: string | number,
): Promise<Projeto[]> => {
  const todos = await listarProjetos();
  return todos.filter((p) => String(p.cliente_id) === String(clienteId));
};

// ─── Geração do relatório ─────────────────────────────────────────────────────

const gerarResumoParaProjeto = async (
  projeto: Projeto,
  dataInicio: string,
  dataFim: string,
): Promise<ResumoProjetoRelatorio> => {
  const projetoId = projeto.id;
  if (projetoId === undefined || projetoId === null) {
    return {
      projeto,
      totalMinutos: 0,
      totalValor: 0,
      quantidadeRegistros: 0,
      registros: [],
    };
  }

  const todos = await listarRegistrosPorProjeto(projetoId);
  const filtrados = filtrarRegistrosPorPeriodo(todos, dataInicio, dataFim);
  const totalMinutos = filtrados.reduce((acc, r) => acc + (r.duracao_minutos ?? 0), 0);
  const totalValor = calcularValorProjeto(projeto, totalMinutos);

  return {
    projeto,
    totalMinutos,
    totalValor,
    quantidadeRegistros: filtrados.length,
    registros: filtrados,
  };
};

export const gerarRelatorio = async (
  filtro: FiltroRelatorio,
): Promise<ResultadoRelatorio> => {
  let projetos: Projeto[] = [];

  if (filtro.tipo === "cliente" && filtro.clienteId !== undefined) {
    projetos = await buscarProjetosPorCliente(filtro.clienteId);
  } else if (filtro.tipo === "projeto" && filtro.projetoId !== undefined) {
    const todos = await listarProjetos();
    const encontrado = todos.find((p) => String(p.id) === String(filtro.projetoId));
    if (encontrado) {
      projetos = [encontrado];
    }
  }

  const resumos = await Promise.all(
    projetos.map((p) => gerarResumoParaProjeto(p, filtro.dataInicio, filtro.dataFim)),
  );

  return consolidarResultado(resumos, filtro.dataInicio, filtro.dataFim);
};
