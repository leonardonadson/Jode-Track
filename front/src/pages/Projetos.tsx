import {
  ArrowDownAZ,
  ArrowDownUp,
  ArrowUpAZ,
  Banknote,
  CalendarDays,
  ChevronDown,
  ClipboardList,
  Clock3,
  Code2,
  Eye,
  LayoutDashboard,
  Palette,
  Pencil,
  Plus,
  Smartphone,
  Trash2,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import FormularioProjeto from "../components/FormularioProjeto";
import LoadingButton from "../components/LoadingButton";
import { InlineLoading } from "../components/LoadingStates";
import { listarAtividades, type Atividade } from "../services/atividadeService";
import { listarRegistrosPorProjeto, type RegistroHora } from "../services/horasService";
import {
  type Projeto,
  type StatusProjeto,
} from "../services/projetoService";
import { useClienteStore } from "../stores/clienteStore";
import { useProjetoStore } from "../stores/projetoStore";
import { formatarHorasDecimais, formatarMoeda } from "../utils/formatar";

type ModalProjeto = "cadastro" | "edicao" | "exclusao" | null;
type FiltroStatus = "TODOS" | "EM_ANDAMENTO" | "EM_REVISAO" | "FINALIZADO";
type Periodicidade = "MES_ATUAL" | "MES_PASSADO" | "ULTIMOS_7" | "ULTIMOS_30" | "TODOS";
type OrdenacaoProjetos =
  | "PROJETO_ASC"
  | "PROJETO_DESC"
  | "CLIENTE_ASC"
  | "HORAS_DESC"
  | "HORAS_ASC"
  | "STATUS_ASC";

const statusConfig: Record<StatusProjeto, { label: string; classe: string }> = {
  PLANEJADO: {
    label: "Planejado",
    classe: "border-blue-300/25 bg-blue-500/10 text-blue-200",
  },
  EM_ANDAMENTO: {
    label: "Em Andamento",
    classe: "border-blue-300/25 bg-blue-500/10 text-blue-200",
  },
  EM_REVISAO: {
    label: "Em Revisão",
    classe: "border-amber-300/25 bg-amber-500/10 text-amber-200",
  },
  FINALIZADO: {
    label: "Finalizado",
    classe: "border-emerald-300/25 bg-emerald-500/10 text-emerald-200",
  },
  CANCELADO: {
    label: "Cancelado",
    classe: "border-rose-300/25 bg-rose-500/10 text-rose-200",
  },
};

const tabs: Array<{ value: FiltroStatus; label: string }> = [
  { value: "TODOS", label: "Todos" },
  { value: "EM_ANDAMENTO", label: "Em Andamento" },
  { value: "EM_REVISAO", label: "Em Revisão" },
  { value: "FINALIZADO", label: "Concluídos" },
];

const periodicidades: Array<{ value: Periodicidade; label: string }> = [
  { value: "MES_ATUAL", label: "Este mês" },
  { value: "MES_PASSADO", label: "Mês passado" },
  { value: "ULTIMOS_7", label: "Últimos 7 dias" },
  { value: "ULTIMOS_30", label: "Últimos 30 dias" },
  { value: "TODOS", label: "Todo período" },
];

const ordenacoes: Array<{ value: OrdenacaoProjetos; label: string; Icone: typeof ArrowDownAZ }> = [
  { value: "PROJETO_ASC", label: "Projeto A-Z", Icone: ArrowDownAZ },
  { value: "PROJETO_DESC", label: "Projeto Z-A", Icone: ArrowUpAZ },
  { value: "CLIENTE_ASC", label: "Cliente A-Z", Icone: ArrowDownAZ },
  { value: "HORAS_DESC", label: "Mais horas", Icone: ArrowDownUp },
  { value: "HORAS_ASC", label: "Menos horas", Icone: ArrowDownUp },
  { value: "STATUS_ASC", label: "Status", Icone: ArrowDownUp },
];

const ordemStatus: Record<StatusProjeto, number> = {
  PLANEJADO: 1,
  EM_ANDAMENTO: 2,
  EM_REVISAO: 3,
  FINALIZADO: 4,
  CANCELADO: 5,
};

const obterIntervaloPeriodicidade = (periodicidade: Periodicidade) => {
  const agora = new Date();
  const inicioHoje = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate());

  switch (periodicidade) {
    case "MES_ATUAL":
      return {
        inicio: new Date(agora.getFullYear(), agora.getMonth(), 1),
        fim: new Date(agora.getFullYear(), agora.getMonth() + 1, 1),
      };
    case "MES_PASSADO":
      return {
        inicio: new Date(agora.getFullYear(), agora.getMonth() - 1, 1),
        fim: new Date(agora.getFullYear(), agora.getMonth(), 1),
      };
    case "ULTIMOS_7":
      return {
        inicio: new Date(inicioHoje.getTime() - 6 * 24 * 60 * 60 * 1000),
        fim: new Date(agora.getTime() + 1),
      };
    case "ULTIMOS_30":
      return {
        inicio: new Date(inicioHoje.getTime() - 29 * 24 * 60 * 60 * 1000),
        fim: new Date(agora.getTime() + 1),
      };
    case "TODOS":
      return null;
  }
};

