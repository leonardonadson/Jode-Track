import { Clock, ExternalLink } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTimerStore } from "../stores/timerStore";
import { formatarDuracaoRelogio } from "../utils/formatar";

const AvisoTimerAtivo = () => {
  const timerAtivo = useTimerStore((state) => state.timerAtivo);
  const carregarTimerAtivo = useTimerStore((state) => state.carregarTimerAtivo);
  const [segundosDecorridos, setSegundosDecorridos] = useState(0);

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

  useEffect(() => {
    if (!timerAtivo) {
      return;
    }

    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "Existe um timer em execução.";
    };

    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [timerAtivo]);

  if (!timerAtivo) {
    return null;
  }

  const tempo = formatarDuracaoRelogio(segundosDecorridos);

  return (
    <div className="fixed bottom-5 right-5 z-40 max-w-sm rounded-lg border border-purple-300/30 bg-[#1e2637]/95 p-4 text-slate-100 shadow-2xl shadow-black/40 backdrop-blur">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-purple-400/15 text-purple-200">
          <Clock className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold">Timer em execução</p>
          <p className="mt-1 text-xs text-slate-400">
            Há um registro aberto há <strong className="font-semibold text-purple-100">{tempo}</strong>.
          </p>
          <Link
            to={`/projetos/${timerAtivo.projeto_id}`}
            className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-purple-200 transition hover:text-white"
          >
            Abrir projeto
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AvisoTimerAtivo;
