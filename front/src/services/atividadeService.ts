// Serviço de atividades - dados mockados (backend ainda não possui a rota)

export type StatusAtividade = "A_FAZER" | "FAZENDO" | "FEITO";

export interface Atividade {
  id: string;
  nome: string;
  descricao: string;
  projeto_id?: string | number;
  data_entrega?: string;
  status: StatusAtividade;
  criado_em: string;
}

export interface DadosCadastroAtividade {
  nome: string;
  descricao: string;
  projeto_id?: string | number;
  data_entrega?: string;
  status: StatusAtividade;
}

let atividadesMock: Atividade[] = [
  {
    id: "1",
    nome: "Levantar requisitos do módulo de pagamento",
    descricao: "Reunião com o cliente para mapear todos os fluxos de pagamento necessários.",
    projeto_id: "1",
    data_entrega: "2026-06-30",
    status: "A_FAZER",
    criado_em: new Date().toISOString(),
  },
  {
    id: "2",
    nome: "Desenvolver tela de login",
    descricao: "Implementar autenticação JWT com refresh token e proteção de rotas.",
    projeto_id: "2",
    data_entrega: "2026-06-28",
    status: "FAZENDO",
    criado_em: new Date().toISOString(),
  },
  {
    id: "3",
    nome: "Criar documentação da API",
    descricao: "Documentar todos os endpoints REST utilizando Swagger/OpenAPI.",
    projeto_id: "1",
    status: "FEITO",
    criado_em: new Date().toISOString(),
  },
  {
    id: "4",
    nome: "Configurar pipeline CI/CD",
    descricao: "Configurar GitHub Actions para build e deploy automático em produção.",
    projeto_id: "3",
    data_entrega: "2026-07-05",
    status: "A_FAZER",
    criado_em: new Date().toISOString(),
  },
  {
    id: "5",
    nome: "Revisar componentes de UI",
    descricao: "Padronizar todos os componentes conforme o design system definido.",
    projeto_id: "2",
    data_entrega: "2026-06-25",
    status: "FAZENDO",
    criado_em: new Date().toISOString(),
  },
];

let proximoId = 6;

export const listarAtividades = async (): Promise<Atividade[]> => {
  return [...atividadesMock];
};

export const cadastrarAtividade = async (
  dados: DadosCadastroAtividade
): Promise<Atividade> => {
  const nova: Atividade = {
    id: String(proximoId++),
    nome: dados.nome,
    descricao: dados.descricao,
    projeto_id: dados.projeto_id,
    data_entrega: dados.data_entrega,
    status: dados.status,
    criado_em: new Date().toISOString(),
  };
  atividadesMock = [...atividadesMock, nova];
  return nova;
};

export const atualizarStatusAtividade = async (
  id: string,
  status: StatusAtividade
): Promise<Atividade> => {
  atividadesMock = atividadesMock.map((a) =>
    a.id === id ? { ...a, status } : a
  );
  const atualizada = atividadesMock.find((a) => a.id === id);
  if (!atualizada) throw new Error("Atividade não encontrada");
  return atualizada;
};

export const excluirAtividade = async (id: string): Promise<void> => {
  atividadesMock = atividadesMock.filter((a) => a.id !== id);
};
