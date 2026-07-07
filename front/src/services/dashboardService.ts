import { baseApi } from "../utils/api";
import { DEFAULT_LIST_TTL_MS, fetchWithCache } from "../utils/requestCache";

export interface ProjetoResumo {
  nome: string;
  minutos: number;
}

export interface RegistroRecente {
  id: string | number;
  descricao: string;
  minutos: number;
  projeto: string;
  data: string;
}

export interface ResumoDashboard {
  total_minutos: number;
  total_valor_estimado: number;
  projetos_ativos: number;
  clientes_atendidos: number;
  top_projetos: ProjetoResumo[];
  ultimos_registros: RegistroRecente[];
}

export const DASHBOARD_RESUMO_CACHE_PREFIX = "dashboard:resumo:";

export const obterChaveCacheResumoDashboard = (dataInicio: string, dataFim: string) =>
  `${DASHBOARD_RESUMO_CACHE_PREFIX}${dataInicio}:${dataFim}`;

export const obterResumoDashboard = async (
  dataInicio: string,
  dataFim: string,
  opcoes: { forceRefresh?: boolean } = {},
): Promise<ResumoDashboard> => {
  return fetchWithCache(
    obterChaveCacheResumoDashboard(dataInicio, dataFim),
    async () => {
      const response = await baseApi.get<ResumoDashboard>("/dashboard/resumo", {
        params: { dataInicio, dataFim },
      });
      return response.data;
    },
    { ttlMs: DEFAULT_LIST_TTL_MS, forceRefresh: opcoes.forceRefresh },
  );
};
