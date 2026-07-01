import { baseApi } from "../utils/api";
import type { UsuarioAutenticado } from "./authService";

export interface UsuarioUpdate {
  nome?: string;
  sobrenome?: string;
  email?: string;
}

export const atualizarUsuarioLogado = async (
  token: string,
  dados: UsuarioUpdate,
) => {
  const response = await baseApi.patch<UsuarioAutenticado>(
    "/usuarios/me",
    dados,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return response.data;
};

export const deletarUsuarioLogado = async (token: string) => {
  const response = await baseApi.delete("/usuarios/me", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};
