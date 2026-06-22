import { useEffect, useState } from "react";
import type { Cliente } from "../services/clienteService";
import type { Projeto } from "../services/projetoService";
import {
  buscarClientesParaFiltro,
  buscarProjetosPorCliente,
  buscarProjetosParaFiltro,
} from "../services/relatorioService";
import type {
  FiltroRelatorio as DadosFiltroRelatorio,
  TipoFiltroRelatorio,
} from "../utils/relatorio";
import { gerarPeriodosMes } from "../utils/relatorio";

interface FiltroRelatorioProps {
  onGerar: (filtro: DadosFiltroRelatorio) => void;
  carregando?: boolean;
}

type ModoPeriodo = "mes_atual" | "mes_anterior" | "personalizado";

const periodos = gerarPeriodosMes();

const FiltroRelatorio = ({ onGerar, carregando = false }: FiltroRelatorioProps) => {
  const [tipo, setTipo] = useState<TipoFiltroRelatorio>("cliente");
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [projetos, setProjetos] = useState<Projeto[]>([]);
  const [clienteId, setClienteId] = useState<string>("");
  const [projetoId, setProjetoId] = useState<string>("");
  const [modoPeriodo, setModoPeriodo] = useState<ModoPeriodo>("mes_atual");
  const [dataInicio, setDataInicio] = useState(periodos[0].dataInicio);
  const [dataFim, setDataFim] = useState(periodos[0].dataFim);
  const [carregandoDados, setCarregandoDados] = useState(true);

  useEffect(() => {
    let ativo = true;
    void buscarClientesParaFiltro()
      .then((lista) => { if (ativo) setClientes(lista); })
      .finally(() => { if (ativo) setCarregandoDados(false); });
    return () => { ativo = false; };
  }, []);

  useEffect(() => {
    let ativo = true;
    if (tipo === "projeto") {
      void buscarProjetosParaFiltro()
        .then((lista) => { if (ativo) setProjetos(lista); })
        .finally(() => { if (ativo) setCarregandoDados(false); });
    }
    return () => { ativo = false; };
  }, [tipo]);

  useEffect(() => {
    let ativo = true;
    if (tipo === "cliente" && clienteId) {
      void buscarProjetosPorCliente(clienteId)
        .then((lista) => { if (ativo) setProjetos(lista); })
        .finally(() => { if (ativo) setCarregandoDados(false); });
    }
    return () => { ativo = false; };
  }, [clienteId, tipo]);

  const handleTipoCliente = () => {
    setTipo("cliente");
    setProjetoId("");
    setProjetos([]);
    setCarregandoDados(false);
  };

  const handleTipoProjeto = () => {
    setTipo("projeto");
    setClienteId("");
    setCarregandoDados(true);
  };

  const handleClienteChange = (valor: string) => {
    setClienteId(valor);
    setProjetoId("");
    setProjetos([]);
    setCarregandoDados(!!valor);
  };

  const handleModoPeriodo = (modo: ModoPeriodo) => {
    setModoPeriodo(modo);
    if (modo === "mes_atual") {
      setDataInicio(periodos[0].dataInicio);
      setDataFim(periodos[0].dataFim);
    } else if (modo === "mes_anterior") {
      setDataInicio(periodos[1].dataInicio);
      setDataFim(periodos[1].dataFim);
    }
  };

  const handleGerar = () => {
    const filtro: DadosFiltroRelatorio = {
      tipo,
      dataInicio,
      dataFim,
      ...(tipo === "cliente" && clienteId ? { clienteId } : {}),
      ...(tipo === "projeto" && projetoId ? { projetoId } : {}),
    };
    onGerar(filtro);
  };

  const podeGerar =
    (tipo === "cliente" && !!clienteId) ||
    (tipo === "projeto" && !!projetoId);

  const tabBase =
    "flex-1 rounded-md py-2 text-sm font-semibold transition-all duration-200 text-center cursor-pointer";
  const tabAtivo = "bg-primary text-white shadow-lg shadow-primary/20";
  const tabInativo = "text-gray-400 hover:text-gray-200 hover:bg-white/5";

  const chipBase =
    "rounded-md border px-3 py-1.5 text-xs font-semibold transition-all duration-200 cursor-pointer";
  const chipAtivo = "border-primary/60 bg-primary/20 text-white";
  const chipInativo = "border-white/10 text-gray-400 hover:border-white/20 hover:text-gray-200";

  return (
    <div className="rounded-xl border border-border-dark bg-card-dark p-5 shadow-xl shadow-black/20 backdrop-blur">
      <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-primary-hover">
        Filtros
      </p>

      {/* Tipo de relatório */}
      <div className="mb-5">
        <label className="mb-2 block text-xs font-medium text-gray-400">
          Tipo de relatório
        </label>
        <div className="flex gap-1 rounded-lg border border-border-dark bg-slate-900/60 p-1">
          <button
            type="button"
            id="filtro-tipo-cliente"
            className={`${tabBase} ${tipo === "cliente" ? tabAtivo : tabInativo}`}
            onClick={handleTipoCliente}
          >
            Por Cliente
          </button>
          <button
            type="button"
            id="filtro-tipo-projeto"
            className={`${tabBase} ${tipo === "projeto" ? tabAtivo : tabInativo}`}
            onClick={handleTipoProjeto}
          >
            Por Projeto
          </button>
        </div>
      </div>

      {/* Seleção de cliente ou projeto */}
      <div className="mb-5 grid gap-4 md:grid-cols-2">
        {tipo === "cliente" ? (
          <div>
            <label htmlFor="filtro-cliente" className="mb-2 block text-xs font-medium text-gray-400">
              Cliente
            </label>
            <select
              id="filtro-cliente"
              value={clienteId}
              onChange={(e) => handleClienteChange(e.target.value)}
              disabled={carregandoDados}
              className="w-full rounded-md border border-border-dark bg-slate-900/80 px-3 py-2.5 text-sm text-gray-100 outline-none transition focus:border-primary/50 focus:ring-1 focus:ring-primary/30 disabled:opacity-50"
            >
              <option value="">Selecione um cliente...</option>
              {clientes.map((c) => (
                <option key={String(c.id ?? c.cnpj)} value={String(c.id ?? c.cnpj)}>
                  {c.nome}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div>
            <label htmlFor="filtro-projeto" className="mb-2 block text-xs font-medium text-gray-400">
              Projeto
            </label>
            <select
              id="filtro-projeto"
              value={projetoId}
              onChange={(e) => setProjetoId(e.target.value)}
              disabled={carregandoDados}
              className="w-full rounded-md border border-border-dark bg-slate-900/80 px-3 py-2.5 text-sm text-gray-100 outline-none transition focus:border-primary/50 focus:ring-1 focus:ring-primary/30 disabled:opacity-50"
            >
              <option value="">Selecione um projeto...</option>
              {projetos.map((p) => (
                <option key={String(p.id)} value={String(p.id)}>
                  {p.nome}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Projetos do cliente (info) */}
        {tipo === "cliente" && clienteId && projetos.length > 0 && (
          <div className="flex items-end">
            <p className="text-xs text-gray-500">
              <span className="font-semibold text-gray-300">{projetos.length}</span>{" "}
              {projetos.length === 1 ? "projeto encontrado" : "projetos encontrados"} para este cliente
            </p>
          </div>
        )}
      </div>

      {/* Período */}
      <div className="mb-6">
        <label className="mb-2 block text-xs font-medium text-gray-400">
          Período
        </label>
        <div className="mb-3 flex flex-wrap gap-2">
          {(["mes_atual", "mes_anterior", "personalizado"] as ModoPeriodo[]).map((modo) => (
            <button
              key={modo}
              type="button"
              id={`filtro-periodo-${modo}`}
              className={`${chipBase} ${modoPeriodo === modo ? chipAtivo : chipInativo}`}
              onClick={() => handleModoPeriodo(modo)}
            >
              {modo === "mes_atual" ? "Mês atual" : modo === "mes_anterior" ? "Mês anterior" : "Personalizado"}
            </button>
          ))}
        </div>

        {modoPeriodo === "personalizado" && (
          <div className="grid gap-3 md:grid-cols-2">
            <div>
              <label htmlFor="filtro-data-inicio" className="mb-1.5 block text-xs text-gray-500">
                De
              </label>
              <input
                type="date"
                id="filtro-data-inicio"
                value={dataInicio}
                onChange={(e) => setDataInicio(e.target.value)}
                className="w-full rounded-md border border-border-dark bg-slate-900/80 px-3 py-2.5 text-sm text-gray-100 outline-none transition focus:border-primary/50 focus:ring-1 focus:ring-primary/30 [color-scheme:dark]"
              />
            </div>
            <div>
              <label htmlFor="filtro-data-fim" className="mb-1.5 block text-xs text-gray-500">
                Até
              </label>
              <input
                type="date"
                id="filtro-data-fim"
                value={dataFim}
                onChange={(e) => setDataFim(e.target.value)}
                className="w-full rounded-md border border-border-dark bg-slate-900/80 px-3 py-2.5 text-sm text-gray-100 outline-none transition focus:border-primary/50 focus:ring-1 focus:ring-primary/30 [color-scheme:dark]"
              />
            </div>
          </div>
        )}

        {modoPeriodo !== "personalizado" && (
          <p className="text-xs text-gray-500">
            {dataInicio} → {dataFim}
          </p>
        )}
      </div>

      {/* Botão gerar */}
      <button
        type="button"
        id="btn-gerar-relatorio"
        onClick={handleGerar}
        disabled={!podeGerar || carregando}
        className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary/20 transition hover:-translate-y-0.5 hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
      >
        {carregando ? (
          <>
            <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Gerando...
          </>
        ) : (
          <>
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M9 17H7A5 5 0 0 1 7 7h2M15 7h2a5 5 0 0 1 0 10h-2M8 12h8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            Gerar Relatório
          </>
        )}
      </button>
    </div>
  );
};

export default FiltroRelatorio;
