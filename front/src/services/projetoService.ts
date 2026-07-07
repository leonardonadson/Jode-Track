import { baseApi } from "../utils/api";
import {
  DEFAULT_LIST_TTL_MS,
  fetchWithCache,
  invalidateCache,
  setCachedData,
} from "../utils/requestCache";

export type StatusProjeto = "PLANEJADO" | "EM_ANDAMENTO" | "EM_REVISAO" | "FINALIZADO" | "CANCELADO";
export type TipoContrato = "VALOR_FIXO" | "HORA" | "MENSAL";
type ApiStatusProjeto = "planejamento" | "em_andamento" | "pausado" | "concluido" | "cancelado";
type ApiTipoContrato = "fixo" | "por_hora";

export interface DadosCadastroProjeto {
  cliente_id: number | string;
  icone?: string;
  nome: string;
  descricao: string;
  repo?: string;
  repositorio_url?: string;
  status: StatusProjeto;
  tipo_contrato: TipoContrato;
  valor: number;
  data_inicio?: string;
  prazo?: string;
  data_prazo?: string;
  horas_estimadas?: number;
  usuario_id?: number | string;
  cliente_usuario_id?: number | string;
  link_contrato?: string;
  data_entrega_real?: string;
}

export interface Projeto extends DadosCadastroProjeto {
  id?: number | string;
  total_minutos?: number;
  criado_em?: string;
  atualizado_em?: string;
}

interface ApiProjeto {
  id?: number | string;
  cliente_id: number | string;
  usuario_id?: number | string;
  icone?: string;
  nome: string;
  descricao: string;
  repositorio_url?: string | null;
  status: ApiStatusProjeto | StatusProjeto;
  tipo_contrato: ApiTipoContrato | TipoContrato;
  valor: number;
  link_contrato?: string | null;
  data_inicio?: string | null;
  data_prazo?: string | null;
  data_entrega_real?: string | null;
  total_minutos?: number | null;
  criado_em?: string;
  atualizado_em?: string;
}

interface ProjetoPayload {
  cliente_id: number | string;
  icone?: string;
  nome: string;
  descricao: string;
  repositorio_url?: string;
  status: ApiStatusProjeto;
  tipo_contrato: ApiTipoContrato;
  valor: number;
  link_contrato?: string;
  data_inicio?: string;
  data_prazo?: string;
  data_entrega_real?: string;
}

type RespostaListaProjetos = ApiProjeto[] | { data: ApiProjeto[] };
type IdentificadorProjeto = string | number;
interface OpcoesListagem {
  forceRefresh?: boolean;
  dataInicio?: string;
  dataFim?: string;
}

export const PROJETOS_CACHE_KEY = "projetos:list";
export const PROJETO_CACHE_PREFIX = "projetos:item:";

export const obterChaveCacheProjetos = (opcoes: OpcoesListagem = {}) =>
  `${PROJETOS_CACHE_KEY}:${opcoes.dataInicio ?? "todos"}:${opcoes.dataFim ?? "todos"}`;

const statusParaFront: Record<ApiStatusProjeto, StatusProjeto> = {
  planejamento: "PLANEJADO",
  em_andamento: "EM_ANDAMENTO",
  pausado: "EM_REVISAO",
  concluido: "FINALIZADO",
  cancelado: "CANCELADO",
};

const statusParaApi: Record<StatusProjeto, ApiStatusProjeto> = {
  PLANEJADO: "planejamento",
  EM_ANDAMENTO: "em_andamento",
  EM_REVISAO: "pausado",
  FINALIZADO: "concluido",
  CANCELADO: "cancelado",
};

const tipoParaFront: Record<ApiTipoContrato, TipoContrato> = {
  fixo: "VALOR_FIXO",
  por_hora: "HORA",
};

const tipoParaApi: Record<TipoContrato, ApiTipoContrato> = {
  VALOR_FIXO: "fixo",
  HORA: "por_hora",
  MENSAL: "fixo",
};

const normalizarProjeto = (projeto: ApiProjeto): Projeto => ({
  id: projeto.id,
  cliente_id: projeto.cliente_id,
  usuario_id: projeto.usuario_id,
  icone: projeto.icone || "folder-kanban",
  nome: projeto.nome,
  descricao: projeto.descricao,
  repo: projeto.repositorio_url ?? "",
  repositorio_url: projeto.repositorio_url ?? "",
  status: statusParaFront[projeto.status as ApiStatusProjeto] ?? (projeto.status as StatusProjeto),
  tipo_contrato: tipoParaFront[projeto.tipo_contrato as ApiTipoContrato] ?? (projeto.tipo_contrato as TipoContrato),
  valor: Number(projeto.valor || 0),
  data_inicio: projeto.data_inicio ?? undefined,
  prazo: projeto.data_prazo ?? undefined,
  data_prazo: projeto.data_prazo ?? undefined,
  link_contrato: projeto.link_contrato ?? undefined,
  data_entrega_real: projeto.data_entrega_real ?? undefined,
  total_minutos: projeto.total_minutos == null ? undefined : Number(projeto.total_minutos),
  criado_em: projeto.criado_em,
  atualizado_em: projeto.atualizado_em,
});

