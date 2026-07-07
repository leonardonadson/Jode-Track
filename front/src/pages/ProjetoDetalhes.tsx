import {
  ChevronLeft,
  Circle,
  Pencil,
  Trash2,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useBlocker } from "react-router";
import { useNavigate, useParams } from "react-router-dom";
import ModalFinalizarRegistro from "../components/ModalFinalizarRegistro";
import ModalRegistroManualHoras from "../components/ModalRegistroManualHoras";
import ProjectTimer from "../components/ProjectTimer";
import LoadingButton from "../components/LoadingButton";
import {
  atualizarCacheCategoriasHora,
  CATEGORIAS_HORA_CACHE_KEY,
  listarCategoriasHora,
} from "../services/categoriaHoraService";
import { listarAtividades, type Atividade } from "../services/atividadeService";
import { useClienteStore } from "../stores/clienteStore";
import {
  excluirRegistroHora,
  listarRegistrosPorProjeto,
  type CategoriaHora,
  type RegistroHora,
  type TimerAtivo,
} from "../services/horasService";
import type { Projeto, StatusProjeto } from "../services/projetoService";
import { useProjetoStore } from "../stores/projetoStore";
import { useTimerStore } from "../stores/timerStore";
import { getCachedData } from "../utils/requestCache";
import {
  formatarDataCurta,
  formatarDuracaoMinutos,
  formatarHorasDecimais,
  formatarMoeda,
  obterDataRelativaRegistro,
  obterTipoContratoTexto,
} from "../utils/formatar";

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

