import { baseApi } from "../utils/api";

interface DadosCadastroUsuario {
  nome: string;
  sobrenome: string;
  email: string;
  senha: string;
}

interface DadosLogin {
  email: string;
  senha: string;
}

export const cadastrarUsuario = async (formulario: DadosCadastroUsuario) => {
  const response = await baseApi.post("/cadastrarusuario", formulario);
  return response.data;
};

export const fazerLogin = async (formulario: DadosLogin) => {
  const response = await baseApi.post("/login", formulario);
  return response.data;
};
