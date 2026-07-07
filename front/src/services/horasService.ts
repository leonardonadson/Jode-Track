import { baseApi } from "../utils/api";
import { invalidateCache } from "../utils/requestCache";
import { DASHBOARD_RESUMO_CACHE_PREFIX } from "./dashboardService";

export interface CategoriaHora {
  id: string | number;
  nome: string;
  cor?: string;
}

export interface DadosCategoriaHora {
  nome: string;
  cor?: string;
}

export type OrigemRegistroHora = "TIMER" | "MANUAL";

export interface RegistroHora {
  id?: string | number;
  projeto_id: string | number;
  categoria_id?: string | number;
  categoria_nome?: string;
  descricao: string;
  inicio: string;
  fim: string;
  duracao_minutos: number;
  origem: OrigemRegistroHora;
  criado_em?: string;
  atualizado_em?: string;
}

export interface TimerAtivo {
  id: string | number;
  projeto_id: string | number;
  inicio: string;
}

export interface DadosRegistroManualHora {
  projeto_id: string | number;
  categoria_id?: string | number;
  descricao: string;
  inicio: string;
  fim: string;
}

export interface DadosPararTimer {
  timer_id: string | number;
  descricao: string;
  categoria_id?: string | number;
}

interface ApiRegistroHora {
  id?: string | number;
  usuario_id?: string | number;
  projeto_id: string | number;
  descricao?: string | null;
  inicio: string;
  fim?: string | null;
  duracao_minutos?: number | null;
  deletado_em?: string | null;
  criado_em?: string;
  atualizado_em?: string;
}

type RespostaListaRegistros = ApiRegistroHora[] | { data: ApiRegistroHora[] };
type RespostaTimerAtivo = ApiRegistroHora | null | { data: ApiRegistroHora | null };

const normalizarDataApi = (valor?: string | null) => {
  if (!valor) {
    return "";
  }

  const data = valor.replace(" ", "T");
  const possuiTimezone = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(data);
  return possuiTimezone ? data : `${data}Z`;
};

const normalizarRegistro = (registro: ApiRegistroHora): RegistroHora => ({
  id: registro.id,
  projeto_id: registro.projeto_id,
  categoria_id: "geral",
  categoria_nome: "Geral",
  descricao: registro.descricao ?? "",
  inicio: normalizarDataApi(registro.inicio),
  fim: normalizarDataApi(registro.fim),
  duracao_minutos: registro.duracao_minutos ?? 0,
  origem: "TIMER",
  criado_em: normalizarDataApi(registro.criado_em),
  atualizado_em: normalizarDataApi(registro.atualizado_em),
});

const normalizarPayloadRegistro = (dados: DadosRegistroManualHora) => ({
  projeto_id: dados.projeto_id,
  descricao: dados.descricao,
  inicio: dados.inicio,
  fim: dados.fim,
});

const normalizarLista = (dados: RespostaListaRegistros): RegistroHora[] => {
  const lista = Array.isArray(dados) ? dados : dados.data || [];
  return lista.map(normalizarRegistro);
};

const invalidarCachesRelacionadosAHoras = () => {
  invalidateCache(DASHBOARD_RESUMO_CACHE_PREFIX);
};

const normalizarTimer = (dados: RespostaTimerAtivo): TimerAtivo | null => {
  if (!dados) {
    return null;
  }
  if ("data" in dados) {
    return dados.data ? normalizarTimer(dados.data) : null;
  }
  return {
    id: dados.id ?? "",
    projeto_id: dados.projeto_id,
    inicio: normalizarDataApi(dados.inicio),
  };
};

export const listarRegistrosPorProjeto = async (
  projetoId: string | number,
): Promise<RegistroHora[]> => {
  const response = await baseApi.get<RespostaListaRegistros>(
    `/horas/projeto/${encodeURIComponent(String(projetoId))}`,
  );
  return normalizarLista(response.data);
};

export const criarRegistroManual = async (
  dados: DadosRegistroManualHora,
): Promise<RegistroHora> => {
  const response = await baseApi.post<ApiRegistroHora>(
    "/horas/manual",
    normalizarPayloadRegistro(dados),
  );
  invalidarCachesRelacionadosAHoras();
  return normalizarRegistro(response.data);
};

export const atualizarRegistroHora = async (
  identificador: string | number,
  dados: DadosRegistroManualHora,
): Promise<RegistroHora> => {
  const response = await baseApi.patch<ApiRegistroHora>(
    `/horas/${encodeURIComponent(String(identificador))}`,
    normalizarPayloadRegistro(dados),
  );
  invalidarCachesRelacionadosAHoras();
  return normalizarRegistro(response.data);
};

export const excluirRegistroHora = async (identificador: string | number): Promise<void> => {
  await baseApi.delete(`/horas/${encodeURIComponent(String(identificador))}`);
  invalidarCachesRelacionadosAHoras();
};

export const buscarTimerAtivo = async (
  projetoId?: string | number,
): Promise<TimerAtivo | null> => {
  const suffix = projetoId ? `?projeto_id=${encodeURIComponent(String(projetoId))}` : "";
  const response = await baseApi.get<RespostaTimerAtivo>(`/horas/timer/ativo${suffix}`);
  return normalizarTimer(response.data);
};

export const iniciarTimer = async (projetoId: string | number): Promise<TimerAtivo> => {
  const response = await baseApi.post<ApiRegistroHora>("/horas/timer/iniciar", {
    projeto_id: projetoId,
  });
  const timer = normalizarTimer(response.data);
  if (!timer) {
    throw new Error("Timer não retornado pela API.");
  }
  return timer;
};

export const pararTimer = async (dados: DadosPararTimer): Promise<RegistroHora> => {
  const response = await baseApi.post<ApiRegistroHora>(
    `/horas/timer/${encodeURIComponent(String(dados.timer_id))}/parar`,
    { descricao: dados.descricao },
  );
  invalidarCachesRelacionadosAHoras();
  return normalizarRegistro(response.data);
};