const normalizarListaProjetos = (dados: RespostaListaProjetos): Projeto[] => {
  const lista = Array.isArray(dados) ? dados : dados.data || [];
  return lista.map(normalizarProjeto);
};

const montarPayloadProjeto = (formulario: DadosCadastroProjeto): ProjetoPayload => {
  const payload: ProjetoPayload = {
    cliente_id: formulario.cliente_id,
    icone: formulario.icone,
    nome: formulario.nome,
    descricao: formulario.descricao,
    status: statusParaApi[formulario.status],
    tipo_contrato: tipoParaApi[formulario.tipo_contrato],
    valor: Number(formulario.valor),
  };

  const repositorioUrl = formulario.repositorio_url ?? formulario.repo;
  const dataPrazo = formulario.data_prazo ?? formulario.prazo;

  if (repositorioUrl) {
    payload.repositorio_url = repositorioUrl;
  }
  if (formulario.data_inicio) {
    payload.data_inicio = formulario.data_inicio;
  }
  if (dataPrazo) {
    payload.data_prazo = dataPrazo;
  }
  if (formulario.link_contrato) {
    payload.link_contrato = formulario.link_contrato;
  }
  if (formulario.data_entrega_real) {
    payload.data_entrega_real = formulario.data_entrega_real;
  }

  return payload;
};

export const listarProjetos = async (opcoes: OpcoesListagem = {}): Promise<Projeto[]> => {
  return fetchWithCache(
    obterChaveCacheProjetos(opcoes),
    async () => {
      const params = {
        ...(opcoes.dataInicio ? { dataInicio: opcoes.dataInicio } : {}),
        ...(opcoes.dataFim ? { dataFim: opcoes.dataFim } : {}),
      };
      const response = await baseApi.get<RespostaListaProjetos>("/projetos/", { params });
      return normalizarListaProjetos(response.data);
    },
    { ttlMs: DEFAULT_LIST_TTL_MS, forceRefresh: opcoes.forceRefresh },
  );
};

export const buscarProjeto = async (identificador: IdentificadorProjeto): Promise<Projeto> => {
  const cacheKey = `${PROJETO_CACHE_PREFIX}${String(identificador)}`;
  return fetchWithCache(
    cacheKey,
    async () => {
      const response = await baseApi.get<Projeto>(
        `/projetos/${encodeURIComponent(String(identificador))}`,
      );
      return normalizarProjeto(response.data as ApiProjeto);
    },
    { ttlMs: DEFAULT_LIST_TTL_MS },
  );
};

export const cadastrarProjeto = async (formulario: DadosCadastroProjeto): Promise<Projeto> => {
  const response = await baseApi.post<ApiProjeto>("/projetos/", montarPayloadProjeto(formulario));
  invalidateCache(PROJETOS_CACHE_KEY);
  return normalizarProjeto(response.data);
};

export const atualizarProjeto = async (
  identificador: IdentificadorProjeto,
  formulario: DadosCadastroProjeto,
): Promise<Projeto> => {
  const response = await baseApi.patch<ApiProjeto>(
    `/projetos/${encodeURIComponent(String(identificador))}`,
    montarPayloadProjeto(formulario),
  );
  invalidateCache(PROJETOS_CACHE_KEY);
  invalidateCache(`${PROJETO_CACHE_PREFIX}${String(identificador)}`);
  return normalizarProjeto(response.data);
};

export const excluirProjeto = async (identificador: IdentificadorProjeto): Promise<void> => {
  await baseApi.delete(`/projetos/${encodeURIComponent(String(identificador))}`);
  invalidateCache(PROJETOS_CACHE_KEY);
  invalidateCache(`${PROJETO_CACHE_PREFIX}${String(identificador)}`);
};

export const atualizarCacheProjetos = (projetos: Projeto[]) => {
  setCachedData(PROJETOS_CACHE_KEY, projetos);
};

export const atualizarCacheProjeto = (projeto: Projeto) => {
  if (projeto.id !== undefined) {
    setCachedData(`${PROJETO_CACHE_PREFIX}${String(projeto.id)}`, projeto);
  }
};
