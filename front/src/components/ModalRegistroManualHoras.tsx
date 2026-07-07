import { Check, ChevronDown, Clock, Plus, X } from "lucide-react";
import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  atualizarRegistroHora,
  criarRegistroManual,
  type CategoriaHora,
  type RegistroHora,
} from "../services/horasService";
import { formatarDuracaoMinutos } from "../utils/formatar";
import LoadingButton from "./LoadingButton";
import ModalCategoriaHora from "./ModalCategoriaHora";

interface PropsModalRegistroManualHoras {
  projetoId: string | number;
  projetoNome: string;
  categorias: CategoriaHora[];
  registro?: RegistroHora | null;
  onClose: () => void;
  onSaved: (registro: RegistroHora) => void;
  onCategoriaCriada: (categoria: CategoriaHora) => void;
}

interface ErrosFormulario {
  categoria: string | null;
  descricao: string | null;
  periodo: string | null;
}

const pad = (valor: number) => String(valor).padStart(2, "0");

const toDateInput = (valor?: string) => {
  const data = valor ? new Date(valor) : new Date();
  return `${data.getFullYear()}-${pad(data.getMonth() + 1)}-${pad(data.getDate())}`;
};

const toTimeInput = (valor?: string) => {
  if (!valor) {
    return "";
  }
  const data = new Date(valor);
  return `${pad(data.getHours())}:${pad(data.getMinutes())}`;
};

const toIso = (data: string, hora: string) => new Date(`${data}T${hora}:00`).toISOString();

const calcularDuracao = (data: string, inicio: string, fim: string) => {
  if (!data || !inicio || !fim) {
    return 0;
  }
  const inicioMs = new Date(`${data}T${inicio}:00`).getTime();
  const fimMs = new Date(`${data}T${fim}:00`).getTime();
  return Math.max(0, Math.round((fimMs - inicioMs) / 60000));
};

