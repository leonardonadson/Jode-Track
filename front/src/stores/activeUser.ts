import { create } from "zustand";
import { persist } from "zustand/middleware";

const userInicial = {
  usuario: {
    id: undefined as number | string | undefined,
    nome: "",
    sobrenome: "",
    email: "",
  },
  token: "",
};

type Acoes = {
  setUsuario: (usuario: (typeof userInicial)["usuario"]) => void;
  setToken: (token: string) => void;
  reset: () => void;
};

export const useActiveUser = create<typeof userInicial & Acoes>()(
  persist(
    (set) => ({
      usuario: userInicial.usuario,
      token: userInicial.token,
      setUsuario: (usuario: (typeof userInicial)["usuario"]) => set({ usuario }),
      setToken: (token: string) => set({ token }),
      reset: () => set(userInicial),
    }),
    {
      name: "jode-active-user",
      partialize: (state) => ({ usuario: state.usuario, token: state.token }),
    },
  ),
);