const formatarDataConsulta = (data: Date) => {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
};

const registroNoPeriodo = (registro: RegistroHora, periodicidade: Periodicidade) => {
  const intervalo = obterIntervaloPeriodicidade(periodicidade);
  if (!intervalo) {
    return true;
  }

  const inicioRegistro = new Date(registro.inicio).getTime();
  return inicioRegistro >= intervalo.inicio.getTime() && inicioRegistro < intervalo.fim.getTime();
};

const iconMap = {
  "layout-dashboard": LayoutDashboard,
  smartphone: Smartphone,
  palette: Palette,
  "code-2": Code2,
};

const ProjetoIcone = ({ projeto }: { projeto: Projeto }) => {
  const Icon = iconMap[projeto.icone as keyof typeof iconMap] ?? ClipboardList;
  return (
    <div className="flex h-8 w-8 items-center justify-center rounded-md border border-purple-300/25 bg-purple-500/10 text-purple-200">
      <Icon className="h-4 w-4" />
    </div>
  );
};

const Projetos = () => {
  const navigate = useNavigate();
  const {
    projetos,
    carregando: carregandoProjetos,
    atualizando: atualizandoProjetos,
    erro: erroProjetos,
    carregarProjetos,
    deletarProjeto,
  } = useProjetoStore();
  const {
    clientes,
    carregando: carregandoClientes,
    atualizando: atualizandoClientes,
    carregarClientes,
  } = useClienteStore();

  const [modalProjeto, setModalProjeto] = useState<ModalProjeto>(null);
  const [projetoSelecionado, setProjetoSelecionado] = useState<Projeto | null>(null);
  const [excluindo, setExcluindo] = useState(false);
  const [filtroStatus, setFiltroStatus] = useState<FiltroStatus>("TODOS");
  const [periodicidade, setPeriodicidade] = useState<Periodicidade>("MES_ATUAL");
  const [ordenacao, setOrdenacao] = useState<OrdenacaoProjetos>("PROJETO_ASC");
  const [registrosPorProjeto, setRegistrosPorProjeto] = useState<Record<string, RegistroHora[]>>({});
  const [atividades, setAtividades] = useState<Atividade[]>([]);

  const periodoConsulta = useMemo(() => {
    const intervalo = obterIntervaloPeriodicidade(periodicidade);
    if (!intervalo) {
      return {};
    }

    const fimInclusivo = new Date(intervalo.fim.getTime() - 1);
    return {
      dataInicio: formatarDataConsulta(intervalo.inicio),
      dataFim: formatarDataConsulta(fimInclusivo),
    };
  }, [periodicidade]);

  const carregarDados = useCallback(async (forceRefresh = false) => {
    const [resultadoProjetos, resultadoClientes, resultadoAtividades] = await Promise.allSettled([
      carregarProjetos({ forceRefresh, ...periodoConsulta }),
      carregarClientes({ forceRefresh }),
      listarAtividades(undefined, { forceRefresh }),
    ]);

    if (resultadoAtividades.status === "fulfilled") {
      setAtividades(resultadoAtividades.value);
    }

    if (resultadoProjetos.status === "rejected" || resultadoClientes.status === "rejected") {
      toast.error("Não foi possível carregar os dados de projetos.");
    }
  }, [carregarClientes, carregarProjetos, periodoConsulta]);

  useEffect(() => {
    queueMicrotask(() => {
      void carregarDados();
    });
  }, [carregarDados]);

  useEffect(() => {
    if (projetos.length === 0) {
      queueMicrotask(() => setRegistrosPorProjeto({}));
      return;
    }

    let ativo = true;
    Promise.allSettled(
      projetos.map(async (projeto) => {
        const registros = await listarRegistrosPorProjeto(projeto.id ?? projeto.nome);
        return [String(projeto.id), registros] as const;
      }),
    )
      .then((resultados) => {
        if (ativo) {
          setRegistrosPorProjeto((atuais) => {
            const proximos: Record<string, RegistroHora[]> = {};

            resultados.forEach((resultado, index) => {
              const projetoId = String(projetos[index]?.id);
              if (!projetoId || projetoId === "undefined") {
                return;
              }
              proximos[projetoId] =
                resultado.status === "fulfilled"
                  ? resultado.value[1]
                  : atuais[projetoId] ?? [];
            });

            return proximos;
          });
        }
      })
      .catch(() => {
        if (ativo) {
          setRegistrosPorProjeto((atuais) => atuais);
        }
      });

    return () => {
      ativo = false;
    };
  }, [projetos]);

  const horasPorProjeto = useMemo(() => {
    const horasAtividadesPorProjeto = atividades.reduce<Record<string, number>>((acumulado, atividade) => {
      if (!atividade.projeto_id || atividade.status !== "FEITO") {
        return acumulado;
      }

      const projetoId = String(atividade.projeto_id);
      acumulado[projetoId] =
        (acumulado[projetoId] ?? 0) + (atividade.horas_registradas_minutos ?? 0);
      return acumulado;
    }, {});

    return Object.fromEntries(
      projetos.map((projeto) => {
        const projetoId = String(projeto.id);
        const totalRegistros = (registrosPorProjeto[projetoId] ?? [])
          .filter((registro) => registroNoPeriodo(registro, periodicidade))
          .reduce((soma, registro) => soma + registro.duracao_minutos, 0);
        const totalAtividades = horasAtividadesPorProjeto[projetoId] ?? 0;
        const totalApi = projeto.total_minutos;

        return [
          projetoId,
          totalApi !== undefined ? totalApi : Math.max(totalRegistros, totalAtividades),
        ] as const;
      }),
    );
  }, [atividades, periodicidade, projetos, registrosPorProjeto]);

  const abrirCadastro = () => {
    setProjetoSelecionado(null);
    setModalProjeto("cadastro");
  };

  const abrirEdicao = (projeto: Projeto) => {
    setProjetoSelecionado(projeto);
    setModalProjeto("edicao");
  };

  const abrirExclusao = (projeto: Projeto) => {
    setProjetoSelecionado(projeto);
    setModalProjeto("exclusao");
  };

  const fecharModal = () => {
    setModalProjeto(null);
    setProjetoSelecionado(null);
    setExcluindo(false);
  };

  const confirmarExclusao = async () => {
    if (excluindo) {
      return;
    }

    if (!projetoSelecionado) {
      return;
    }

    try {
      setExcluindo(true);
      await deletarProjeto(projetoSelecionado.id ?? "");
      toast.success("Projeto excluído com sucesso");
      fecharModal();
    } catch {
      toast.error("Erro ao excluir projeto");
      setExcluindo(false);
    }
  };

  const obterNomeCliente = useCallback((clienteId: number | string) => {
    const cliente = clientes.find((item) => String(item.id ?? item.cnpj) === String(clienteId));
    return cliente ? cliente.nome : `Cliente #${clienteId}`;
  }, [clientes]);

  const projetosFiltrados = useMemo(() => {
    if (filtroStatus === "TODOS") {
      return projetos;
    }
    return projetos.filter((projeto) => projeto.status === filtroStatus);
  }, [filtroStatus, projetos]);

  const projetosOrdenados = useMemo(() => {
    const compararTexto = (a: string, b: string) => a.localeCompare(b, "pt-BR", { sensitivity: "base" });

    return [...projetosFiltrados].sort((a, b) => {
      switch (ordenacao) {
        case "PROJETO_ASC":
          return compararTexto(a.nome, b.nome);
        case "PROJETO_DESC":
          return compararTexto(b.nome, a.nome);
        case "CLIENTE_ASC":
          return compararTexto(obterNomeCliente(a.cliente_id), obterNomeCliente(b.cliente_id));
        case "HORAS_DESC":
          return (horasPorProjeto[String(b.id)] ?? 0) - (horasPorProjeto[String(a.id)] ?? 0);
        case "HORAS_ASC":
          return (horasPorProjeto[String(a.id)] ?? 0) - (horasPorProjeto[String(b.id)] ?? 0);
        case "STATUS_ASC":
          return ordemStatus[a.status] - ordemStatus[b.status] || compararTexto(a.nome, b.nome);
      }
    });
  }, [horasPorProjeto, obterNomeCliente, ordenacao, projetosFiltrados]);

  const ordenacaoAtiva = ordenacoes.find((item) => item.value === ordenacao) ?? ordenacoes[0];
  const IconeOrdenacao = ordenacaoAtiva.Icone;
  const totalHorasMinutos = Object.values(horasPorProjeto).reduce((soma, valor) => soma + valor, 0);
  const faturamentoEstimado = projetos.reduce((soma, projeto) => soma + Number(projeto.valor || 0), 0);
  const carregando =
    (carregandoProjetos && projetos.length === 0) ||
    (carregandoClientes && clientes.length === 0);
  const atualizando = atualizandoProjetos || atualizandoClientes;

  return (
    <section className="flex flex-col gap-8">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Projetos</h1>
          <p className="mt-2 text-base text-slate-400">
            Gerencie e acompanhe o progresso dos seus trabalhos.
          </p>
          {atualizando ? <div className="mt-3"><InlineLoading /></div> : null}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="relative inline-flex h-10 items-center">
            <CalendarDays className="pointer-events-none absolute left-4 h-4 w-4 text-slate-300" />
            <select
              value={periodicidade}
              onChange={(event) => setPeriodicidade(event.target.value as Periodicidade)}
              className="h-10 appearance-none rounded-md border border-slate-700 bg-[#172033] pl-10 pr-9 text-sm font-semibold text-slate-200 outline-none transition hover:border-purple-300/40 focus:border-purple-300/60 focus:ring-3 focus:ring-purple-400/15"
              aria-label="Selecionar periodicidade"
            >
              {periodicidades.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 h-4 w-4 text-slate-400" />
          </label>
          <button
            type="button"
            onClick={abrirCadastro}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-purple-500 px-5 text-sm font-semibold text-white shadow-lg shadow-purple-500/25 transition hover:bg-purple-400"
          >
            <Plus className="h-4 w-4" />
            Novo Projeto
          </button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="rounded-lg border border-slate-700 bg-[#202b3f] p-6 shadow-xl shadow-black/15">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
                Projetos em andamento
              </p>
              <p className="mt-3 text-3xl font-bold text-white">
                {projetos.filter((projeto) => projeto.status === "EM_ANDAMENTO").length}
              </p>
            </div>
            <ClipboardList className="h-11 w-11 text-slate-600" />
          </div>
        </div>
        <div className="rounded-lg border border-slate-700 bg-[#202b3f] p-6 shadow-xl shadow-black/15">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
                Horas registradas no período
              </p>
              <p className="mt-3 text-3xl font-bold text-white">{formatarHorasDecimais(totalHorasMinutos)}</p>
            </div>
            <Clock3 className="h-11 w-11 text-slate-600" />
          </div>
        </div>
        <div className="rounded-lg border border-slate-700 bg-[#202b3f] p-6 shadow-xl shadow-black/15">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
                Faturamento estimado
              </p>
              <p className="mt-3 text-3xl font-bold text-white">{formatarMoeda(faturamentoEstimado)}</p>
            </div>
            <Banknote className="h-11 w-11 text-slate-600" />
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-slate-700 bg-[#202b3f] shadow-2xl shadow-black/20">
        <div className="flex flex-col gap-4 border-b border-slate-700 px-4 py-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2">
            {tabs.map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => setFiltroStatus(tab.value)}
                className={`rounded-md px-3.5 py-2 text-sm font-medium transition ${
                  filtroStatus === tab.value
                    ? "bg-slate-600 text-white"
                    : "text-slate-400 hover:bg-white/5 hover:text-slate-100"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <label className="relative inline-flex h-9 items-center">
            <IconeOrdenacao className="pointer-events-none absolute left-3 h-4 w-4 text-slate-300" />
            <select
              value={ordenacao}
              onChange={(event) => setOrdenacao(event.target.value as OrdenacaoProjetos)}
              className="h-9 appearance-none rounded-md border border-slate-700 bg-[#172033] pl-9 pr-8 text-sm font-semibold text-slate-200 outline-none transition hover:border-purple-300/40 focus:border-purple-300/60 focus:ring-3 focus:ring-purple-400/15"
              aria-label="Ordenar projetos"
              title={`Ordenar: ${ordenacaoAtiva.label}`}
            >
              {ordenacoes.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 h-4 w-4 text-slate-400" />
          </label>
        </div>

        <div className="hidden grid-cols-[minmax(220px,1.2fr)_minmax(160px,0.9fr)_minmax(150px,0.7fr)_minmax(120px,0.55fr)_120px] border-b border-slate-700 px-6 py-4 text-xs font-bold uppercase tracking-[0.16em] text-slate-400 lg:grid">
          <span>Projeto</span>
          <span>Cliente</span>
          <span>Status</span>
          <span>Total horas</span>
          <span className="text-right">Ações</span>
        </div>

        {carregando ? (
          <div className="grid gap-3 p-5">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-14 animate-pulse rounded-md bg-slate-800/80" />
            ))}
          </div>
        ) : erroProjetos ? (
          <div className="p-8 text-center text-sm text-rose-200">{erroProjetos}</div>
        ) : projetosOrdenados.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-lg font-semibold text-white">Nenhum projeto encontrado</p>
            <p className="mt-2 text-sm text-slate-400">Crie um projeto ou ajuste o filtro selecionado.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-700/80">
            {projetosOrdenados.map((projeto) => {
              const status = statusConfig[projeto.status];
              const totalHoras = horasPorProjeto[String(projeto.id)] ?? 0;

              return (
                <article
                  key={projeto.id ?? projeto.nome}
                  className="grid gap-4 px-5 py-4 transition hover:bg-white/[0.03] lg:grid-cols-[minmax(220px,1.2fr)_minmax(160px,0.9fr)_minmax(150px,0.7fr)_minmax(120px,0.55fr)_120px] lg:items-center lg:px-6"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <ProjetoIcone projeto={projeto} />
                    <div className="min-w-0">
                      <h2 className="truncate text-sm font-semibold text-white">{projeto.nome}</h2>
                      <p className="mt-1 truncate text-xs text-slate-500 lg:hidden">
                        {obterNomeCliente(projeto.cliente_id)}
                      </p>
                    </div>
                  </div>
                  <p className="hidden truncate text-sm text-slate-400 lg:block">
                    {obterNomeCliente(projeto.cliente_id)}
                  </p>
                  <span className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${status.classe}`}>
                    <span className="h-1.5 w-1.5 rounded-full bg-current" />
                    {status.label}
                  </span>
                  <p className="text-sm text-slate-300">{formatarHorasDecimais(totalHoras)}</p>
                  <div className="flex items-center gap-2 lg:justify-end">
                    <button
                      type="button"
                      onClick={() => abrirEdicao(projeto)}
                      className="flex h-8 w-8 items-center justify-center rounded-md text-slate-400 transition hover:bg-white/5 hover:text-white"
                      aria-label={`Editar projeto ${projeto.nome}`}
                      title="Editar"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => abrirExclusao(projeto)}
                      className="flex h-8 w-8 items-center justify-center rounded-md text-slate-400 transition hover:bg-rose-400/10 hover:text-rose-200"
                      aria-label={`Excluir projeto ${projeto.nome}`}
                      title="Excluir"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate(`/projetos/${projeto.id}`)}
                      className="flex h-8 w-8 items-center justify-center rounded-md text-slate-400 transition hover:bg-purple-400/10 hover:text-purple-100"
                      aria-label={`Ver detalhes do projeto ${projeto.nome}`}
                      title="Detalhes"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {modalProjeto ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#020817]/75 p-3 backdrop-blur-md sm:p-4"
          role="dialog"
          aria-modal="true"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              fecharModal();
            }
          }}
        >
          {modalProjeto === "exclusao" && projetoSelecionado ? (
            <div className="w-full max-w-md rounded-lg border border-rose-300/30 bg-[#20293a] p-6 text-left shadow-2xl shadow-black/40">
              <h2 className="text-xl font-bold text-white">Excluir projeto</h2>
              <p className="mt-3 text-sm text-slate-300">
                Excluir <strong className="text-white">{projetoSelecionado.nome}</strong>? Essa ação remove também os registros associados.
              </p>
              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={fecharModal}
                  disabled={excluindo}
                  className="inline-flex h-10 items-center justify-center rounded-md border border-slate-600 px-5 text-sm font-semibold text-slate-200 transition hover:bg-white/5 disabled:opacity-60"
                >
                  Cancelar
                </button>
                <LoadingButton
                  type="button"
                  onClick={() => void confirmarExclusao()}
                  loading={excluindo}
                  loadingText="Excluindo..."
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-rose-500 px-5 text-sm font-semibold text-white transition hover:bg-rose-400"
                >
                  Excluir
                </LoadingButton>
              </div>
            </div>
          ) : (
            <div className="relative w-full max-w-[820px]">
              <button
                type="button"
                onClick={fecharModal}
                className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-md text-slate-300 transition hover:bg-white/5 hover:text-white sm:right-5"
                aria-label="Fechar modal"
              >
                <X className="h-5 w-5" />
              </button>
              <FormularioProjeto
                modo={modalProjeto === "edicao" ? "edicao" : "cadastro"}
                projetoInicial={modalProjeto === "edicao" ? projetoSelecionado ?? undefined : undefined}
                onCancel={fecharModal}
                onSuccess={() => {
                  fecharModal();
                  void carregarDados(true);
                }}
              />
            </div>
          )}
        </div>
      ) : null}
    </section>
  );
};

export default Projetos;
