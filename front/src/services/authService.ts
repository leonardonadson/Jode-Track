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
  const response = await baseApi.post("/auth/register", formulario);
  return response.data;
};

export const fazerLogin = async (formulario: DadosLogin) => {
  const params = new URLSearchParams()
  
  params.append("username", formulario.email)
  params.append("password", formulario.senha)

  const response = await baseApi.post(
    "/auth/login",
    params,
    {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
    }
  );
  return response.data;
};

export const obterUsuarioLogado = async (token: string) => {
  const response = await baseApi.get("/auth/me", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};