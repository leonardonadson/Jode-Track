import { create } from "zustand";
import {
  atualizarCacheProjeto,
  atualizarCacheProjetos,
  listarProjetos,
  buscarProjeto,
  cadastrarProjeto,
  atualizarProjeto,
  excluirProjeto,
  obterChaveCacheProjetos,
  type Projeto,
  type DadosCadastroProjeto,
} from "../services/projetoService";
import { getCachedData } from "../utils/requestCache";

interface EstadoProjeto {
  projetos: Projeto[];
  carregando: boolean;
  atualizando: boolean;
  erro: string | null;
  carregarProjetos: (opcoes?: { forceRefresh?: boolean; dataInicio?: string; dataFim?: string }) => Promise<void>;
  obterProjeto: (id: string | number) => Promise<Projeto>;
  adicionarProjeto: (projeto: DadosCadastroProjeto) => Promise<Projeto>;
  editarProjeto: (id: string | number, projeto: DadosCadastroProjeto) => Promise<Projeto>;
  deletarProjeto: (id: string | number) => Promise<void>;
}

export const useProjetoStore = create<EstadoProjeto>((set, get) => ({
  projetos: [],
  carregando: false,
  atualizando: false,
  erro: null,

  carregarProjetos: async (opcoes = {}) => {
    const cacheKey = obterChaveCacheProjetos(opcoes);
    const cached = getCachedData<Projeto[]>(cacheKey);
    const projetosAtuais = get().projetos;
    const dadosVisiveis = cached ?? (projetosAtuais.length > 0 ? projetosAtuais : null);
    const podeMostrarDadosEnquantoAtualiza = dadosVisiveis !== null;

    if (podeMostrarDadosEnquantoAtualiza && dadosVisiveis) {
      set({
        projetos: dadosVisiveis,
        carregando: false,
        atualizando: true,
        erro: null,
      });
    } else {
      set({ carregando: true, atualizando: false, erro: null });
    }

    try {
      const lista = await listarProjetos({
        forceRefresh: opcoes.forceRefresh || cached !== null,
        dataInicio: opcoes.dataInicio,
        dataFim: opcoes.dataFim,
      });
      set({
        projetos: lista,
        carregando: false,
        atualizando: false,
        erro: null,
      });
    } catch (err) {
      set({
        erro: podeMostrarDadosEnquantoAtualiza
          ? "Não foi possível atualizar os projetos."
          : "Não foi possível carregar os projetos.",
        carregando: false,
        atualizando: false,
      });
      throw err;
    }
  },

  obterProjeto: async (id) => {
    const projeto = await buscarProjeto(id);
    set((state) => {
      const existe = state.projetos.some((item) => String(item.id) === String(id));
      const projetos = existe
        ? state.projetos.map((item) => (String(item.id) === String(id) ? projeto : item))
        : [...state.projetos, projeto];
      atualizarCacheProjetos(projetos);
      atualizarCacheProjeto(projeto);
      return {
        projetos,
      };
    });
    return projeto;
  },

  adicionarProjeto: async (dados) => {
    const novo = await cadastrarProjeto(dados);
    set((state) => {
      const projetos = [...state.projetos, novo];
      atualizarCacheProjetos(projetos);
      atualizarCacheProjeto(novo);
      return { projetos };
    });
    return novo;
  },

  editarProjeto: async (id, dados) => {
    const atualizado = await atualizarProjeto(id, dados);
    set((state) => {
      const projetos = state.projetos.map((p) =>
        String(p.id) === String(id) ? { ...p, ...atualizado } : p,
      );
      atualizarCacheProjetos(projetos);
      atualizarCacheProjeto(atualizado);
      return { projetos };
    });
    return atualizado;
  },

  deletarProjeto: async (id) => {
    await excluirProjeto(id);
    set((state) => {
      const projetos = state.projetos.filter((p) => String(p.id) !== String(id));
      atualizarCacheProjetos(projetos);
      return { projetos };
    });
  },
}));
