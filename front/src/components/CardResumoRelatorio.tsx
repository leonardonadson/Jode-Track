import { formatarMoeda } from "../utils/formatar";

interface CardResumoRelatorioProps {
  totalMinutos: number;
  totalValor: number;
  quantidadeRegistros: number;
  quantidadeProjetos: number;
}

const formatarHorasMinutos = (minutos: number): string => {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  return `${h}h ${m > 0 ? `${m}min` : ""}`.trim();
};

const CardResumoRelatorio = ({
  totalMinutos,
  totalValor,
  quantidadeRegistros,
  quantidadeProjetos,
}: CardResumoRelatorioProps) => {
  const cards = [
    {
      id: "card-total-horas",
      label: "Total de Horas",
      valor: formatarHorasMinutos(totalMinutos),
      icone: (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
          <path d="M12 7v5l3 3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
      cor: "text-violet-400",
      bg: "bg-violet-500/10",
      border: "border-violet-500/20",
    },
    {
      id: "card-total-valor",
      label: "Total em Valor",
      valor: formatarMoeda(totalValor),
      icone: (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M12 2v2M12 20v2M6.22 6.22l1.42 1.42M16.36 16.36l1.42 1.42M2 12h2M20 12h2M6.22 17.78l1.42-1.42M16.36 7.64l1.42-1.42" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      ),
      cor: "text-emerald-400",
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/20",
    },
    {
      id: "card-registros",
      label: "Registros de Hora",
      valor: String(quantidadeRegistros),
      icone: (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="9" y="3" width="6" height="4" rx="1" stroke="currentColor" strokeWidth="1.8" />
          <path d="M9 12h6M9 16h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      ),
      cor: "text-sky-400",
      bg: "bg-sky-500/10",
      border: "border-sky-500/20",
    },
    {
      id: "card-projetos",
      label: "Projetos com Atividade",
      valor: String(quantidadeProjetos),
      icone: (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="2" y="7" width="20" height="14" rx="2" stroke="currentColor" strokeWidth="1.8" />
          <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M12 12v4M10 14h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      ),
      cor: "text-amber-400",
      bg: "bg-amber-500/10",
      border: "border-amber-500/20",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.id}
          id={card.id}
          className="rounded-xl border border-border-dark bg-card-dark p-5 shadow-xl shadow-black/20 backdrop-blur"
        >
          <div className="flex items-start justify-between gap-3">
            <div className={`rounded-lg border ${card.border} ${card.bg} p-2.5 ${card.cor}`}>
              {card.icone}
            </div>
          </div>
          <p className="mt-4 text-2xl font-bold text-white">{card.valor}</p>
          <p className="mt-1 text-sm text-gray-500">{card.label}</p>
        </div>
      ))}
    </div>
  );
};

export default CardResumoRelatorio;
