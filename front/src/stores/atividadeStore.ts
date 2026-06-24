import { create } from "zustand";
import {
  listarAtividades,
  cadastrarAtividade,
  atualizarStatusAtividade,
  excluirAtividade,
  type Atividade,
  type DadosCadastroAtividade,
  type StatusAtividade,
} from "../services/atividadeService";

interface EstadoAtividade {
  atividades: Atividade[];
  carregando: boolean;
  erro: string | null;
  carregarAtividades: () => Promise<void>;
  adicionarAtividade: (dados: DadosCadastroAtividade) => Promise<Atividade>;
  moverAtividade: (id: string, novoStatus: StatusAtividade) => Promise<void>;
  removerAtividade: (id: string) => Promise<void>;
}

export const useAtividadeStore = create<EstadoAtividade>((set) => ({
  atividades: [],
  carregando: false,
  erro: null,

  carregarAtividades: async () => {
    set({ carregando: true, erro: null });
    try {
      const lista = await listarAtividades();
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

  moverAtividade: async (id, novoStatus) => {
    // Atualiza otimisticamente no estado local
    set((state) => ({
      atividades: state.atividades.map((a) =>
        a.id === id ? { ...a, status: novoStatus } : a
      ),
    }));
    await atualizarStatusAtividade(id, novoStatus);
  },

  removerAtividade: async (id) => {
    await excluirAtividade(id);
    set((state) => ({
      atividades: state.atividades.filter((a) => a.id !== id),
    }));
  },
}));
