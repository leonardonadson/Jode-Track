import { ChevronDown, Plus, X } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  pararTimer,
  type CategoriaHora,
  type RegistroHora,
  type TimerAtivo,
} from "../services/horasService";
import {
  formatarDuracaoRelogio,
  formatarHora,
} from "../utils/formatar";
import LoadingButton from "./LoadingButton";
import ModalCategoriaHora from "./ModalCategoriaHora";

interface PropsModalFinalizarRegistro {
  timer: TimerAtivo;
  categorias: CategoriaHora[];
  onClose: () => void;
  onSaved: (registro: RegistroHora) => void;
  onCategoriaCriada: (categoria: CategoriaHora) => void;
}

const ModalFinalizarRegistro = ({
  timer,
  categorias,
  onClose,
  onSaved,
  onCategoriaCriada,
}: PropsModalFinalizarRegistro) => {
  const [descricao, setDescricao] = useState("");
  const [categoriaId, setCategoriaId] = useState(
    categorias[0] ? String(categorias[0].id) : "",
  );
  const [erroDescricao, setErroDescricao] = useState<string | null>(null);
  const [erroCategoria, setErroCategoria] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [categoriaAberta, setCategoriaAberta] = useState(false);
  const [segundosDecorridos, setSegundosDecorridos] = useState(0);
  const [fimAtual, setFimAtual] = useState("");

  useEffect(() => {
    const atualizar = () => {
      const atual = new Date();
      setFimAtual(atual.toISOString());
      setSegundosDecorridos(
        Math.max(0, Math.floor((atual.getTime() - new Date(timer.inicio).getTime()) / 1000)),
      );
    };
    const timeout = window.setTimeout(atualizar, 0);
    const interval = window.setInterval(atualizar, 1000);
    return () => {
      window.clearTimeout(timeout);
      window.clearInterval(interval);
    };
  }, [timer.inicio]);

  const tempoDecorrido = formatarDuracaoRelogio(segundosDecorridos);

  const salvar = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (salvando) {
      return;
    }

    const descricaoInvalida = !descricao.trim();
    const categoriaInvalida = !categoriaId;

    setErroDescricao(descricaoInvalida ? "Descreva o que foi feito." : null);
    setErroCategoria(categoriaInvalida ? "Selecione uma categoria." : null);

    if (descricaoInvalida || categoriaInvalida) {
      return;
    }

    try {
      setSalvando(true);
      const registro = await pararTimer({
        timer_id: timer.id,
        descricao: descricao.trim(),
        categoria_id: categoriaId,
      });
      onSaved(registro);
      toast.success("Registro salvo");
      onClose();
    } catch {
      toast.error("Erro ao finalizar timer");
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
        className="relative max-h-[calc(100svh-1.5rem)] w-full max-w-md overflow-y-auto rounded-lg border border-slate-600/70 bg-[#182136] text-left shadow-2xl shadow-black/50"
      >
        <header className="grid gap-3 px-5 py-4 pr-14 sm:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-purple-200">
              Resumo da Sessão
            </p>
            <h2 className="mt-1.5 text-xl font-bold text-slate-100">Finalizar Registro</h2>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-xs text-slate-300">
              Período: {formatarHora(timer.inicio)} - {formatarHora(fimAtual)}
            </p>
            <p className="mt-1 text-xs text-slate-300">Tempo Decorrido</p>
            <p className="font-mono text-xl font-bold text-purple-200">{tempoDecorrido}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-md text-slate-300 transition hover:bg-white/5 hover:text-white"
            aria-label="Fechar"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="grid gap-4 border-y border-slate-700 px-5 py-4">
          <div>
            <label htmlFor="finalizar-descricao" className="text-sm font-medium text-slate-300">
              O que você fez? *
            </label>
            <textarea
              id="finalizar-descricao"
              rows={3}
              value={descricao}
              onChange={(event) => {
                setDescricao(event.target.value);
                setErroDescricao(null);
              }}
              placeholder="Descreva o que você realizou nesta tarefa..."
              className={`mt-2 w-full resize-none rounded-md border bg-[#071121] px-3 py-2.5 text-sm text-slate-100 outline-none transition focus:ring-3 ${
                erroDescricao
                  ? "border-rose-400/70 focus:border-rose-300 focus:ring-rose-400/15"
                  : "border-slate-600/70 focus:border-purple-300 focus:ring-purple-400/15"
              }`}
            />
            {erroDescricao ? <p className="mt-2 text-xs text-rose-200">{erroDescricao}</p> : null}
          </div>

          <div>
            <label htmlFor="finalizar-categoria" className="text-sm font-medium text-slate-300">
              Categoria
            </label>
            <div className="mt-2 grid grid-cols-[minmax(0,1fr)_40px] gap-2">
              <div className="relative">
                <select
                  id="finalizar-categoria"
                  value={categoriaId}
                  onChange={(event) => {
                    setCategoriaId(event.target.value);
                    setErroCategoria(null);
                  }}
                  className={`w-full appearance-none rounded-md border bg-[#071121] px-3 py-2.5 text-sm text-slate-100 outline-none transition focus:ring-3 ${
                    erroCategoria
                      ? "border-rose-400/70 focus:border-rose-300 focus:ring-rose-400/15"
                      : "border-slate-600/70 focus:border-purple-300 focus:ring-purple-400/15"
                  }`}
                >
                  <option value="">Selecionar categoria</option>
                  {categorias.map((categoria) => (
                    <option key={categoria.id} value={String(categoria.id)}>
                      {categoria.nome}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </div>
              <button
                type="button"
                onClick={() => setCategoriaAberta(true)}
                className="flex h-10 items-center justify-center rounded-md border border-slate-600 bg-slate-700/70 text-slate-100 transition hover:bg-slate-600"
                aria-label="Criar categoria"
              >
                <Plus className="h-5 w-5" />
              </button>
            </div>
            {erroCategoria ? <p className="mt-2 text-xs text-rose-200">{erroCategoria}</p> : null}
          </div>
        </div>

        <footer className="flex flex-col-reverse gap-3 px-5 py-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={salvando}
            className="inline-flex h-9 items-center justify-center rounded-md px-4 text-sm font-semibold text-slate-200 transition hover:bg-white/5 disabled:opacity-60"
          >
            Cancelar
          </button>
          <LoadingButton
            type="submit"
            loading={salvando}
            loadingText="Salvando..."
            className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-purple-300 px-5 text-sm font-semibold text-[#241333] transition hover:bg-purple-200"
          >
            Salvar Registro
          </LoadingButton>
        </footer>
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

export default ModalFinalizarRegistro;
