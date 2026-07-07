import { useState } from "react";
import toast from "react-hot-toast";
import FiltroRelatorioForm from "../components/FiltroRelatorio";
import CardResumoRelatorio from "../components/CardResumoRelatorio";
import GraficoHorasProjeto from "../components/GraficoHorasProjeto";
import TabelaRegistrosRelatorio from "../components/TabelaRegistrosRelatorio";
import {
  gerarRelatorio,
  type FiltroRelatorio as TFiltroRelatorio,
  type ResultadoRelatorio,
} from "../services/relatorioService";
import { formatarDataCurta } from "../utils/formatar";

const Relatorios = () => {
  const [carregando, setCarregando] = useState(false);
  const [resultado, setResultado] = useState<ResultadoRelatorio | null>(null);
  const [filtroAtual, setFiltroAtual] = useState<TFiltroRelatorio | null>(null);

  const handleGerar = async (filtro: TFiltroRelatorio) => {
    if (carregando) {
      return;
    }

    try {
      setCarregando(true);
      setFiltroAtual(filtro);
      const dados = await gerarRelatorio(filtro);
      setResultado(dados);

      if (dados.quantidadeRegistros === 0) {
        toast("Nenhum registro encontrado no período selecionado.", { icon: "📋" });
      } else {
        toast.success("Relatório gerado com sucesso!");
      }
    } catch {
      toast.error("Erro ao gerar o relatório.");
    } finally {
      setCarregando(false);
    }
  };

  const handleImprimir = () => {
    window.print();
  };

  const periodoLabel = filtroAtual
    ? `${formatarDataCurta(filtroAtual.dataInicio)} → ${formatarDataCurta(filtroAtual.dataFim)}`
    : null;

  return (
    <>
      {/* Estilos de impressão */}
      <style>{`
        @media print {
          aside, header, #filtros-relatorio, #btn-imprimir, #btn-gerar-relatorio {
            display: none !important;
          }
          body, #root {
            background: white !important;
            color: black !important;
          }
          .print\\:break-before-page {
            break-before: page;
          }
        }
      `}</style>

      <section className="flex flex-col gap-6">
        {/* Cabeçalho */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-primary-hover">
              Análise
            </p>
            <h1 className="mt-2 text-3xl font-bold text-white">Relatórios</h1>
          </div>

          {resultado && (
            <button
              type="button"
              id="btn-imprimir"
              onClick={handleImprimir}
              className="inline-flex items-center gap-2 rounded-md border border-white/10 px-4 py-2.5 text-sm font-semibold text-gray-200 transition hover:border-primary/40 hover:bg-primary/10 hover:text-white"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M6 14h12v8H6z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Imprimir Relatório
            </button>
          )}
        </div>

        {/* Filtros */}
        <div id="filtros-relatorio">
          <FiltroRelatorioForm onGerar={(f) => void handleGerar(f)} carregando={carregando} />
        </div>

        {/* Resultado */}
        {carregando && (
          <div className="flex flex-col items-center justify-center gap-4 py-20">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            <p className="text-sm text-gray-400">Processando dados...</p>
          </div>
        )}

        {!carregando && resultado && (
          <div className="flex flex-col gap-6 animate-fade-in">
            {/* Título do período */}
            <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-gray-500">
                  Período analisado
                </p>
                <p className="mt-1 text-base font-semibold text-gray-200">{periodoLabel}</p>
              </div>
              <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                {resultado.quantidadeRegistros}{" "}
                {resultado.quantidadeRegistros === 1 ? "registro" : "registros"}
              </span>
            </div>

            {/* Cards KPI */}
            <CardResumoRelatorio
              totalMinutos={resultado.totalMinutos}
              totalValor={resultado.totalValor}
              quantidadeRegistros={resultado.quantidadeRegistros}
              quantidadeProjetos={resultado.quantidadeProjetos}
            />

            {/* Gráfico */}
            {resultado.resumosPorProjeto.length > 0 && (
              <div className="rounded-xl border border-border-dark bg-card-dark p-5 shadow-xl shadow-black/20 backdrop-blur">
                <h2 className="mb-5 text-base font-semibold text-white">
                  Horas por Projeto
                </h2>
                <GraficoHorasProjeto resumos={resultado.resumosPorProjeto} />
              </div>
            )}

            {/* Tabela de registros */}
            <div className="overflow-hidden rounded-xl border border-border-dark bg-card-dark shadow-xl shadow-black/20 backdrop-blur">
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                <h2 className="text-base font-semibold text-white">
                  Registros Detalhados
                </h2>
                <span className="text-xs text-gray-500">
                  {resultado.quantidadeRegistros}{" "}
                  {resultado.quantidadeRegistros === 1 ? "entrada" : "entradas"}
                </span>
              </div>
              <TabelaRegistrosRelatorio resumos={resultado.resumosPorProjeto} />
            </div>
          </div>
        )}

        {/* Estado vazio inicial */}
        {!carregando && !resultado && (
          <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-white/10 py-20 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary-hover">
              <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M3 3v18h18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                <path d="M7 14l4-5 4 4 4-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div>
              <p className="text-base font-semibold text-gray-200">Nenhum relatório gerado</p>
              <p className="mt-1 text-sm text-gray-500">
                Selecione os filtros acima e clique em "Gerar Relatório".
              </p>
            </div>
          </div>
        )}
      </section>
    </>
  );
};

export default Relatorios;
