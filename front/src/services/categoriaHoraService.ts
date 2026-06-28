import { baseApi } from "../utils/api";
import type { CategoriaHora, DadosCategoriaHora } from "./horasService";

type RespostaListaCategorias = CategoriaHora[] | { data: CategoriaHora[] };
const categoriaPadrao: CategoriaHora = { id: "geral", nome: "Geral" };

const normalizarListaCategorias = (dados: RespostaListaCategorias): CategoriaHora[] => {
  if (Array.isArray(dados)) {
    return dados;
  }
  return dados.data || [];
};

export const listarCategoriasHora = async (): Promise<CategoriaHora[]> => {
  try {
    const response = await baseApi.get<RespostaListaCategorias>("/categorias-hora");
    const categorias = normalizarListaCategorias(response.data);
    return categorias.length > 0 ? categorias : [categoriaPadrao];
  } catch {
    return [categoriaPadrao];
  }
};

export const criarCategoriaHora = async (
  dados: DadosCategoriaHora,
): Promise<CategoriaHora> => {
  try {
    const response = await baseApi.post<CategoriaHora>("/categorias-hora", dados);
    return response.data;
  } catch {
    return { id: dados.nome.trim().toLowerCase().replace(/\s+/g, "-"), nome: dados.nome };
  }
};
