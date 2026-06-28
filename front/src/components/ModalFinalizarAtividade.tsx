import { X } from "lucide-react";
import { useState } from "react";
import type { DadosFinalizacaoAtividade } from "../services/atividadeService";

interface ModalFinalizarAtividadeProps {
  onFechar: () => void;
  onConfirmar: (dados: DadosFinalizacaoAtividade) => void;
  salvando: boolean;
}

const ModalFinalizarAtividade = ({
  onFechar,
  onConfirmar,
  salvando,
}: ModalFinalizarAtividadeProps) => {
  const [horas, setHoras] = useState("");
  const [descricao, setDescricao] = useState("");

  const handleConfirmarComHoras = () => {
    const min = horas.trim() ? parseInt(horas, 10) * 60 : null;
    onConfirmar({
      horas_trabalhadas_minutos: min,
      descricao_horas: descricao.trim() || null,
    });
  };

  const handleConfirmarSemHoras = () => {
    onConfirmar({});
  };

  const labelClasse = "block text-xs font-semibold uppercase tracking-widest text-slate-400 mb-1.5";
  const inputClasse =
    "w-full rounded-md border border-slate-700 bg-[#172033] px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none transition hover:border-purple-300/40 focus:border-purple-300/60 focus:ring-2 focus:ring-purple-400/15";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#020817]/80 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-modal-finalizar"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onFechar();
      }}
    >
      <div className="w-full max-w-lg rounded-xl border border-slate-700 bg-[#1a2235] shadow-2xl shadow-black/40">
        <div className="flex items-center justify-between border-b border-slate-700 px-6 py-5">
          <div>
            <h2 id="titulo-modal-finalizar" className="text-lg font-bold text-emerald-400">
              Finalizar Atividade
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Deseja registrar horas de trabalho nesta atividade?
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

        <div className="grid gap-5 px-6 py-6">
          <div>
            <label htmlFor="finalizar-horas" className={labelClasse}>
              Horas Trabalhadas (opcional)
            </label>
            <input
              id="finalizar-horas"
              type="number"
              min="0"
              step="1"
              value={horas}
              onChange={(e) => setHoras(e.target.value)}
              placeholder="Ex: 2"
              className={inputClasse}
            />
          </div>

          <div>
            <label htmlFor="finalizar-descricao" className={labelClasse}>
              Descrição do Trabalho (opcional)
            </label>
            <textarea
              id="finalizar-descricao"
              rows={3}
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              placeholder="Descreva o que foi feito..."
              className={`${inputClasse} resize-none`}
            />
          </div>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-slate-700 px-6 py-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={handleConfirmarSemHoras}
            disabled={salvando}
            className="inline-flex h-10 items-center justify-center rounded-md border border-slate-600 px-5 text-sm font-semibold text-slate-300 transition hover:bg-white/5 hover:text-white disabled:opacity-60"
          >
            Apenas Finalizar
          </button>
          <button
            type="button"
            onClick={handleConfirmarComHoras}
            disabled={salvando || (!horas.trim() && !descricao.trim())}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-emerald-500 px-6 text-sm font-semibold text-white shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-400 disabled:opacity-60 disabled:bg-emerald-600"
          >
            {salvando ? "Salvando..." : "Finalizar e Registrar Horas"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalFinalizarAtividade;
