import { baseApi } from "../utils/api";

export interface DadosCadastroCliente {
  nome: string;
  cnpj: string;
  contato: string;
  link_arquivos: string;
}

export interface Cliente extends DadosCadastroCliente {
  id?: string | number;
  usuario_id?: string | number;
}

type RespostaListaClientes = Cliente[] | { data: Cliente[] };
type IdentificadorCliente = string | number;

const normalizarListaClientes = (dados: RespostaListaClientes) => {
  if (Array.isArray(dados)) {
    return dados;
  }

  return dados.data;
};

export const listarClientes = async () => {
  const response = await baseApi.get<RespostaListaClientes>("/clientes/");
  return normalizarListaClientes(response.data);
};

export const cadastrarCliente = async (formulario: DadosCadastroCliente) => {
  const response = await baseApi.post<Cliente>("/clientes/", formulario);
  return response.data;
};

export const atualizarCliente = async (
  identificador: IdentificadorCliente,
  formulario: DadosCadastroCliente,
) => {
  const response = await baseApi.patch<Cliente>(
    `/clientes/${encodeURIComponent(String(identificador))}`,
    formulario,
  );
  return response.data;
};

export const excluirCliente = async (identificador: IdentificadorCliente) => {
  await baseApi.delete(`/clientes/${encodeURIComponent(String(identificador))}`);
};
