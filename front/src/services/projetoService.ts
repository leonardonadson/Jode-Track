import { baseApi } from "../utils/api";

export type StatusProjeto = "PLANEJADO" | "EM_ANDAMENTO" | "EM_REVISAO" | "FINALIZADO" | "CANCELADO";
export type TipoContrato = "VALOR_FIXO" | "HORA" | "MENSAL";

export interface DadosCadastroProjeto {
  cliente_id: number | string;
  icone?: string;
  nome: string;
  descricao: string;
  repo?: string;
  status: StatusProjeto;
  tipo_contrato: TipoContrato;
  valor: number;
  data_inicio?: string;
  prazo?: string;
  horas_estimadas?: number;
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
  const response = await baseApi.get<RespostaListaProjetos>("/projetos");
  return normalizarListaProjetos(response.data);
};

export const buscarProjeto = async (identificador: IdentificadorProjeto): Promise<Projeto> => {
  const response = await baseApi.get<Projeto>(
    `/projetos/${encodeURIComponent(String(identificador))}`,
  );
  return response.data;
};

export const cadastrarProjeto = async (formulario: DadosCadastroProjeto): Promise<Projeto> => {
  const response = await baseApi.post<Projeto>("/projetos", formulario);
  return response.data;
};

export const atualizarProjeto = async (
  identificador: IdentificadorProjeto,
  formulario: DadosCadastroProjeto,
): Promise<Projeto> => {
  const response = await baseApi.patch<Projeto>(
    `/projetos/${encodeURIComponent(String(identificador))}`,
    formulario,
  );
  return response.data;
};

export const excluirProjeto = async (identificador: IdentificadorProjeto): Promise<void> => {
  await baseApi.delete(`/projetos/${encodeURIComponent(String(identificador))}`);
};
