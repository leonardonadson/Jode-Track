import { baseApi } from "../utils/api";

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

export const listarAtividades = async (projetoId?: number): Promise<Atividade[]> => {
  const params = projetoId ? { projeto_id: projetoId } : undefined;
  const { data } = await baseApi.get<Atividade[]>("/atividades", { params });
  return data;
};

export const cadastrarAtividade = async (
  dados: DadosCadastroAtividade
): Promise<Atividade> => {
  const { data } = await baseApi.post<Atividade>("/atividades", dados);
  return data;
};

export const atualizarAtividade = async (
  id: number,
  dados: DadosAtualizacaoAtividade
): Promise<Atividade> => {
  const { data } = await baseApi.put<Atividade>(`/atividades/${id}`, dados);
  return data;
};

export const atualizarStatusAtividade = async (
  id: number,
  status: StatusAtividade
): Promise<Atividade> => {
  const { data } = await baseApi.patch<Atividade>(`/atividades/${id}/status`, { status });
  return data;
};

export const finalizarAtividade = async (
  id: number,
  dados: DadosFinalizacaoAtividade
): Promise<Atividade> => {
  const { data } = await baseApi.patch<Atividade>(`/atividades/${id}/finalizar`, dados);
  return data;
};

export const excluirAtividade = async (id: number): Promise<void> => {
  await baseApi.delete(`/atividades/${id}`);
};
