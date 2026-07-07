import { baseApi } from "../utils/api";
import {
  CATEGORIES_TTL_MS,
  fetchWithCache,
  invalidateCache,
  setCachedData,
} from "../utils/requestCache";
import type { CategoriaHora, DadosCategoriaHora } from "./horasService";

type RespostaListaCategorias = CategoriaHora[] | { data: CategoriaHora[] };
const categoriaPadrao: CategoriaHora = { id: "geral", nome: "Geral" };
interface OpcoesListagem {
  forceRefresh?: boolean;
}

export const CATEGORIAS_HORA_CACHE_KEY = "categorias-hora:list";

const normalizarListaCategorias = (dados: RespostaListaCategorias): CategoriaHora[] => {
  if (Array.isArray(dados)) {
    return dados;
  }
  return dados.data || [];
};

export const listarCategoriasHora = async (
  opcoes: OpcoesListagem = {},
): Promise<CategoriaHora[]> => {
  try {
    return await fetchWithCache(
      CATEGORIAS_HORA_CACHE_KEY,
      async () => {
        const response = await baseApi.get<RespostaListaCategorias>("/categorias-hora");
        const categorias = normalizarListaCategorias(response.data);
        return categorias.length > 0 ? categorias : [categoriaPadrao];
      },
      { ttlMs: CATEGORIES_TTL_MS, forceRefresh: opcoes.forceRefresh },
    );
  } catch {
    return [categoriaPadrao];
  }
};

export const criarCategoriaHora = async (
  dados: DadosCategoriaHora,
): Promise<CategoriaHora> => {
  try {
    const response = await baseApi.post<CategoriaHora>("/categorias-hora", dados);
    invalidateCache(CATEGORIAS_HORA_CACHE_KEY);
    return response.data;
  } catch {
    return { id: dados.nome.trim().toLowerCase().replace(/\s+/g, "-"), nome: dados.nome };
  }
};

export const atualizarCacheCategoriasHora = (categorias: CategoriaHora[]) => {
  setCachedData(CATEGORIAS_HORA_CACHE_KEY, categorias);
};
