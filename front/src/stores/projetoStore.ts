import { create } from "zustand";
import {
  listarProjetos,
  buscarProjeto,
  cadastrarProjeto,
  atualizarProjeto,
  excluirProjeto,
  type Projeto,
  type DadosCadastroProjeto,
} from "../services/projetoService";

interface EstadoProjeto {
  projetos: Projeto[];
  carregando: boolean;
  erro: string | null;
  carregarProjetos: () => Promise<void>;
  obterProjeto: (id: string | number) => Promise<Projeto>;
  adicionarProjeto: (projeto: DadosCadastroProjeto) => Promise<Projeto>;
  editarProjeto: (id: string | number, projeto: DadosCadastroProjeto) => Promise<Projeto>;
  deletarProjeto: (id: string | number) => Promise<void>;
}

export const useProjetoStore = create<EstadoProjeto>((set) => ({
  projetos: [],
  carregando: false,
  erro: null,

  carregarProjetos: async () => {
    set({ carregando: true, erro: null });
    try {
      const lista = await listarProjetos();
      set({ projetos: lista, carregando: false });
    } catch (err) {
      set({ erro: "Não foi possível carregar os projetos.", carregando: false });
      throw err;
    }
  },

  obterProjeto: async (id) => {
    const projeto = await buscarProjeto(id);
    set((state) => {
      const existe = state.projetos.some((item) => String(item.id) === String(id));
      return {
        projetos: existe
          ? state.projetos.map((item) => (String(item.id) === String(id) ? projeto : item))
          : [...state.projetos, projeto],
      };
    });
    return projeto;
  },

  adicionarProjeto: async (dados) => {
    const novo = await cadastrarProjeto(dados);
    set((state) => ({ projetos: [...state.projetos, novo] }));
    return novo;
  },

  editarProjeto: async (id, dados) => {
    const atualizado = await atualizarProjeto(id, dados);
    set((state) => ({
      projetos: state.projetos.map((p) =>
        String(p.id) === String(id) ? { ...p, ...atualizado } : p
      ),
    }));
    return atualizado;
  },

  deletarProjeto: async (id) => {
    await excluirProjeto(id);
    set((state) => ({
      projetos: state.projetos.filter((p) => String(p.id) !== String(id)),
    }));
  },
}));
