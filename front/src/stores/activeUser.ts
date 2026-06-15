import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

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

export const useActiveUser = create<typeof userInicial & Acoes>()(
  persist(
    (set) => ({
      usuario: userInicial.usuario,
      token: userInicial.token,
      setUsuario: (usuario: UsuarioAtivo) => set({ usuario }),
      setToken: (token: string) => set({ token }),
      reset: () => set(userInicial),
    }),
    {
      name: "jode-track-auth",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        usuario: state.usuario,
        token: state.token,
      }),
    },
  ),
);