const ModalRegistroManualHoras = ({
  projetoId,
  projetoNome,
  categorias,
  registro,
  onClose,
  onSaved,
  onCategoriaCriada,
}: PropsModalRegistroManualHoras) => {
  const [categoriaId, setCategoriaId] = useState(registro ? String(registro.categoria_id) : "");
  const [data, setData] = useState(toDateInput(registro?.inicio));
  const [inicio, setInicio] = useState(toTimeInput(registro?.inicio));
  const [fim, setFim] = useState(toTimeInput(registro?.fim));
  const [descricao, setDescricao] = useState(registro?.descricao ?? "");
  const [salvando, setSalvando] = useState(false);
  const [categoriaAberta, setCategoriaAberta] = useState(false);
  const [erros, setErros] = useState<ErrosFormulario>({
    categoria: null,
    descricao: null,
    periodo: null,
  });

  const duracao = useMemo(() => calcularDuracao(data, inicio, fim), [data, fim, inicio]);
  const editando = Boolean(registro?.id);

  const validar = () => {
    const proximosErros: ErrosFormulario = {
      categoria: categoriaId ? null : "Selecione uma categoria.",
      descricao: descricao.trim() ? null : "A descrição é obrigatória.",
      periodo: null,
    };

    if (!data || !inicio || !fim) {
      proximosErros.periodo = "Informe data, início e fim.";
    } else if (duracao <= 0) {
      proximosErros.periodo = "O horário de fim deve ser posterior ao início.";
    }

    setErros(proximosErros);
    return !Object.values(proximosErros).some(Boolean);
  };

  const salvar = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (salvando) {
      return;
    }

    if (!validar()) {
      return;
    }

    try {
      setSalvando(true);
      const payload = {
        projeto_id: projetoId,
        categoria_id: categoriaId,
        descricao: descricao.trim(),
        inicio: toIso(data, inicio),
        fim: toIso(data, fim),
      };
      const salvo = editando && registro?.id
        ? await atualizarRegistroHora(registro.id, payload)
        : await criarRegistroManual(payload);

      onSaved(salvo);
      toast.success(editando ? "Registro atualizado" : "Registro salvo");
      onClose();
    } catch {
      toast.error("Erro ao salvar registro");
    } finally {
      setSalvando(false);
    }
  };

  const handleCategoriaCriada = (categoria: CategoriaHora) => {
    onCategoriaCriada(categoria);
    setCategoriaId(String(categoria.id));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#020817]/75 p-3 backdrop-blur-md">
      <form
        onSubmit={(event) => void salvar(event)}
        className="max-h-[calc(100svh-1.5rem)] w-full max-w-lg overflow-y-auto rounded-lg border border-slate-600/70 bg-[#182136] p-4 text-left shadow-2xl shadow-black/50 sm:p-5"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="max-w-[28rem] truncate text-xs font-bold uppercase tracking-[0.14em] text-purple-200">
              Projeto: {projetoNome}
            </p>
            <h2 className="mt-1.5 text-2xl font-bold text-slate-100">Registrar Horas</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-md text-slate-300 transition hover:bg-white/5 hover:text-white"
            aria-label="Fechar modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="grid min-w-0 gap-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
            Categoria
            <div className="relative min-w-0">
              <select
                value={categoriaId}
                onChange={(event) => setCategoriaId(event.target.value)}
                className={`h-9 w-full appearance-none rounded-md border bg-[#111827] px-3 py-2 pr-8 text-sm normal-case tracking-normal text-slate-100 outline-none transition focus:ring-3 ${
                  erros.categoria
                    ? "border-rose-400/70 focus:border-rose-300 focus:ring-rose-400/15"
                    : "border-slate-600/70 focus:border-purple-300 focus:ring-purple-400/15"
                }`}
              >
                <option value="">Selecionar Categoria</option>
                {categorias.map((categoria) => (
                  <option key={categoria.id} value={String(categoria.id)}>
                    {categoria.nome}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            </div>
            {erros.categoria ? <p className="mt-2 text-xs text-rose-200">{erros.categoria}</p> : null}
          </label>

          <label className="grid min-w-0 gap-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
            Data
            <input
              type="date"
              value={data}
              onChange={(event) => setData(event.target.value)}
              className="h-9 rounded-md border border-slate-600/70 bg-[#111827] px-2.5 py-2 text-sm normal-case tracking-normal text-slate-100 outline-none transition focus:border-purple-300 focus:ring-3 focus:ring-purple-400/15"
            />
          </label>

          <label className="grid min-w-0 gap-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
            Início
            <input
              type="time"
              value={inicio}
              onChange={(event) => setInicio(event.target.value)}
              className="h-9 rounded-md border border-slate-600/70 bg-[#111827] px-2.5 py-2 text-sm normal-case tracking-normal text-slate-100 outline-none transition focus:border-purple-300 focus:ring-3 focus:ring-purple-400/15"
            />
          </label>

          <label className="grid min-w-0 gap-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
            Fim
            <input
              type="time"
              value={fim}
              onChange={(event) => setFim(event.target.value)}
              className="h-9 rounded-md border border-slate-600/70 bg-[#111827] px-2.5 py-2 text-sm normal-case tracking-normal text-slate-100 outline-none transition focus:border-purple-300 focus:ring-3 focus:ring-purple-400/15"
            />
          </label>
        </div>
        {erros.periodo ? <p className="mt-2 text-xs text-rose-200">{erros.periodo}</p> : null}

        <div className="mt-3 flex items-center justify-between rounded-md border border-slate-700 bg-[#202b3f] px-3 py-2.5">
          <span className="inline-flex items-center gap-3 text-sm font-medium text-slate-200">
            <Clock className="h-4 w-4 text-purple-200" />
            Duração Total
          </span>
          <strong className="font-mono text-lg text-purple-200">{formatarDuracaoMinutos(duracao)}</strong>
        </div>

        <div className="mt-3">
          <div className="flex items-center justify-between gap-4">
            <label htmlFor="descricao-registro" className="text-sm font-medium text-slate-300">
              Descrição da Tarefa
            </label>
            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
              Obrigatório
            </span>
          </div>
          <textarea
            id="descricao-registro"
            rows={2}
            value={descricao}
            onChange={(event) => setDescricao(event.target.value)}
            placeholder="Descreva as atividades realizadas..."
            className={`mt-2 w-full resize-none rounded-md border bg-[#111827] px-3 py-2 text-sm text-slate-100 outline-none transition focus:ring-3 ${
              erros.descricao
                ? "border-rose-400/70 focus:border-rose-300 focus:ring-rose-400/15"
                : "border-slate-600/70 focus:border-purple-300 focus:ring-purple-400/15"
            }`}
          />
          {erros.descricao ? <p className="mt-2 text-xs text-rose-200">{erros.descricao}</p> : null}
        </div>

        <div className="mt-4 flex flex-col-reverse gap-3 border-t border-slate-700 pt-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => setCategoriaAberta(true)}
            className="mr-auto inline-flex h-9 items-center justify-center gap-2 rounded-md border border-slate-600 px-3.5 text-sm font-semibold text-slate-200 transition hover:bg-white/5"
          >
            <Plus className="h-4 w-4" />
            Categoria
          </button>
          <button
            type="button"
            onClick={onClose}
            disabled={salvando}
            className="inline-flex h-9 items-center justify-center rounded-md border border-slate-600 px-4 text-sm font-semibold text-slate-200 transition hover:bg-white/5 disabled:opacity-60"
          >
            Cancelar
          </button>
          <LoadingButton
            type="submit"
            loading={salvando}
            loadingText="Salvando..."
            className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-purple-300 px-4 text-sm font-semibold text-[#241333] transition hover:bg-purple-200"
          >
            <Check className="h-4 w-4" />
            Salvar Registro
          </LoadingButton>
        </div>
      </form>

      {categoriaAberta ? (
        <ModalCategoriaHora
          onClose={() => setCategoriaAberta(false)}
          onCriada={handleCategoriaCriada}
        />
      ) : null}
    </div>
  );
};

export default ModalRegistroManualHoras;
