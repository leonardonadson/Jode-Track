import { create } from "zustand";
import {
  atualizarCacheClientes,
  atualizarCliente,
  cadastrarCliente,
  CLIENTES_CACHE_KEY,
  excluirCliente,
  listarClientes,
  type Cliente,
  type DadosCadastroCliente,
} from "../services/clienteService";
import { getCachedData } from "../utils/requestCache";

interface EstadoCliente {
  clientes: Cliente[];
  carregando: boolean;
  atualizando: boolean;
  erro: string | null;
  carregarClientes: (opcoes?: { forceRefresh?: boolean }) => Promise<void>;
  adicionarCliente: (cliente: DadosCadastroCliente) => Promise<Cliente>;
  editarCliente: (
    id: string | number,
    cliente: DadosCadastroCliente,
  ) => Promise<Cliente>;
  deletarCliente: (id: string | number) => Promise<void>;
}

export const useClienteStore = create<EstadoCliente>((set, get) => ({
  clientes: [],
  carregando: false,
  atualizando: false,
  erro: null,

  carregarClientes: async (opcoes = {}) => {
    const cached = getCachedData<Cliente[]>(CLIENTES_CACHE_KEY);
    const clientesAtuais = get().clientes;
    const dadosVisiveis = cached ?? (clientesAtuais.length > 0 ? clientesAtuais : null);
    const podeMostrarDadosEnquantoAtualiza = dadosVisiveis !== null;

    if (podeMostrarDadosEnquantoAtualiza && dadosVisiveis) {
      set({
        clientes: dadosVisiveis,
        carregando: false,
        atualizando: true,
        erro: null,
      });
    } else {
      set({ carregando: true, atualizando: false, erro: null });
    }

    try {
      const lista = await listarClientes({
        forceRefresh: opcoes.forceRefresh || cached !== null,
      });
      set({
        clientes: lista,
        carregando: false,
        atualizando: false,
        erro: null,
      });
    } catch (err) {
      set({
        carregando: false,
        atualizando: false,
        erro: podeMostrarDadosEnquantoAtualiza
          ? "Não foi possível atualizar os clientes."
          : "Não foi possível carregar os clientes.",
      });
      throw err;
    }
  },

  adicionarCliente: async (dados) => {
    const novo = await cadastrarCliente(dados);
    set((state) => {
      const clientes = [...state.clientes, novo];
      atualizarCacheClientes(clientes);
      return { clientes };
    });
    return novo;
  },

  editarCliente: async (id, dados) => {
    const atualizado = await atualizarCliente(id, dados);
    set((state) => {
      const clientes = state.clientes.map((cliente) =>
        String(cliente.id ?? cliente.cnpj) === String(id)
          ? { ...cliente, ...atualizado }
          : cliente,
      );
      atualizarCacheClientes(clientes);
      return { clientes };
    });
    return atualizado;
  },

  deletarCliente: async (id) => {
    await excluirCliente(id);
    set((state) => {
      const clientes = state.clientes.filter(
        (cliente) => String(cliente.id ?? cliente.cnpj) !== String(id),
      );
      atualizarCacheClientes(clientes);
      return { clientes };
    });
  },
}));
