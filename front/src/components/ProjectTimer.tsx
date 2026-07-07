import { Play, SquarePen } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import type { TimerAtivo } from "../services/horasService";
import { useTimerStore } from "../stores/timerStore";
import { formatarDuracaoRelogio } from "../utils/formatar";
import LoadingButton from "./LoadingButton";

interface PropsProjectTimer {
  projetoId: string | number;
  onParar: (timer: TimerAtivo) => void;
  onRegistroManual: () => void;
}

const ProjectTimer = ({ projetoId, onParar, onRegistroManual }: PropsProjectTimer) => {
  const timerAtivo = useTimerStore((state) => state.timerAtivo);
  const carregarTimerAtivo = useTimerStore((state) => state.carregarTimerAtivo);
  const iniciarTimerProjeto = useTimerStore((state) => state.iniciarTimerProjeto);
  const [segundosDecorridos, setSegundosDecorridos] = useState(0);
  const [iniciando, setIniciando] = useState(false);

  useEffect(() => {
    void carregarTimerAtivo();
  }, [carregarTimerAtivo]);

  useEffect(() => {
    if (!timerAtivo) {
      return;
    }

    const atualizar = () => {
      setSegundosDecorridos(
        Math.max(0, Math.floor((Date.now() - new Date(timerAtivo.inicio).getTime()) / 1000)),
      );
    };
    const timeout = window.setTimeout(atualizar, 0);
    const interval = window.setInterval(atualizar, 1000);
    return () => {
      window.clearTimeout(timeout);
      window.clearInterval(interval);
    };
  }, [timerAtivo]);

  const timerDesteProjeto = timerAtivo && String(timerAtivo.projeto_id) === String(projetoId)
    ? timerAtivo
    : null;

  const tempo = timerDesteProjeto ? formatarDuracaoRelogio(segundosDecorridos) : "00:00:00";

  const iniciar = async () => {
    if (iniciando) {
      return;
    }

    if (timerAtivo && !timerDesteProjeto) {
      toast.error("Já existe um timer em execução em outro projeto.");
      return;
    }

    try {
      setIniciando(true);
      await iniciarTimerProjeto(projetoId);
      toast.success("Timer iniciado");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao iniciar timer");
    } finally {
      setIniciando(false);
    }
  };

  return (
    <div className="flex min-h-[460px] flex-col items-center justify-center rounded-lg border border-slate-700 bg-[#202b3f] px-6 py-12 shadow-2xl shadow-black/20">
      <div className={`grid h-56 w-56 place-items-center rounded-full bg-[#081224] shadow-2xl transition ${
        timerDesteProjeto ? "shadow-purple-500/25 ring-4 ring-purple-300/20" : "shadow-black/30"
      }`}>
        <span className="font-mono text-3xl font-bold tracking-wide text-slate-100">{tempo}</span>
      </div>

      <div className="mt-10 flex w-full max-w-md flex-col gap-4 sm:flex-row sm:justify-center">
        {timerDesteProjeto ? (
          <button
            type="button"
            onClick={() => onParar(timerDesteProjeto)}
            className="inline-flex h-16 flex-1 items-center justify-center gap-2 rounded-md bg-rose-500 px-6 text-sm font-bold uppercase tracking-[0.14em] text-white shadow-lg shadow-rose-500/20 transition hover:bg-rose-400"
          >
            <SquarePen className="h-5 w-5" />
            Parar
          </button>
        ) : (
          <LoadingButton
            type="button"
            onClick={() => void iniciar()}
            loading={iniciando}
            loadingText="Iniciando..."
            className="inline-flex h-16 flex-1 items-center justify-center gap-2 rounded-md bg-purple-500 px-6 text-sm font-bold uppercase tracking-[0.14em] text-white shadow-lg shadow-purple-500/25 transition hover:bg-purple-400"
          >
            <Play className="h-5 w-5" />
            Iniciar
          </LoadingButton>
        )}
        <button
          type="button"
          onClick={onRegistroManual}
          className="inline-flex h-16 flex-1 items-center justify-center rounded-md bg-[#121b2e] px-6 text-center text-sm font-bold uppercase tracking-[0.14em] text-slate-200 transition hover:bg-[#17223a]"
        >
          Registrar Manualmente
        </button>
      </div>
    </div>
  );
};

export default ProjectTimer;
