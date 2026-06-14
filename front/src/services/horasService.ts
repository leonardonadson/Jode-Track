import { baseApi } from "../utils/api";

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
  categoria_id: string | number;
  categoria_nome: string;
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
  categoria_id: string | number;
  descricao: string;
  inicio: string;
  fim: string;
}

export interface DadosPararTimer {
  timer_id: string | number;
  descricao: string;
  categoria_id: string | number;
}

type RespostaListaRegistros = RegistroHora[] | { data: RegistroHora[] };
type RespostaTimerAtivo = TimerAtivo | null | { data: TimerAtivo | null };

const normalizarLista = (dados: RespostaListaRegistros): RegistroHora[] => {
  if (Array.isArray(dados)) {
    return dados;
  }
  return dados.data || [];
};

const normalizarTimer = (dados: RespostaTimerAtivo): TimerAtivo | null => {
  if (!dados) {
    return null;
  }
  if ("data" in dados) {
    return dados.data;
  }
  return dados;
};

export const listarRegistrosPorProjeto = async (
  projetoId: string | number,
): Promise<RegistroHora[]> => {
  const response = await baseApi.get<RespostaListaRegistros>(
    `/projetos/${encodeURIComponent(String(projetoId))}/horas`,
  );
  return normalizarLista(response.data);
};

export const criarRegistroManual = async (
  dados: DadosRegistroManualHora,
): Promise<RegistroHora> => {
  const response = await baseApi.post<RegistroHora>("/horas", dados);
  return response.data;
};

export const atualizarRegistroHora = async (
  identificador: string | number,
  dados: DadosRegistroManualHora,
): Promise<RegistroHora> => {
  const response = await baseApi.patch<RegistroHora>(
    `/horas/${encodeURIComponent(String(identificador))}`,
    dados,
  );
  return response.data;
};

export const excluirRegistroHora = async (identificador: string | number): Promise<void> => {
  await baseApi.delete(`/horas/${encodeURIComponent(String(identificador))}`);
};

export const buscarTimerAtivo = async (
  projetoId?: string | number,
): Promise<TimerAtivo | null> => {
  const suffix = projetoId ? `?projeto_id=${encodeURIComponent(String(projetoId))}` : "";
  const response = await baseApi.get<RespostaTimerAtivo>(`/projetos/timer-ativo${suffix}`);
  return normalizarTimer(response.data);
};

export const iniciarTimer = async (projetoId: string | number): Promise<TimerAtivo> => {
  const response = await baseApi.post<TimerAtivo>("/horas/timer/iniciar", {
    projeto_id: projetoId,
  });
  return response.data;
};

export const pararTimer = async (dados: DadosPararTimer): Promise<RegistroHora> => {
  const response = await baseApi.post<RegistroHora>("/horas/timer/parar", dados);
  return response.data;
};
