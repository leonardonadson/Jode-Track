import type { ResumoProjetoRelatorio } from "../services/relatorioService";
import { formatarMoeda, formatarDataCurta, formatarHorasDecimais } from "../utils/formatar";

interface TabelaRegistrosRelatorioProps {
  resumos: ResumoProjetoRelatorio[];
}

const formatarDuracao = (minutos: number) => {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
};

const TabelaRegistrosRelatorio = ({ resumos }: TabelaRegistrosRelatorioProps) => {
  // Achatar todos os registros com informações do projeto
  const linhas = resumos.flatMap((resumo) =>
    resumo.registros.map((reg) => ({
      id: String(reg.id),
      projetoNome: resumo.projeto.nome,
      descricao: reg.descricao || "—",
      data: reg.inicio,
      duracaoMinutos: reg.duracao_minutos ?? 0,
    })),
  );

  // Ordenar por data desc
  linhas.sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime());

  if (linhas.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
        <p className="text-sm text-gray-500">Nenhum registro no período selecionado.</p>
      </div>
    );
  }

  const thClass = "px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500";
  const tdClass = "px-4 py-3 text-sm";

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[600px]" id="tabela-registros-relatorio">
        <thead>
          <tr className="border-b border-white/10">
            <th className={thClass}>Projeto</th>
            <th className={thClass}>Descrição</th>
            <th className={thClass}>Data</th>
            <th className={`${thClass} text-right`}>Duração</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {linhas.map((linha) => (
            <tr key={linha.id} className="transition hover:bg-white/[0.02]">
              <td className={`${tdClass} font-medium text-gray-200`}>
                <span className="inline-flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-primary/70 shrink-0" />
                  {linha.projetoNome}
                </span>
              </td>
              <td className={`${tdClass} text-gray-400 max-w-[200px] truncate`} title={linha.descricao}>
                {linha.descricao}
              </td>
              <td className={`${tdClass} text-gray-400 whitespace-nowrap`}>
                {formatarDataCurta(linha.data)}
              </td>
              <td className={`${tdClass} text-right font-mono text-gray-300 whitespace-nowrap`}>
                {formatarHorasDecimais(linha.duracaoMinutos)}{" "}
                <span className="text-xs text-gray-600">
                  ({formatarDuracao(linha.duracaoMinutos)})
                </span>
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t border-white/10">
            <td colSpan={3} className={`${tdClass} font-semibold text-gray-400`}>
              Total
            </td>
            <td className={`${tdClass} text-right font-bold text-white font-mono`}>
              {formatarHorasDecimais(linhas.reduce((acc, l) => acc + l.duracaoMinutos, 0))}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
};

export default TabelaRegistrosRelatorio;
