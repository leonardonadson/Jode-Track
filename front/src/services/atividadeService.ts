import api from "./api";

export type StatusAtividade = "A_FAZER" | "FAZENDO" | "FEITO";

export interface Atividade {
  id: number;
  usuario_id: number;
  projeto_id?: number | null;
  nome: string;
  descricao: string;
  status: StatusAtividade;
  data_entrega?: string | null;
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
}

export interface DadosFinalizacaoAtividade {
  horas_trabalhadas_minutos?: number | null;
  descricao_horas?: string | null;
}

export const listarAtividades = async (projetoId?: number): Promise<Atividade[]> => {
  const params = projetoId ? { projeto_id: projetoId } : undefined;
  const { data } = await api.get<Atividade[]>("/v1/atividades", { params });
  return data;
};

export const cadastrarAtividade = async (
  dados: DadosCadastroAtividade
): Promise<Atividade> => {
  const { data } = await api.post<Atividade>("/v1/atividades", dados);
  return data;
};

export const atualizarAtividade = async (
  id: number,
  dados: DadosAtualizacaoAtividade
): Promise<Atividade> => {
  const { data } = await api.put<Atividade>(`/v1/atividades/${id}`, dados);
  return data;
};

export const atualizarStatusAtividade = async (
  id: number,
  status: StatusAtividade
): Promise<Atividade> => {
  const { data } = await api.patch<Atividade>(`/v1/atividades/${id}/status`, { status });
  return data;
};

export const finalizarAtividade = async (
  id: number,
  dados: DadosFinalizacaoAtividade
): Promise<Atividade> => {
  const { data } = await api.patch<Atividade>(`/v1/atividades/${id}/finalizar`, dados);
  return data;
};

export const excluirAtividade = async (id: number): Promise<void> => {
  await api.delete(`/v1/atividades/${id}`);
};
