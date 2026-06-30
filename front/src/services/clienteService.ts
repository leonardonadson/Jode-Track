import { baseApi } from "../utils/api";
import {
  DEFAULT_LIST_TTL_MS,
  fetchWithCache,
  invalidateCache,
  setCachedData,
} from "../utils/requestCache";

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
interface OpcoesListagem {
  forceRefresh?: boolean;
}

export const CLIENTES_CACHE_KEY = "clientes:list";

const normalizarListaClientes = (dados: RespostaListaClientes) => {
  if (Array.isArray(dados)) {
    return dados;
  }

  return dados.data;
};

export const listarClientes = async (opcoes: OpcoesListagem = {}) => {
  return fetchWithCache(
    CLIENTES_CACHE_KEY,
    async () => {
      const response = await baseApi.get<RespostaListaClientes>("/clientes/");
      return normalizarListaClientes(response.data);
    },
    { ttlMs: DEFAULT_LIST_TTL_MS, forceRefresh: opcoes.forceRefresh },
  );
};

export const cadastrarCliente = async (formulario: DadosCadastroCliente) => {
  const response = await baseApi.post<Cliente>("/clientes/", formulario);
  invalidateCache(CLIENTES_CACHE_KEY);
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
  invalidateCache(CLIENTES_CACHE_KEY);
  return response.data;
};

export const excluirCliente = async (identificador: IdentificadorCliente) => {
  await baseApi.delete(`/clientes/${encodeURIComponent(String(identificador))}`);
  invalidateCache(CLIENTES_CACHE_KEY);
};

export const atualizarCacheClientes = (clientes: Cliente[]) => {
  setCachedData(CLIENTES_CACHE_KEY, clientes);
};
