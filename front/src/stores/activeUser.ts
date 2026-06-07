import { create } from "zustand";
import { persist } from "zustand/middleware";

const userInicial = {
  usuario: {
    nome: "",
    sobrenome: "",
    email: "",
  },
};

type Acoes = {
  setUsuario: (usuario: (typeof userInicial)["usuario"]) => void;
  reset: () => void;
};

export const useActiveUser = create<typeof userInicial & Acoes>()(
  persist(
    (set) => ({
      usuario: userInicial.usuario,
      setUsuario: (usuario: (typeof userInicial)["usuario"]) => set({ usuario }),
      reset: () => set(userInicial),
    }),
    {
      name: "jode-active-user",
      partialize: (state) => ({ usuario: state.usuario }),
    },
  ),
);
