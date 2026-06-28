import { baseApi } from "../utils/api";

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

export const obterResumoDashboard = async (
  dataInicio: string,
  dataFim: string,
): Promise<ResumoDashboard> => {
  const response = await baseApi.get<ResumoDashboard>("/dashboard/resumo", {
    params: { dataInicio, dataFim },
  });
  return response.data;
};
