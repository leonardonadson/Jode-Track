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

export interface UsuarioAutenticado {
  nome: string;
  sobrenome: string;
  email: string;
}

type RespostaLogin =
  | UsuarioAutenticado
  | { data: UsuarioAutenticado }
  | { usuario: UsuarioAutenticado };

export const extrairUsuarioLogin = (resposta: RespostaLogin) => {
  if ("data" in resposta) {
    return resposta.data;
  }

  if ("usuario" in resposta) {
    return resposta.usuario;
  }

  return resposta;
};

export const cadastrarUsuario = async (formulario: DadosCadastroUsuario) => {
  const response = await baseApi.post("/cadastrarusuario", formulario);
  return response.data;
};

export const fazerLogin = async (formulario: DadosLogin) => {
  const response = await baseApi.post<RespostaLogin>("/login", formulario);
  return response.data;
};
