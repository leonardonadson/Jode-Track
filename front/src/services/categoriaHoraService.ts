import { baseApi } from "../utils/api";
import type { CategoriaHora, DadosCategoriaHora } from "./horasService";

type RespostaListaCategorias = CategoriaHora[] | { data: CategoriaHora[] };

const normalizarListaCategorias = (dados: RespostaListaCategorias): CategoriaHora[] => {
  if (Array.isArray(dados)) {
    return dados;
  }
  return dados.data || [];
};

export const listarCategoriasHora = async (): Promise<CategoriaHora[]> => {
  const response = await baseApi.get<RespostaListaCategorias>("/categorias-hora");
  return normalizarListaCategorias(response.data);
};

export const criarCategoriaHora = async (
  dados: DadosCategoriaHora,
): Promise<CategoriaHora> => {
  const response = await baseApi.post<CategoriaHora>("/categorias-hora", dados);
  return response.data;
};
