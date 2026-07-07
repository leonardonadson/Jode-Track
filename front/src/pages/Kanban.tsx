import {
  DragDropContext,
  Droppable,
  Draggable,
  type DropResult,
} from "@hello-pangea/dnd";
import {
  CalendarDays,
  CheckCircle2,
  CircleDashed,
  CirclePlay,
  Clock3,
  Plus,
  Trash2,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import FormularioAtividade from "../components/FormularioAtividade";
import { InlineLoading } from "../components/LoadingStates";
import ModalFinalizarAtividade from "../components/ModalFinalizarAtividade";
import { type Atividade, type StatusAtividade, type DadosFinalizacaoAtividade } from "../services/atividadeService";
import { useAtividadeStore } from "../stores/atividadeStore";
import { useProjetoStore } from "../stores/projetoStore";
import { formatarDuracaoMinutos } from "../utils/formatar";

type ColunasKanban = Record<StatusAtividade, Atividade[]>;

interface ConfigColuna {
  titulo: string;
  Icone: typeof CircleDashed;
  cor: string;
  corFundo: string;
  corBorda: string;
  corContador: string;
}

const CONFIG_COLUNAS: Record<StatusAtividade, ConfigColuna> = {
  A_FAZER: {
    titulo: "A Fazer",
    Icone: CircleDashed,
    cor: "text-slate-300",
    corFundo: "bg-slate-800/60",
    corBorda: "border-slate-600/60",
    corContador: "bg-slate-700 text-slate-300",
  },
  FAZENDO: {
    titulo: "Fazendo",
    Icone: CirclePlay,
    cor: "text-blue-300",
    corFundo: "bg-blue-950/40",
    corBorda: "border-blue-700/40",
    corContador: "bg-blue-900/60 text-blue-300",
  },
  FEITO: {
    titulo: "Feito",
    Icone: CheckCircle2,
    cor: "text-emerald-300",
    corFundo: "bg-emerald-950/40",
    corBorda: "border-emerald-700/40",
    corContador: "bg-emerald-900/60 text-emerald-300",
  },
};

const ORDEM_COLUNAS: StatusAtividade[] = ["A_FAZER", "FAZENDO", "FEITO"];

const formatarData = (dataIso: string) => {
  const [ano, mes, dia] = dataIso.split("-");
  return `${dia}/${mes}/${ano}`;
};

const dataEstaVencida = (dataIso: string) => {
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const data = new Date(`${dataIso}T00:00:00`);
  return data < hoje;
};

const CardAtividade = ({
  atividade,
  index,
  nomeProjeto,
  onRemover,
  onEditar,
  removendo,
}: {
  atividade: Atividade;
  index: number;
  nomeProjeto: string;
  onRemover: (id: number) => void;
  onEditar: (atividade: Atividade) => void;
  removendo: boolean;
}) => {
  const [confirmando, setConfirmando] = useState(false);

  const handleRemover = () => {
    if (!confirmando) {
      setConfirmando(true);
      setTimeout(() => setConfirmando(false), 2500);
      return;
    }
    if (removendo) {
      return;
    }
    onRemover(atividade.id);
  };

  const vencida =
    atividade.data_entrega &&
    atividade.status !== "FEITO" &&
    dataEstaVencida(atividade.data_entrega);
  const minutosRegistrados = atividade.horas_registradas_minutos ?? 0;

  return (
    <Draggable draggableId={String(atividade.id)} index={index}>
      {(provided, snapshot) => (
        <article
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={(e) => {
            // Ignora o clique se for no botão de remover
            if ((e.target as HTMLElement).closest("button")) return;
            onEditar(atividade);
          }}
          className={`group cursor-pointer rounded-lg border bg-[#1e293b] p-4 shadow-md transition-shadow active:cursor-grabbing ${
            snapshot.isDragging
              ? "border-purple-500/60 shadow-xl shadow-purple-900/30 rotate-1 scale-[1.02]"
              : "border-slate-700/60 hover:border-slate-600/80 hover:shadow-lg"
          }`}
        >
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-semibold leading-snug text-white">
                  {atividade.nome}
                </h3>
                <button
                  type="button"
                  onClick={handleRemover}
                  disabled={removendo}
                  aria-label={
                    confirmando
                      ? `Confirmar exclusão de ${atividade.nome}`
                      : `Remover ${atividade.nome}`
                  }
                  title={confirmando ? "Clique novamente para confirmar" : "Remover"}
                  className={`shrink-0 flex h-7 w-7 items-center justify-center rounded-md transition ${
                    confirmando || removendo
                      ? "bg-rose-500/20 text-rose-300"
                      : "text-slate-600 opacity-0 group-hover:opacity-100 hover:bg-rose-500/10 hover:text-rose-300"
                  }`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>

              {atividade.descricao && (
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400 line-clamp-2">
                  {atividade.descricao}
                </p>
              )}

              <div className="mt-3 flex flex-wrap items-center gap-2">
                {/* Badge projeto */}
                {atividade.projeto_id && (
                  <span className="inline-flex items-center rounded-full border border-purple-500/25 bg-purple-500/10 px-2.5 py-0.5 text-xs font-medium text-purple-300">
                    {nomeProjeto}
                  </span>
                )}

                {/* Data de entrega */}
                {atividade.data_entrega && (
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      vencida
                        ? "border border-rose-500/30 bg-rose-500/10 text-rose-300"
                        : "border border-slate-600/50 bg-slate-700/40 text-slate-400"
                    }`}
                  >
                    <CalendarDays className="h-3 w-3" />
                    {formatarData(atividade.data_entrega)}
                    {vencida && " · Vencida"}
                  </span>
                )}

                {atividade.status === "FEITO" && minutosRegistrados > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                    <Clock3 className="h-3 w-3" />
                    {formatarDuracaoMinutos(minutosRegistrados)}
                  </span>
                )}
              </div>
            </div>
          </div>
        </article>
      )}
    </Draggable>
  );
};

const Kanban = () => {
  const {
    atividades,
    carregando,
    atualizando,
    carregarAtividades,
    moverAtividade,
    concluirAtividade,
    removerAtividade,
  } =
    useAtividadeStore();
  const {
    projetos,
    carregando: carregandoProjetos,
    atualizando: atualizandoProjetos,
    carregarProjetos,
  } = useProjetoStore();

  const [modalAberto, setModalAberto] = useState(false);
  const [statusParaNovo, setStatusParaNovo] = useState<StatusAtividade>("A_FAZER");
  const [atividadeEmEdicao, setAtividadeEmEdicao] = useState<Atividade | null>(null);
  const [removendoAtividadeId, setRemovendoAtividadeId] = useState<number | null>(null);

  const [atividadeParaFinalizar, setAtividadeParaFinalizar] = useState<{ id: number; origem: StatusAtividade } | null>(null);
  const [salvandoFinalizacao, setSalvandoFinalizacao] = useState(false);

  const [filtroProjetoId, setFiltroProjetoId] = useState<number | undefined>(undefined);

  const carregarDados = useCallback(async () => {
    try {
      await Promise.all([
        carregarAtividades(filtroProjetoId),
        carregarProjetos(),
      ]);
    } catch {
      toast.error("Não foi possível atualizar os dados do quadro.");
    }
  }, [carregarAtividades, carregarProjetos, filtroProjetoId]);

  useEffect(() => {
    queueMicrotask(() => {
      void carregarDados();
    });
  }, [carregarDados]);

  const colunas: ColunasKanban = {
    A_FAZER: atividades.filter((a) => a.status === "A_FAZER"),
    FAZENDO: atividades.filter((a) => a.status === "FAZENDO"),
    FEITO: atividades.filter((a) => a.status === "FEITO"),
  };

  const obterNomeProjeto = (projetoId: number | null | undefined) => {
    if (!projetoId) return "";
    const projeto = projetos.find((p) => p.id === projetoId);
    return projeto?.nome ?? `Projeto #${projetoId}`;
  };

  const abrirModalNovo = (status: StatusAtividade = "A_FAZER") => {
    setAtividadeEmEdicao(null);
    setStatusParaNovo(status);
    setModalAberto(true);
  };

  const abrirModalEdicao = (atividade: Atividade) => {
    setAtividadeEmEdicao(atividade);
    setModalAberto(true);
  };

  const fecharModal = () => {
    setModalAberto(false);
    setAtividadeEmEdicao(null);
  };

  const handleDragEnd = (result: DropResult) => {
    const { source, destination, draggableId } = result;

    if (!destination) return;
    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    ) {
      return;
    }

    const novoStatus = destination.droppableId as StatusAtividade;
    const idNum = Number(draggableId);

    // Se estiver movendo para FEITO, registra horas apenas quando a atividade tem projeto.
    if (novoStatus === "FEITO") {
      const atividade = atividades.find((item) => item.id === idNum);
      if (!atividade?.projeto_id) {
        void concluirAtividade(idNum, {})
          .then(() => toast.success("Atividade finalizada sem registro de horas."))
          .catch(() => toast.error("Erro ao finalizar a atividade."));
        return;
      }

      setAtividadeParaFinalizar({ id: idNum, origem: source.droppableId as StatusAtividade });
      return;
    }

    void moverAtividade(idNum, novoStatus).catch(() => {
      toast.error("Erro ao mover a atividade.");
    });
  };

  const confirmarFinalizacao = async (dados: DadosFinalizacaoAtividade) => {
    if (!atividadeParaFinalizar) return;
    try {
      setSalvandoFinalizacao(true);
      await concluirAtividade(atividadeParaFinalizar.id, dados);
      toast.success("Atividade finalizada!");
      setAtividadeParaFinalizar(null);
    } catch {
      toast.error("Erro ao finalizar a atividade.");
      // Se falhar e precisarmos reverter UI (embora o drop já não tenha acontecido efetivamente)
      // O estado visual do DND reverte automaticamente se não atualizarmos o react state sync de forma que mude a lista, 
      // mas como o estado não mudou no zustand (não chamamos moverAtividade otimista pro FEITO), o card volta pro lugar!
    } finally {
      setSalvandoFinalizacao(false);
    }
  };

  const handleRemover = async (id: number) => {
    if (removendoAtividadeId === id) {
      return;
    }

    try {
      setRemovendoAtividadeId(id);
      await removerAtividade(id);
      toast.success("Atividade removida.");
    } catch {
      toast.error("Erro ao remover a atividade.");
    } finally {
      setRemovendoAtividadeId(null);
    }
  };

  const totalAtividades = atividades.length;
  const totalFeitas = colunas.FEITO.length;
  const percentualConcluido =
    totalAtividades > 0 ? Math.round((totalFeitas / totalAtividades) * 100) : 0;

  return (
    <section className="flex flex-col gap-8">
      {/* Header */}
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Atividades</h1>
          <p className="mt-2 text-base text-slate-400">
            Gerencie suas tarefas com o quadro Kanban.
          </p>
          {atualizando || atualizandoProjetos ? (
            <div className="mt-3">
              <InlineLoading />
            </div>
          ) : null}
        </div>

        <div className="flex items-center gap-4">
          <select
            value={filtroProjetoId ?? ""}
            onChange={(e) => setFiltroProjetoId(e.target.value ? Number(e.target.value) : undefined)}
            disabled={carregandoProjetos && projetos.length === 0}
            className="h-10 rounded-md border border-slate-700 bg-[#1e293b] px-3 py-2 text-sm text-slate-100 outline-none transition focus:border-purple-500"
          >
            <option value="">
              {carregandoProjetos && projetos.length === 0 ? "Carregando projetos..." : "Todos os Projetos"}
            </option>
            {projetos.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nome}
              </option>
            ))}
          </select>
          <button
            type="button"
            id="btn-nova-atividade"
            onClick={() => abrirModalNovo("A_FAZER")}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-purple-500 px-5 text-sm font-semibold text-white shadow-lg shadow-purple-500/25 transition hover:bg-purple-400"
          >
            <Plus className="h-4 w-4" />
            Nova Atividade
          </button>
        </div>
      </div>

      {/* Métricas */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-700 bg-[#202b3f] p-5 shadow-xl shadow-black/15">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
            Total de atividades
          </p>
          <p className="mt-3 text-3xl font-bold text-white">{totalAtividades}</p>
        </div>
        <div className="rounded-lg border border-slate-700 bg-[#202b3f] p-5 shadow-xl shadow-black/15">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
            Concluídas
          </p>
          <p className="mt-3 text-3xl font-bold text-emerald-400">{totalFeitas}</p>
        </div>
        <div className="rounded-lg border border-slate-700 bg-[#202b3f] p-5 shadow-xl shadow-black/15">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
            Progresso geral
          </p>
          <p className="mt-3 text-3xl font-bold text-white">{percentualConcluido}%</p>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-700">
            <div
              className="h-full rounded-full bg-purple-500 transition-all duration-500"
              style={{ width: `${percentualConcluido}%` }}
              role="progressbar"
              aria-valuenow={percentualConcluido}
              aria-valuemin={0}
              aria-valuemax={100}
            />
          </div>
        </div>
      </div>

      {/* Quadro Kanban */}
      {carregando && atividades.length === 0 ? (
        <div className="grid gap-5 lg:grid-cols-3">
          {ORDEM_COLUNAS.map((status) => (
            <div
              key={status}
              className="rounded-xl border border-slate-700/60 bg-slate-800/40 p-4"
            >
              <div className="mb-4 h-6 w-24 animate-pulse rounded-md bg-slate-700/80" />
              <div className="grid gap-3">
                {Array.from({ length: 2 }).map((_, i) => (
                  <div key={i} className="h-24 animate-pulse rounded-lg bg-slate-700/60" />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="grid gap-5 lg:grid-cols-3">
            {ORDEM_COLUNAS.map((statusColuna) => {
              const config = CONFIG_COLUNAS[statusColuna];
              const Icone = config.Icone;
              const cards = colunas[statusColuna];

              return (
                <div
                  key={statusColuna}
                  className={`flex flex-col rounded-xl border ${config.corBorda} ${config.corFundo} min-h-[480px]`}
                >
                  {/* Cabeçalho da coluna */}
                  <div className="flex items-center justify-between px-4 py-3.5">
                    <div className="flex items-center gap-2">
                      <Icone className={`h-4 w-4 ${config.cor}`} />
                      <h2 className={`text-sm font-bold ${config.cor}`}>
                        {config.titulo}
                      </h2>
                      <span
                        className={`flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-bold ${config.corContador}`}
                      >
                        {cards.length}
                      </span>
                    </div>
                    <button
                      type="button"
                      id={`btn-adicionar-${statusColuna.toLowerCase()}`}
                      onClick={() => abrirModalNovo(statusColuna)}
                      aria-label={`Adicionar atividade em ${config.titulo}`}
                      title={`Adicionar em ${config.titulo}`}
                      className="flex h-7 w-7 items-center justify-center rounded-md text-slate-500 transition hover:bg-white/5 hover:text-slate-300"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Droppable area */}
                  <Droppable droppableId={statusColuna}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`flex flex-1 flex-col gap-3 p-3 pt-0 transition-colors duration-150 ${
                          snapshot.isDraggingOver
                            ? "rounded-b-xl bg-purple-500/5"
                            : ""
                        }`}
                      >
                        {cards.length === 0 && !snapshot.isDraggingOver && (
                          <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-slate-700/50 py-10 text-center">
                            <p className="text-sm font-medium text-slate-600">
                              Nenhuma atividade
                            </p>
                            <button
                              type="button"
                              onClick={() => abrirModalNovo(statusColuna)}
                              className="mt-1 text-xs font-semibold text-purple-400 transition hover:text-purple-300"
                            >
                              + Adicionar atividade
                            </button>
                          </div>
                        )}

                        {cards.map((atividade, index) => (
                          <CardAtividade
                            key={atividade.id}
                            atividade={atividade}
                            index={index}
                            nomeProjeto={obterNomeProjeto(atividade.projeto_id)}
                            onRemover={handleRemover}
                            onEditar={abrirModalEdicao}
                            removendo={removendoAtividadeId === atividade.id}
                          />
                        ))}

                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </div>
              );
            })}
          </div>
        </DragDropContext>
      )}

      {/* Modal formulário (Novo ou Editar) */}
      {modalAberto && (
        <FormularioAtividade
          statusInicial={statusParaNovo}
          atividadeEdicao={atividadeEmEdicao}
          onFechar={fecharModal}
          onSucesso={() => {
            fecharModal();
          }}
        />
      )}

      {/* Modal Finalizar */}
      {atividadeParaFinalizar && (
        <ModalFinalizarAtividade
          onFechar={() => setAtividadeParaFinalizar(null)}
          onConfirmar={confirmarFinalizacao}
          salvando={salvandoFinalizacao}
        />
      )}
    </section>
  );
};

export default Kanban;
