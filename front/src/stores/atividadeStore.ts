import { create } from "zustand";
import {
  listarAtividades,
  cadastrarAtividade,
  atualizarAtividade,
  atualizarStatusAtividade,
  finalizarAtividade,
  excluirAtividade,
  type Atividade,
  type DadosCadastroAtividade,
  type DadosAtualizacaoAtividade,
  type DadosFinalizacaoAtividade,
  type StatusAtividade,
} from "../services/atividadeService";

interface EstadoAtividade {
  atividades: Atividade[];
  carregando: boolean;
  erro: string | null;
  carregarAtividades: (projetoId?: number) => Promise<void>;
  adicionarAtividade: (dados: DadosCadastroAtividade) => Promise<Atividade>;
  editarAtividade: (id: number, dados: DadosAtualizacaoAtividade) => Promise<Atividade>;
  moverAtividade: (id: number, novoStatus: StatusAtividade) => Promise<void>;
  concluirAtividade: (id: number, dados: DadosFinalizacaoAtividade) => Promise<Atividade>;
  removerAtividade: (id: number) => Promise<void>;
}

export const useAtividadeStore = create<EstadoAtividade>((set) => ({
  atividades: [],
  carregando: false,
  erro: null,

  carregarAtividades: async (projetoId?: number) => {
    set({ carregando: true, erro: null });
    try {
      const lista = await listarAtividades(projetoId);
      set({ atividades: lista, carregando: false });
    } catch {
      set({ erro: "Não foi possível carregar as atividades.", carregando: false });
    }
  },

  adicionarAtividade: async (dados) => {
    const nova = await cadastrarAtividade(dados);
    set((state) => ({ atividades: [...state.atividades, nova] }));
    return nova;
  },

  editarAtividade: async (id, dados) => {
    const atualizada = await atualizarAtividade(id, dados);
    set((state) => ({
      atividades: state.atividades.map((a) => (a.id === id ? atualizada : a)),
    }));
    return atualizada;
  },

  moverAtividade: async (id, novoStatus) => {
    set((state) => ({
      atividades: state.atividades.map((a) =>
        a.id === id ? { ...a, status: novoStatus } : a
      ),
    }));
    try {
      await atualizarStatusAtividade(id, novoStatus);
    } catch (e) {
      // reverter otimismo
      set((state) => ({
        atividades: state.atividades.map((a) =>
          a.id === id ? { ...a, status: state.atividades.find(x => x.id === id)?.status ?? "A_FAZER" } : a
        ),
      }));
      throw e;
    }
  },

  concluirAtividade: async (id, dados) => {
    const atualizada = await finalizarAtividade(id, dados);
    set((state) => ({
      atividades: state.atividades.map((a) => (a.id === id ? atualizada : a)),
    }));
    return atualizada;
  },

  removerAtividade: async (id) => {
    await excluirAtividade(id);
    set((state) => ({
      atividades: state.atividades.filter((a) => a.id !== id),
    }));
  },
}));
