import type { ResumoProjetoRelatorio } from "../services/relatorioService";
import { formatarMoeda } from "../utils/formatar";

interface GraficoHorasProjetoProps {
  resumos: ResumoProjetoRelatorio[];
}

const formatarHM = (minutos: number) => {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  return `${h}h${m > 0 ? ` ${m}min` : ""}`;
};

const CORES = [
  "#9333ea",
  "#a855f7",
  "#7c3aed",
  "#6d28d9",
  "#8b5cf6",
  "#c084fc",
  "#7e22ce",
  "#4c1d95",
];

const GraficoHorasProjeto = ({ resumos }: GraficoHorasProjetoProps) => {
  const comAtividade = resumos.filter((r) => r.totalMinutos > 0);
  const maxMinutos = Math.max(...comAtividade.map((r) => r.totalMinutos), 1);

  if (comAtividade.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
        <svg className="h-10 w-10 text-gray-700" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M3 3v18h18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M7 16l4-4 4 4 4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <p className="text-sm text-gray-500">Nenhum registro encontrado no período</p>
      </div>
    );
  }

  const ordenados = [...comAtividade].sort((a, b) => b.totalMinutos - a.totalMinutos);

  return (
    <div className="space-y-3">
      {ordenados.map((resumo, index) => {
        const pct = Math.round((resumo.totalMinutos / maxMinutos) * 100);
        const cor = CORES[index % CORES.length];

        return (
          <div key={String(resumo.projeto.id)} className="group">
            {/* Label + valores */}
            <div className="mb-1.5 flex items-center justify-between gap-3">
              <span
                className="truncate text-sm font-medium text-gray-200"
                title={resumo.projeto.nome}
              >
                {resumo.projeto.nome}
              </span>
              <div className="flex shrink-0 items-center gap-3 text-right">
                <span className="text-xs text-gray-500">
                  {formatarHM(resumo.totalMinutos)}
                </span>
                <span className="text-xs font-semibold text-gray-300">
                  {formatarMoeda(resumo.totalValor)}
                </span>
              </div>
            </div>

            {/* Barra */}
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-900/80">
              <div
                className="h-full rounded-full transition-all duration-700 ease-out"
                style={{
                  width: `${pct}%`,
                  backgroundColor: cor,
                  boxShadow: `0 0 8px ${cor}55`,
                }}
                role="meter"
                aria-valuenow={resumo.totalMinutos}
                aria-valuemin={0}
                aria-valuemax={maxMinutos}
                aria-label={`${resumo.projeto.nome}: ${formatarHM(resumo.totalMinutos)}`}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default GraficoHorasProjeto;
