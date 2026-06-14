import { create } from "zustand";

interface UsuarioAtivo {
  id?: number | string;
  nome: string;
  sobrenome: string;
  email: string;
}

const userInicial = {
  usuario: {
    nome: "",
    sobrenome: "",
    email: "",
  } as UsuarioAtivo,
  token: "",
};

type Acoes = {
  setUsuario: (usuario: UsuarioAtivo) => void;
  setToken: (token: string) => void;
  reset: () => void;
};

export const useActiveUser = create<typeof userInicial & Acoes>()((set) => ({
  usuario: userInicial.usuario,
  token: userInicial.token,
  setUsuario: (usuario: UsuarioAtivo) => set({ usuario }),
  setToken: (token: string) => set({ token }),
  reset: () => set(userInicial),
}));