const ProjetoDetalhes = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const obterProjeto = useProjetoStore((state) => state.obterProjeto);
  const clientes = useClienteStore((state) => state.clientes);
  const carregarClientes = useClienteStore((state) => state.carregarClientes);
  const timerAtivo = useTimerStore((state) => state.timerAtivo);
  const limparTimerAtivo = useTimerStore((state) => state.limparTimerAtivo);

  const [projeto, setProjeto] = useState<Projeto | null>(null);
  const [registros, setRegistros] = useState<RegistroHora[]>([]);
  const [atividades, setAtividades] = useState<Atividade[]>([]);
  const [categorias, setCategorias] = useState<CategoriaHora[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [modalManualAberta, setModalManualAberta] = useState(false);
  const [registroEditando, setRegistroEditando] = useState<RegistroHora | null>(null);
  const [registroParaExcluir, setRegistroParaExcluir] = useState<RegistroHora | null>(null);
  const [excluindoRegistro, setExcluindoRegistro] = useState(false);
  const [timerFinalizacao, setTimerFinalizacao] = useState<TimerAtivo | null>(null);

  const timerDesteProjeto = timerAtivo && id && String(timerAtivo.projeto_id) === String(id)
    ? timerAtivo
    : null;

  const blocker = useBlocker(Boolean(timerDesteProjeto));

  useEffect(() => {
    if (blocker.state !== "blocked") {
      return;
    }

    const sair = window.confirm("Existe um timer em execução. Deseja sair mesmo assim?");
    if (sair) {
      blocker.proceed();
    } else {
      blocker.reset();
    }
  }, [blocker]);

  const carregarDetalhes = useCallback(async () => {
    if (!id) {
      setErro("Projeto não informado.");
      setCarregando(false);
      return;
    }

    const projetoCached = useProjetoStore
      .getState()
      .projetos.find((item) => String(item.id) === String(id));
    const categoriasCached = getCachedData<CategoriaHora[]>(CATEGORIAS_HORA_CACHE_KEY);

    if (projetoCached) {
      setProjeto(projetoCached);
      setCarregando(false);
      setAtualizando(true);
    } else {
      setCarregando(true);
    }

    if (categoriasCached?.length) {
      setCategorias(categoriasCached);
    }

    try {
      const [projetoApi, , categoriasApi, registrosApi, atividadesApi] = await Promise.all([
        obterProjeto(id),
        carregarClientes().then(() => useClienteStore.getState().clientes),
        listarCategoriasHora(),
        listarRegistrosPorProjeto(id),
        listarAtividades(Number(id), { forceRefresh: true }),
      ]);
      setProjeto(projetoApi);
      setCategorias(categoriasApi);
      setRegistros(registrosApi);
      setAtividades(atividadesApi);
      setErro(null);
    } catch {
      setErro("Não foi possível carregar o projeto.");
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }, [carregarClientes, id, obterProjeto]);

  useEffect(() => {
    queueMicrotask(() => {
      void carregarDetalhes();
    });
  }, [carregarDetalhes]);

  const clienteNome = useMemo(() => {
    if (!projeto) {
      return "Cliente";
    }
    const cliente = clientes.find((item) => String(item.id ?? item.cnpj) === String(projeto.cliente_id));
    return cliente?.nome ?? `Cliente #${projeto.cliente_id}`;
  }, [clientes, projeto]);

  const totalMinutosRegistros = registros.reduce((soma, registro) => soma + registro.duracao_minutos, 0);
  const totalMinutosAtividades = atividades.reduce((soma, atividade) => {
    if (atividade.status !== "FEITO") {
      return soma;
    }
    return soma + (atividade.horas_registradas_minutos ?? 0);
  }, 0);
  const totalMinutos = Math.max(totalMinutosRegistros, totalMinutosAtividades);
  const horasEstimadas = projeto?.horas_estimadas ?? 80;
  const percentualHoras = Math.min(100, Math.round((totalMinutos / (horasEstimadas * 60)) * 100));

  const handleRegistroSalvo = (registro: RegistroHora) => {
    setRegistros((atuais) => {
      const existe = atuais.some((item) => String(item.id) === String(registro.id));
      const lista = existe
        ? atuais.map((item) => (String(item.id) === String(registro.id) ? registro : item))
        : [registro, ...atuais];
      return lista.sort((a, b) => new Date(b.inicio).getTime() - new Date(a.inicio).getTime());
    });
    setRegistroEditando(null);
  };

  const handleTimerSalvo = (registro: RegistroHora) => {
    handleRegistroSalvo(registro);
    limparTimerAtivo();
    setTimerFinalizacao(null);
  };

  const handleCategoriaCriada = (categoria: CategoriaHora) => {
    setCategorias((atuais) => {
      if (atuais.some((item) => String(item.id) === String(categoria.id))) {
        return atuais;
      }
      const proximas = [...atuais, categoria];
      atualizarCacheCategoriasHora(proximas);
      return proximas;
    });
  };

  const confirmarExclusaoRegistro = async () => {
    if (excluindoRegistro) {
      return;
    }

    if (!registroParaExcluir?.id) {
      return;
    }

    try {
      setExcluindoRegistro(true);
      await excluirRegistroHora(registroParaExcluir.id);
      setRegistros((atuais) =>
        atuais.filter((item) => String(item.id) !== String(registroParaExcluir.id)),
      );
      toast.success("Registro excluído");
      setRegistroParaExcluir(null);
    } catch {
      toast.error("Erro ao excluir registro");
    } finally {
      setExcluindoRegistro(false);
    }
  };

  if (carregando) {
    return (
      <section className="grid gap-6">
        <div className="h-12 max-w-md animate-pulse rounded-md bg-slate-800" />
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
          <div className="h-[460px] animate-pulse rounded-lg bg-slate-800" />
          <div className="grid gap-4">
            <div className="h-48 animate-pulse rounded-lg bg-slate-800" />
            <div className="h-36 animate-pulse rounded-lg bg-slate-800" />
          </div>
        </div>
      </section>
    );
  }

  if (!projeto) {
    return (
      <section className="rounded-lg border border-slate-700 bg-[#202b3f] p-8 text-center">
        <p className="text-sm text-rose-200">{erro ?? "Projeto não encontrado."}</p>
        <button
          type="button"
          onClick={() => navigate("/projetos")}
          className="mt-5 inline-flex h-10 items-center justify-center rounded-md bg-purple-500 px-5 text-sm font-semibold text-white"
        >
          Voltar para projetos
        </button>
      </section>
    );
  }

  const status = statusConfig[projeto.status];

  return (
    <section className="flex flex-col gap-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <button
            type="button"
            onClick={() => navigate("/projetos")}
            className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-slate-400 transition hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" />
            Projetos
          </button>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-purple-200">
            Visão Geral do Projeto
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-100">
            {projeto.nome}
          </h1>
          {atualizando ? (
            <p className="mt-3 text-xs font-semibold uppercase tracking-[0.16em] text-purple-200/80">
              Atualizando dados...
            </p>
          ) : null}
          {erro ? (
            <p className="mt-3 text-sm text-rose-200">{erro}</p>
          ) : null}
        </div>
        <span className={`inline-flex w-fit items-center gap-2 rounded-full border px-3 py-1 text-sm font-semibold ${status.classe}`}>
          <Circle className="h-2.5 w-2.5 fill-current" />
          {status.label}
        </span>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_310px]">
        <ProjectTimer
          projetoId={projeto.id ?? projeto.nome}
          onParar={(timer) => setTimerFinalizacao(timer)}
          onRegistroManual={() => setModalManualAberta(true)}
        />

        <aside className="grid content-start gap-5">
          <div className="rounded-lg border border-slate-700 bg-[#202b3f] p-6 shadow-xl shadow-black/15">
            <h2 className="text-lg font-bold text-slate-100">Detalhes</h2>
            <dl className="mt-6 grid gap-4">
              <div className="flex items-center justify-between gap-4 border-b border-slate-700 pb-3">
                <dt className="text-sm text-slate-400">Cliente</dt>
                <dd className="text-right text-sm font-medium text-slate-100">{clienteNome}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-b border-slate-700 pb-3">
                <dt className="text-sm text-slate-400">Data de Início</dt>
                <dd className="text-right text-sm font-medium text-slate-100">{formatarDataCurta(projeto.data_inicio)}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-b border-slate-700 pb-3">
                <dt className="text-sm text-slate-400">Prazo</dt>
                <dd className="text-right text-sm font-medium text-slate-100">{formatarDataCurta(projeto.prazo)}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-b border-slate-700 pb-3">
                <dt className="text-sm text-slate-400">Valor Total</dt>
                <dd className="text-right text-sm font-medium text-slate-100">{formatarMoeda(projeto.valor)}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-sm text-slate-400">Tipo de Cobrança</dt>
                <dd className="text-right text-sm font-medium text-slate-100">{obterTipoContratoTexto(projeto.tipo_contrato)}</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-lg border border-slate-700 bg-[#202b3f] p-6 shadow-xl shadow-black/15">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
              Tempo total investido
            </p>
            <p className="mt-4 text-3xl font-bold text-slate-100">
              {formatarHorasDecimais(totalMinutos)}
              <span className="ml-2 text-base font-semibold text-slate-400">
                / {horasEstimadas}h estimadas
              </span>
            </p>
            <div className="mt-6 h-2 overflow-hidden rounded-full bg-slate-700">
              <div
                className="h-full rounded-full bg-purple-300"
                style={{ width: `${percentualHoras}%` }}
              />
            </div>
          </div>
        </aside>
      </div>

      <div>
        <h2 className="text-xl font-bold text-slate-100">Registros Recentes</h2>
        <div className="mt-4 overflow-hidden rounded-lg border border-slate-700 bg-[#202b3f] shadow-xl shadow-black/15">
          <div className="hidden grid-cols-[170px_minmax(280px,1fr)_170px_150px_110px] border-b border-slate-700 px-6 py-4 text-xs font-bold uppercase tracking-[0.14em] text-slate-400 lg:grid">
            <span>Data</span>
            <span>Descrição da tarefa</span>
            <span>Categoria</span>
            <span>Duração</span>
            <span className="text-right">Ações</span>
          </div>
          {registros.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-400">
              Nenhum registro de horas cadastrado.
            </div>
          ) : (
            <div className="divide-y divide-slate-700/80">
              {registros.map((registro) => (
                <article
                  key={registro.id ?? `${registro.inicio}-${registro.descricao}`}
                  className="grid gap-3 px-5 py-4 lg:grid-cols-[170px_minmax(280px,1fr)_170px_150px_110px] lg:items-center lg:px-6"
                >
                  <p className="text-sm text-slate-300">{obterDataRelativaRegistro(registro.inicio)}</p>
                  <p className="text-sm font-medium text-slate-100">{registro.descricao}</p>
                  <span className="inline-flex w-fit rounded-md border border-slate-600 bg-slate-700/60 px-2.5 py-1 text-xs font-medium text-slate-200">
                    {registro.categoria_nome}
                  </span>
                  <p className="font-mono text-sm text-slate-200">
                    {formatarDuracaoMinutos(registro.duracao_minutos)}
                  </p>
                  <div className="flex items-center gap-2 lg:justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setRegistroEditando(registro);
                        setModalManualAberta(true);
                      }}
                      className="flex h-8 w-8 items-center justify-center rounded-md text-slate-400 transition hover:bg-white/5 hover:text-white"
                      aria-label="Editar registro"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setRegistroParaExcluir(registro)}
                      className="flex h-8 w-8 items-center justify-center rounded-md text-slate-400 transition hover:bg-rose-400/10 hover:text-rose-200"
                      aria-label="Excluir registro"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>

      {modalManualAberta ? (
        <ModalRegistroManualHoras
          projetoId={projeto.id ?? projeto.nome}
          projetoNome={projeto.nome}
          categorias={categorias}
          registro={registroEditando}
          onClose={() => {
            setModalManualAberta(false);
            setRegistroEditando(null);
          }}
          onSaved={handleRegistroSalvo}
          onCategoriaCriada={handleCategoriaCriada}
        />
      ) : null}

      {timerFinalizacao ? (
        <ModalFinalizarRegistro
          timer={timerFinalizacao}
          categorias={categorias}
          onClose={() => setTimerFinalizacao(null)}
          onSaved={handleTimerSalvo}
          onCategoriaCriada={handleCategoriaCriada}
        />
      ) : null}

      {registroParaExcluir ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#020817]/75 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !excluindoRegistro) {
              setRegistroParaExcluir(null);
            }
          }}
        >
          <div className="w-full max-w-md rounded-lg border border-rose-300/30 bg-[#20293a] p-6 text-left shadow-2xl shadow-black/40">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-rose-200">
              Excluir tarefa
            </p>
            <h2 className="mt-2 text-xl font-bold text-white">Remover registro de horas</h2>
            <p className="mt-3 text-sm leading-6 text-slate-300">
              Deseja excluir o registro <strong className="text-white">{registroParaExcluir.descricao}</strong>? Essa ação remove a tarefa da listagem.
            </p>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setRegistroParaExcluir(null)}
                disabled={excluindoRegistro}
                className="inline-flex h-10 items-center justify-center rounded-md border border-slate-600 px-5 text-sm font-semibold text-slate-200 transition hover:bg-white/5 disabled:opacity-60"
              >
                Cancelar
              </button>
              <LoadingButton
                type="button"
                onClick={() => void confirmarExclusaoRegistro()}
                loading={excluindoRegistro}
                loadingText="Excluindo..."
                className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-rose-500 px-5 text-sm font-semibold text-white transition hover:bg-rose-400"
              >
                Excluir
              </LoadingButton>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
};

export default ProjetoDetalhes;
