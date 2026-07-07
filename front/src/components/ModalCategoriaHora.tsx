import { X } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { criarCategoriaHora } from "../services/categoriaHoraService";
import type { CategoriaHora } from "../services/horasService";
import LoadingButton from "./LoadingButton";

interface PropsModalCategoriaHora {
  onClose: () => void;
  onCriada: (categoria: CategoriaHora) => void;
}

const ModalCategoriaHora = ({ onClose, onCriada }: PropsModalCategoriaHora) => {
  const [nome, setNome] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const salvar = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (salvando) {
      return;
    }

    if (!nome.trim()) {
      setErro("Informe o nome da categoria.");
      return;
    }

    try {
      setSalvando(true);
      const categoria = await criarCategoriaHora({ nome: nome.trim() });
      onCriada(categoria);
      toast.success("Categoria criada");
      onClose();
    } catch {
      toast.error("Erro ao criar categoria");
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/55 p-3 backdrop-blur-sm">
      <form
        onSubmit={(event) => void salvar(event)}
        className="max-h-[calc(100svh-1.5rem)] w-full max-w-xs overflow-y-auto rounded-lg border border-slate-600/70 bg-[#1b2435] p-4 text-left shadow-2xl shadow-black/50"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-purple-200">
              Categoria
            </p>
            <h2 className="mt-1.5 text-lg font-bold text-white">Nova categoria</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-md text-slate-300 transition hover:bg-white/5 hover:text-white"
            aria-label="Fechar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <label htmlFor="nova-categoria" className="mt-4 block text-sm font-medium text-slate-300">
          Nome
        </label>
        <input
          id="nova-categoria"
          value={nome}
          onChange={(event) => {
            setNome(event.target.value);
            setErro(null);
          }}
          placeholder="Ex: Suporte"
          className={`mt-2 w-full rounded-md border bg-[#0b1220] px-3 py-2.5 text-sm text-slate-100 outline-none transition focus:ring-3 ${
            erro
              ? "border-rose-400/70 focus:border-rose-300 focus:ring-rose-400/15"
              : "border-slate-600/70 focus:border-purple-300 focus:ring-purple-400/15"
          }`}
        />
        {erro ? <p className="mt-2 text-xs font-medium text-rose-200">{erro}</p> : null}

        <div className="mt-5 flex justify-end gap-3">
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
            className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-purple-300 px-5 text-sm font-semibold text-[#241333] transition hover:bg-purple-200"
          >
            Criar
          </LoadingButton>
        </div>
      </form>
    </div>
  );
};

export default ModalCategoriaHora;
