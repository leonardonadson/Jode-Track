import { CalendarDays, ChevronDown, Clock3, X } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { type Atividade, type DadosCadastroAtividade, type DadosAtualizacaoAtividade, type StatusAtividade } from "../services/atividadeService";
import { useAtividadeStore } from "../stores/atividadeStore";
import { useProjetoStore } from "../stores/projetoStore";
import LoadingButton from "./LoadingButton";

interface FormularioAtividadeProps {
  statusInicial?: StatusAtividade;
  atividadeEdicao?: Atividade | null;
  onFechar: () => void;
  onSucesso: () => void;
}

const FormularioAtividade = ({
  statusInicial = "A_FAZER",
  atividadeEdicao = null,
  onFechar,
  onSucesso,
}: FormularioAtividadeProps) => {
  const { adicionarAtividade, editarAtividade } = useAtividadeStore();
  const {
    projetos,
    carregando: carregandoProjetos,
    carregarProjetos,
  } = useProjetoStore();

  const [salvando, setSalvando] = useState(false);
  const [horasConcluidas, setHorasConcluidas] = useState(() => {
    const minutos = atividadeEdicao?.horas_registradas_minutos ?? 0;
    if (minutos <= 0) return "";
    const horas = minutos / 60;
    return Number.isInteger(horas) ? String(horas) : String(Number(horas.toFixed(2)));
  });
  const [erroHoras, setErroHoras] = useState<string | null>(null);

  const [formulario, setFormulario] = useState<DadosCadastroAtividade>({
    nome: atividadeEdicao?.nome || "",
    descricao: atividadeEdicao?.descricao || "",
    projeto_id: atividadeEdicao?.projeto_id || undefined,
    data_entrega: atividadeEdicao?.data_entrega || "",
    status: atividadeEdicao?.status || statusInicial,
  });

  const [erros, setErros] = useState<Partial<Record<keyof DadosCadastroAtividade, string>>>({});

  useEffect(() => {
    void carregarProjetos().catch(() => {
      toast.error("Não foi possível carregar os projetos.");
    });
  }, [carregarProjetos]);

  const atualizar = (
    campo: keyof DadosCadastroAtividade,
    valor: DadosCadastroAtividade[keyof DadosCadastroAtividade],
  ) => {
    setFormulario((prev) => ({ ...prev, [campo]: valor }));
    if (erros[campo]) {
      setErros((prev) => ({ ...prev, [campo]: undefined }));
    }
  };

  const validar = (): boolean => {
    const novosErros: Partial<Record<keyof DadosCadastroAtividade, string>> = {};
    if (!formulario.nome.trim()) {
      novosErros.nome = "O nome é obrigatório.";
    }
    if (!formulario.descricao.trim()) {
      novosErros.descricao = "A descrição é obrigatória.";
    }
    if (atividadeEdicao?.status === "FEITO" && horasConcluidas.trim()) {
      const horas = Number(horasConcluidas);
      if (!Number.isFinite(horas) || horas < 0) {
        setErroHoras("Informe uma quantidade de horas válida.");
        setErros(novosErros);
        return false;
      }
      if (horas > 0 && !formulario.projeto_id) {
        setErroHoras("Vincule a atividade a um projeto para registrar horas.");
        setErros(novosErros);
        return false;
      }
    }
    setErroHoras(null);
    setErros(novosErros);
    return Object.keys(novosErros).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (salvando) return;
    if (!validar()) return;

    try {
      setSalvando(true);
      const dadosBase = {
        ...formulario,
        projeto_id: formulario.projeto_id || undefined,
        data_entrega: formulario.data_entrega || undefined,
      };

      if (atividadeEdicao) {
        const dadosPayload: DadosAtualizacaoAtividade = { ...dadosBase };
        if (atividadeEdicao.status === "FEITO") {
          const horas = horasConcluidas.trim() ? Number(horasConcluidas) : 0;
          dadosPayload.horas_registradas_minutos = Math.round(horas * 60);
        }
        await editarAtividade(atividadeEdicao.id, dadosPayload);
        toast.success("Atividade atualizada com sucesso!");
      } else {
        await adicionarAtividade(dadosBase);
        toast.success("Atividade criada com sucesso!");
      }
      onSucesso();
    } catch {
      toast.error(atividadeEdicao ? "Erro ao atualizar a atividade." : "Erro ao criar a atividade.");
    } finally {
      setSalvando(false);
    }
  };

  const labelClasse = "block text-xs font-semibold uppercase tracking-widest text-slate-400 mb-1.5";
  const inputClasse =
    "w-full rounded-md border border-slate-700 bg-[#172033] px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none transition hover:border-purple-300/40 focus:border-purple-300/60 focus:ring-2 focus:ring-purple-400/15";
  const inputErroClasse = "border-rose-500/60 focus:border-rose-400 focus:ring-rose-400/15";
  const exibirHorasConcluidas = atividadeEdicao?.status === "FEITO";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#020817]/80 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-modal-atividade"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onFechar();
      }}
    >
      <div className="w-full max-w-lg rounded-xl border border-slate-700 bg-[#1a2235] shadow-2xl shadow-black/40">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-700 px-6 py-5">
          <div>
            <h2
              id="titulo-modal-atividade"
              className="text-lg font-bold text-white"
            >
              {atividadeEdicao ? "Editar Atividade" : "Nova Atividade"}
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              {atividadeEdicao ? "Atualize os detalhes da tarefa" : "Adicione uma nova tarefa ao quadro"}
            </p>
          </div>
          <button
            type="button"
            onClick={onFechar}
            aria-label="Fechar modal"
            className="flex h-8 w-8 items-center justify-center rounded-md text-slate-400 transition hover:bg-white/5 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={(e) => void handleSubmit(e)} noValidate>
          <div className="grid gap-5 px-6 py-6">
            {/* Nome */}
            <div>
              <label htmlFor="atividade-nome" className={labelClasse}>
                Nome da atividade <span className="text-rose-400">*</span>
              </label>
              <input
                id="atividade-nome"
                type="text"
                value={formulario.nome}
                onChange={(e) => atualizar("nome", e.target.value)}
                placeholder="Ex: Implementar autenticação"
                className={`${inputClasse} ${erros.nome ? inputErroClasse : ""}`}
              />
              {erros.nome && (
                <p className="mt-1.5 text-xs text-rose-400">{erros.nome}</p>
              )}
            </div>

            {/* Descrição */}
            <div>
              <label htmlFor="atividade-descricao" className={labelClasse}>
                Descrição <span className="text-rose-400">*</span>
              </label>
              <textarea
                id="atividade-descricao"
                rows={3}
                value={formulario.descricao}
                onChange={(e) => atualizar("descricao", e.target.value)}
                placeholder="Descreva o que precisa ser feito..."
                className={`${inputClasse} resize-none ${erros.descricao ? inputErroClasse : ""}`}
              />
              {erros.descricao && (
                <p className="mt-1.5 text-xs text-rose-400">{erros.descricao}</p>
              )}
            </div>

            {/* Projeto */}
            <div>
              <label htmlFor="atividade-projeto" className={labelClasse}>
                Projeto
              </label>
              <div className="relative">
                <select
                  id="atividade-projeto"
                  value={formulario.projeto_id ? String(formulario.projeto_id) : ""}
                  onChange={(e) => atualizar("projeto_id", e.target.value ? Number(e.target.value) : undefined)}
                  disabled={carregandoProjetos && projetos.length === 0}
                  className={`${inputClasse} appearance-none pr-9 ${erros.projeto_id ? inputErroClasse : ""} disabled:opacity-50`}
                >
                  <option value="">
                    {carregandoProjetos && projetos.length === 0
                      ? "Carregando projetos..."
                      : "Sem projeto (opcional)"}
                  </option>
                  {projetos.map((projeto) => (
                    <option key={String(projeto.id)} value={String(projeto.id)}>
                      {projeto.nome}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </div>
              {erros.projeto_id && (
                <p className="mt-1.5 text-xs text-rose-400">{erros.projeto_id}</p>
              )}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              {/* Status (desativado na edição, deve usar drag&drop) */}
              <div>
                <label htmlFor="atividade-status" className={labelClasse}>
                  Status
                </label>
                <div className="relative">
                  <select
                    id="atividade-status"
                    value={formulario.status}
                    onChange={(e) => atualizar("status", e.target.value as StatusAtividade)}
                    disabled={!!atividadeEdicao}
                    className={`${inputClasse} appearance-none pr-9 disabled:opacity-50`}
                  >
                    <option value="A_FAZER">A Fazer</option>
                    <option value="FAZENDO">Fazendo</option>
                    <option value="FEITO">Feito</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                </div>
              </div>

              {/* Data de entrega */}
              <div>
                <label htmlFor="atividade-data-entrega" className={labelClasse}>
                  Data de entrega
                </label>
                <div className="relative">
                  <CalendarDays className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="atividade-data-entrega"
                    type="date"
                    value={formulario.data_entrega ?? ""}
                    onChange={(e) => atualizar("data_entrega", e.target.value)}
                    className={`${inputClasse} pl-10`}
                  />
                </div>
              </div>
            </div>

            {exibirHorasConcluidas && (
              <div>
                <label htmlFor="atividade-horas-concluidas" className={labelClasse}>
                  Horas concluídas
                </label>
                <div className="relative">
                  <Clock3 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-300" />
                  <input
                    id="atividade-horas-concluidas"
                    type="number"
                    min="0"
                    step="0.25"
                    value={horasConcluidas}
                    onChange={(e) => {
                      setHorasConcluidas(e.target.value);
                      if (erroHoras) setErroHoras(null);
                    }}
                    placeholder="Ex: 2.5"
                    className={`${inputClasse} pl-10 ${erroHoras ? inputErroClasse : ""}`}
                  />
                </div>
                {erroHoras ? (
                  <p className="mt-1.5 text-xs text-rose-400">{erroHoras}</p>
                ) : (
                  <p className="mt-1.5 text-xs text-slate-500">
                    Este valor atualiza o registro de horas vinculado no projeto.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex flex-col-reverse gap-3 border-t border-slate-700 px-6 py-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onFechar}
              disabled={salvando}
              className="inline-flex h-10 items-center justify-center rounded-md border border-slate-600 px-5 text-sm font-semibold text-slate-200 transition hover:bg-white/5 disabled:opacity-60"
            >
              Cancelar
            </button>
            <LoadingButton
              type="submit"
              loading={salvando}
              loadingText="Salvando..."
              className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-purple-500 px-6 text-sm font-semibold text-white shadow-lg shadow-purple-500/25 transition hover:bg-purple-400"
            >
              {atividadeEdicao ? "Salvar alterações" : "Criar atividade"}
            </LoadingButton>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FormularioAtividade;
