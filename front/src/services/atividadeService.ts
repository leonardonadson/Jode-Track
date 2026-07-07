import { baseApi } from "../utils/api";
import {
  DEFAULT_LIST_TTL_MS,
  fetchWithCache,
  invalidateCache,
  setCachedData,
} from "../utils/requestCache";
import { DASHBOARD_RESUMO_CACHE_PREFIX } from "./dashboardService";

export type StatusAtividade = "A_FAZER" | "FAZENDO" | "FEITO";

export interface Atividade {
  id: number;
  usuario_id: number;
  projeto_id?: number | null;
  nome: string;
  descricao: string;
  status: StatusAtividade;
  data_entrega?: string | null;
  horas_registradas_minutos?: number;
  deletado_em?: string | null;
  criado_em: string;
  atualizado_em: string;
}

export interface DadosCadastroAtividade {
  nome: string;
  descricao: string;
  projeto_id?: number | null;
  data_entrega?: string | null;
  status?: StatusAtividade;
}

export interface DadosAtualizacaoAtividade {
  nome: string;
  descricao: string;
  projeto_id?: number | null;
  data_entrega?: string | null;
  horas_registradas_minutos?: number | null;
}

export interface DadosFinalizacaoAtividade {
  horas_trabalhadas_minutos?: number | null;
  descricao_horas?: string | null;
}

interface OpcoesListagem {
  forceRefresh?: boolean;
}

export const ATIVIDADES_CACHE_PREFIX = "atividades:list:";
export const obterChaveCacheAtividades = (projetoId?: number) =>
  `${ATIVIDADES_CACHE_PREFIX}${projetoId ?? "todos"}`;

export const listarAtividades = async (
  projetoId?: number,
  opcoes: OpcoesListagem = {},
): Promise<Atividade[]> => {
  const params = projetoId ? { projeto_id: projetoId } : undefined;
  return fetchWithCache(
    obterChaveCacheAtividades(projetoId),
    async () => {
      const { data } = await baseApi.get<Atividade[]>("/atividades", { params });
      return data;
    },
    { ttlMs: DEFAULT_LIST_TTL_MS, forceRefresh: opcoes.forceRefresh },
  );
};

export const cadastrarAtividade = async (
  dados: DadosCadastroAtividade
): Promise<Atividade> => {
  const { data } = await baseApi.post<Atividade>("/atividades", dados);
  invalidateCache(ATIVIDADES_CACHE_PREFIX);
  return data;
};

export const atualizarAtividade = async (
  id: number,
  dados: DadosAtualizacaoAtividade
): Promise<Atividade> => {
  const { data } = await baseApi.put<Atividade>(`/atividades/${id}`, dados);
  invalidateCache(ATIVIDADES_CACHE_PREFIX);
  if (dados.horas_registradas_minutos !== undefined) {
    invalidateCache(DASHBOARD_RESUMO_CACHE_PREFIX);
  }
  return data;
};

export const atualizarStatusAtividade = async (
  id: number,
  status: StatusAtividade
): Promise<Atividade> => {
  const { data } = await baseApi.patch<Atividade>(`/atividades/${id}/status`, { status });
  invalidateCache(ATIVIDADES_CACHE_PREFIX);
  return data;
};

export const finalizarAtividade = async (
  id: number,
  dados: DadosFinalizacaoAtividade
): Promise<Atividade> => {
  const { data } = await baseApi.patch<Atividade>(`/atividades/${id}/finalizar`, dados);
  invalidateCache(ATIVIDADES_CACHE_PREFIX);
  if (dados.horas_trabalhadas_minutos !== undefined) {
    invalidateCache(DASHBOARD_RESUMO_CACHE_PREFIX);
  }
  return data;
};

export const excluirAtividade = async (id: number): Promise<void> => {
  await baseApi.delete(`/atividades/${id}`);
  invalidateCache(ATIVIDADES_CACHE_PREFIX);
};

export const atualizarCacheAtividades = (atividades: Atividade[], projetoId?: number) => {
  setCachedData(obterChaveCacheAtividades(projetoId), atividades);
};
