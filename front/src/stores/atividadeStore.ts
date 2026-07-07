import { create } from "zustand";
import {
  atualizarCacheAtividades,
  listarAtividades,
  cadastrarAtividade,
  atualizarAtividade,
  atualizarStatusAtividade,
  finalizarAtividade,
  excluirAtividade,
  obterChaveCacheAtividades,
  type Atividade,
  type DadosCadastroAtividade,
  type DadosAtualizacaoAtividade,
  type DadosFinalizacaoAtividade,
  type StatusAtividade,
} from "../services/atividadeService";
import { getCachedData } from "../utils/requestCache";

interface EstadoAtividade {
  atividades: Atividade[];
  projetoIdAtual?: number;
  carregando: boolean;
  atualizando: boolean;
  erro: string | null;
  carregarAtividades: (
    projetoId?: number,
    opcoes?: { forceRefresh?: boolean },
  ) => Promise<void>;
  adicionarAtividade: (dados: DadosCadastroAtividade) => Promise<Atividade>;
  editarAtividade: (id: number, dados: DadosAtualizacaoAtividade) => Promise<Atividade>;
  moverAtividade: (id: number, novoStatus: StatusAtividade) => Promise<void>;
  concluirAtividade: (id: number, dados: DadosFinalizacaoAtividade) => Promise<Atividade>;
  removerAtividade: (id: number) => Promise<void>;
}

export const useAtividadeStore = create<EstadoAtividade>((set, get) => ({
  atividades: [],
  projetoIdAtual: undefined,
  carregando: false,
  atualizando: false,
  erro: null,

  carregarAtividades: async (projetoId?: number, opcoes = {}) => {
    const cached = getCachedData<Atividade[]>(obterChaveCacheAtividades(projetoId));
    const state = get();
    const atividadesAtuais =
      state.projetoIdAtual === projetoId && state.atividades.length > 0
        ? state.atividades
        : null;
    const dadosVisiveis = cached ?? atividadesAtuais;
    const podeMostrarDadosEnquantoAtualiza = dadosVisiveis !== null;

    if (podeMostrarDadosEnquantoAtualiza && dadosVisiveis) {
      set({
        atividades: dadosVisiveis,
        projetoIdAtual: projetoId,
        carregando: false,
        atualizando: true,
        erro: null,
      });
    } else {
      set({
        carregando: true,
        atualizando: false,
        erro: null,
        projetoIdAtual: projetoId,
      });
    }

    try {
      const lista = await listarAtividades(projetoId, {
        forceRefresh: opcoes.forceRefresh || cached !== null,
      });
      set({
        atividades: lista,
        projetoIdAtual: projetoId,
        carregando: false,
        atualizando: false,
        erro: null,
      });
    } catch {
      set({
        erro: podeMostrarDadosEnquantoAtualiza
          ? "Não foi possível atualizar as atividades."
          : "Não foi possível carregar as atividades.",
        carregando: false,
        atualizando: false,
      });
    }
  },

  adicionarAtividade: async (dados) => {
    const nova = await cadastrarAtividade(dados);
    set((state) => {
      const pertenceAoFiltroAtual =
        state.projetoIdAtual === undefined || nova.projeto_id === state.projetoIdAtual;
      const atividades = pertenceAoFiltroAtual
        ? [...state.atividades, nova]
        : state.atividades;
      atualizarCacheAtividades(atividades, state.projetoIdAtual);
      return { atividades };
    });
    return nova;
  },

  editarAtividade: async (id, dados) => {
    const atualizada = await atualizarAtividade(id, dados);
    set((state) => {
      const pertenceAoFiltroAtual =
        state.projetoIdAtual === undefined || atualizada.projeto_id === state.projetoIdAtual;
      const atividades = pertenceAoFiltroAtual
        ? state.atividades.map((a) => (a.id === id ? atualizada : a))
        : state.atividades.filter((a) => a.id !== id);
      atualizarCacheAtividades(atividades, state.projetoIdAtual);
      return { atividades };
    });
    return atualizada;
  },

  moverAtividade: async (id, novoStatus) => {
    let statusAnterior: StatusAtividade | null = null;
    set((state) => ({
      atividades: state.atividades.map((a) => {
        if (a.id !== id) {
          return a;
        }
        statusAnterior = a.status;
        return { ...a, status: novoStatus };
      }),
    }));
    try {
      const atualizada = await atualizarStatusAtividade(id, novoStatus);
      set((state) => {
        const atividades = state.atividades.map((a) => (a.id === id ? atualizada : a));
        atualizarCacheAtividades(atividades, state.projetoIdAtual);
        return { atividades };
      });
    } catch (e) {
      set((state) => ({
        atividades: state.atividades.map((a) =>
          a.id === id ? { ...a, status: statusAnterior ?? "A_FAZER" } : a,
        ),
      }));
      throw e;
    }
  },

  concluirAtividade: async (id, dados) => {
    const atualizada = await finalizarAtividade(id, dados);
    set((state) => {
      const atividades = state.atividades.map((a) => (a.id === id ? atualizada : a));
      atualizarCacheAtividades(atividades, state.projetoIdAtual);
      return { atividades };
    });
    return atualizada;
  },

  removerAtividade: async (id) => {
    await excluirAtividade(id);
    set((state) => {
      const atividades = state.atividades.filter((a) => a.id !== id);
      atualizarCacheAtividades(atividades, state.projetoIdAtual);
      return { atividades };
    });
  },
}));
