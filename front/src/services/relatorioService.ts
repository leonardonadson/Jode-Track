import { baseApi } from "../utils/api";
import { listarClientes } from "./clienteService";
import { listarProjetos } from "./projetoService";
import {
  type FiltroRelatorio,
  type ResumoProjetoRelatorio,
  type ResultadoRelatorio,
} from "../utils/relatorio";
import type { Projeto } from "./projetoService";
import type { Cliente } from "./clienteService";
import type { RegistroHora } from "./horasService";

export type { ResultadoRelatorio, FiltroRelatorio, ResumoProjetoRelatorio };

// ─── Listagem para preenchimento de filtros ───────────────────────────────────

interface OpcoesListagem {
  forceRefresh?: boolean;
}

export const buscarClientesParaFiltro = async (
  opcoes: OpcoesListagem = {},
): Promise<Cliente[]> => {
  return listarClientes(opcoes);
};

export const buscarProjetosParaFiltro = async (
  opcoes: OpcoesListagem = {},
): Promise<Projeto[]> => {
  return listarProjetos(opcoes);
};

export const buscarProjetosPorCliente = async (
  clienteId: string | number,
  opcoes: OpcoesListagem = {},
): Promise<Projeto[]> => {
  const todos = await listarProjetos(opcoes);
  return todos.filter((p) => String(p.cliente_id) === String(clienteId));
};

// ─── Geração do relatório ─────────────────────────────────────────────────────

interface RelatorioApiRegistro {
  id: number | string;
  inicio: string;
  fim: string;
  duracao_minutos: number;
  descricao: string;
}

interface RelatorioApiProjeto {
  projeto_id: number | string;
  projeto_nome: string;
  cliente_id: number | string;
  cliente_nome: string;
  total_minutos: number;
  valor_estimado: number;
  registros: RelatorioApiRegistro[];
}

interface RelatorioApiResponse {
  data_inicio: string;
  data_fim: string;
  total_geral_minutos: number;
  total_geral_valor_estimado: number;
  total_registros: number;
  total_projetos: number;
  projetos: RelatorioApiProjeto[];
}

const normalizarProjetoRelatorio = (
  item: RelatorioApiProjeto,
): ResumoProjetoRelatorio => {
  const projeto: Projeto = {
    id: item.projeto_id,
    cliente_id: item.cliente_id,
    nome: item.projeto_nome,
    descricao: "",
    status: "EM_ANDAMENTO",
    tipo_contrato: "HORA",
    valor: 0,
  };

  const registros: RegistroHora[] = item.registros.map((registro) => ({
    id: registro.id,
    projeto_id: item.projeto_id,
    descricao: registro.descricao ?? "",
    inicio: registro.inicio,
    fim: registro.fim,
    duracao_minutos: registro.duracao_minutos ?? 0,
    origem: "TIMER",
  }));

  return {
    projeto,
    totalMinutos: item.total_minutos,
    totalValor: item.valor_estimado,
    quantidadeRegistros: item.registros.length,
    registros,
  };
};

const normalizarRelatorio = (dados: RelatorioApiResponse): ResultadoRelatorio => {
  const resumosPorProjeto = dados.projetos.map(normalizarProjetoRelatorio);

  return {
    totalMinutos: dados.total_geral_minutos,
    totalValor: dados.total_geral_valor_estimado,
    quantidadeRegistros: dados.total_registros,
    quantidadeProjetos: dados.total_projetos,
    resumosPorProjeto,
    dataInicio: dados.data_inicio,
    dataFim: dados.data_fim,
  };
};

export const gerarRelatorio = async (
  filtro: FiltroRelatorio,
): Promise<ResultadoRelatorio> => {
  const params: Record<string, string | number> = {
    dataInicio: filtro.dataInicio,
    dataFim: filtro.dataFim,
  };

  if (filtro.tipo === "cliente" && filtro.clienteId !== undefined) {
    params.clienteId = filtro.clienteId;
  }

  if (filtro.tipo === "projeto" && filtro.projetoId !== undefined) {
    params.projetoId = filtro.projetoId;
  }

  const response = await baseApi.get<RelatorioApiResponse>("/relatorio", { params });
  return normalizarRelatorio(response.data);
};
