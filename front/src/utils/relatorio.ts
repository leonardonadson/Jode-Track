import type { RegistroHora } from "../services/horasService";
import type { Projeto, TipoContrato } from "../services/projetoService";

// ─── Tipos ────────────────────────────────────────────────────────────────────

export interface PeriodoRelatorio {
  label: string;
  dataInicio: string; // YYYY-MM-DD
  dataFim: string;    // YYYY-MM-DD
}

export type TipoFiltroRelatorio = "cliente" | "projeto";

export interface FiltroRelatorio {
  tipo: TipoFiltroRelatorio;
  clienteId?: string | number;
  projetoId?: string | number;
  dataInicio: string;
  dataFim: string;
}

export interface ResumoProjetoRelatorio {
  projeto: Projeto;
  totalMinutos: number;
  totalValor: number;
  quantidadeRegistros: number;
  registros: RegistroHora[];
}

export interface ResultadoRelatorio {
  totalMinutos: number;
  totalValor: number;
  quantidadeRegistros: number;
  quantidadeProjetos: number;
  resumosPorProjeto: ResumoProjetoRelatorio[];
  dataInicio: string;
  dataFim: string;
}

// ─── Períodos pré-definidos ───────────────────────────────────────────────────

const formatarDataISO = (data: Date): string => {
  return data.toISOString().slice(0, 10);
};

export const gerarPeriodosMes = (): PeriodoRelatorio[] => {
  const hoje = new Date();

  const inicioMesAtual = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
  const fimMesAtual = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0);

  const inicioMesAnterior = new Date(hoje.getFullYear(), hoje.getMonth() - 1, 1);
  const fimMesAnterior = new Date(hoje.getFullYear(), hoje.getMonth(), 0);

  return [
    {
      label: "Mês atual",
      dataInicio: formatarDataISO(inicioMesAtual),
      dataFim: formatarDataISO(fimMesAtual),
    },
    {
      label: "Mês anterior",
      dataInicio: formatarDataISO(inicioMesAnterior),
      dataFim: formatarDataISO(fimMesAnterior),
    },
  ];
};

// ─── Filtragem ────────────────────────────────────────────────────────────────

export const filtrarRegistrosPorPeriodo = (
  registros: RegistroHora[],
  dataInicio: string,
  dataFim: string,
): RegistroHora[] => {
  const inicio = new Date(`${dataInicio}T00:00:00`).getTime();
  const fim = new Date(`${dataFim}T23:59:59`).getTime();

  return registros.filter((r) => {
    const ts = new Date(r.inicio).getTime();
    return ts >= inicio && ts <= fim;
  });
};

// ─── Cálculo de valor ─────────────────────────────────────────────────────────

export const calcularValorProjeto = (
  projeto: Projeto,
  totalMinutos: number,
): number => {
  const tipo: TipoContrato = projeto.tipo_contrato;
  const valor = Number(projeto.valor ?? 0);

  switch (tipo) {
    case "HORA":
      // valor = valor por hora
      return (totalMinutos / 60) * valor;
    case "VALOR_FIXO":
    case "MENSAL":
    default:
      // valor fixo cadastrado no projeto
      return valor;
  }
};

// ─── Consolidação ─────────────────────────────────────────────────────────────

export const consolidarResultado = (
  resumos: ResumoProjetoRelatorio[],
  dataInicio: string,
  dataFim: string,
): ResultadoRelatorio => {
  const totalMinutos = resumos.reduce((acc, r) => acc + r.totalMinutos, 0);
  const totalValor = resumos.reduce((acc, r) => acc + r.totalValor, 0);
  const quantidadeRegistros = resumos.reduce((acc, r) => acc + r.quantidadeRegistros, 0);

  return {
    totalMinutos,
    totalValor,
    quantidadeRegistros,
    quantidadeProjetos: resumos.filter((r) => r.totalMinutos > 0).length,
    resumosPorProjeto: resumos,
    dataInicio,
    dataFim,
  };
};
