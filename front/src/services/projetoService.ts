import { baseApi } from "../utils/api";

export type StatusProjeto = "PLANEJADO" | "EM_ANDAMENTO" | "FINALIZADO" | "CANCELADO";
export type TipoContrato = "VALOR_FIXO" | "HORA" | "MENSAL";

export interface DadosCadastroProjeto {
  cliente_id: number | string;
  nome: string;
  descricao: string;
  repo?: string;
  status: StatusProjeto;
  tipo_contrato: TipoContrato;
  valor: number;
  usuario_id: number | string;
  cliente_usuario_id: number | string;
}

export interface Projeto extends DadosCadastroProjeto {
  id?: number | string;
  criado_em?: string;
  atualizado_em?: string;
}

type RespostaListaProjetos = Projeto[] | { data: Projeto[] };
type IdentificadorProjeto = string | number;

const normalizarListaProjetos = (dados: RespostaListaProjetos): Projeto[] => {
  if (Array.isArray(dados)) {
    return dados;
  }
  return dados.data || [];
};

export const listarProjetos = async (): Promise<Projeto[]> => {
  // Rota fictícia de projetos no backend
  const response = await baseApi.get<RespostaListaProjetos>("/projetos");
  return normalizarListaProjetos(response.data);
};

export const cadastrarProjeto = async (formulario: DadosCadastroProjeto): Promise<Projeto> => {
  // Rota fictícia de projetos no backend
  const response = await baseApi.post<Projeto>("/projetos", formulario);
  return response.data;
};

export const atualizarProjeto = async (
  identificador: IdentificadorProjeto,
  formulario: DadosCadastroProjeto,
): Promise<Projeto> => {
  // Rota fictícia de projetos no backend
  const response = await baseApi.patch<Projeto>(
    `/projetos/${encodeURIComponent(String(identificador))}`,
    formulario,
  );
  return response.data;
};

export const excluirProjeto = async (identificador: IdentificadorProjeto): Promise<void> => {
  // Rota fictícia de projetos no backend
  await baseApi.delete(`/projetos/${encodeURIComponent(String(identificador))}`);
};
