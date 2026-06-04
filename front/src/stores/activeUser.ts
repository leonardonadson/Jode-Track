import { create } from "zustand";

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

export const useActiveUser = create<typeof userInicial & Acoes>((set) => ({
  usuario: userInicial.usuario,
  setUsuario: (usuario: (typeof userInicial)["usuario"]) => set({ usuario }),
  reset: () => set(userInicial),
}));
