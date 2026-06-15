import { create } from "zustand";
import {
  buscarTimerAtivo,
  iniciarTimer,
  type TimerAtivo,
} from "../services/horasService";

interface EstadoTimer {
  timerAtivo: TimerAtivo | null;
  carregando: boolean;
  carregarTimerAtivo: (projetoId?: string | number) => Promise<TimerAtivo | null>;
  iniciarTimerProjeto: (projetoId: string | number) => Promise<TimerAtivo>;
  definirTimerAtivo: (timer: TimerAtivo | null) => void;
  limparTimerAtivo: () => void;
}

export const useTimerStore = create<EstadoTimer>((set) => ({
  timerAtivo: null,
  carregando: false,

  carregarTimerAtivo: async (projetoId) => {
    set({ carregando: true });
    try {
      const timer = await buscarTimerAtivo(projetoId);
      set({ timerAtivo: timer, carregando: false });
      return timer;
    } catch (error) {
      set({ carregando: false });
      throw error;
    }
  },

  iniciarTimerProjeto: async (projetoId) => {
    const timer = await iniciarTimer(projetoId);
    set({ timerAtivo: timer });
    return timer;
  },

  definirTimerAtivo: (timer) => set({ timerAtivo: timer }),
  limparTimerAtivo: () => set({ timerAtivo: null }),
}));
