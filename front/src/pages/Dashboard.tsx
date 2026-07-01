import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertTriangle, Clock, DollarSign, Sparkles, Briefcase, Users, Activity, BarChart2 } from "lucide-react";
import { useLocation } from "react-router-dom";
import { useActiveUser } from "../stores/activeUser";
import {
  obterChaveCacheResumoDashboard,
  obterResumoDashboard,
  type ResumoDashboard,
} from "../services/dashboardService";
import { getCachedData } from "../utils/requestCache";
import { InlineLoading } from "../components/LoadingStates";

const DATA_INICIO_HISTORICO = "2000-01-01";

const formatarDataConsulta = (data: Date) => {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
};

const Dashboard = () => {
  const location = useLocation();
  const usuario = useActiveUser((state) => state.usuario);
  const [resumo, setResumo] = useState<ResumoDashboard | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const dataFimHistorico = useMemo(() => formatarDataConsulta(new Date()), []);
  const chaveCache = useMemo(
    () => obterChaveCacheResumoDashboard(DATA_INICIO_HISTORICO, dataFimHistorico),
    [dataFimHistorico],
  );

  const carregarResumo = useCallback(async (
    opcoes: { forceRefresh?: boolean; usarCacheVisivel?: boolean } = {},
  ) => {
    const cached = getCachedData<ResumoDashboard>(chaveCache);
    const podeUsarCache = opcoes.usarCacheVisivel !== false && cached;

    if (podeUsarCache) {
      setResumo(cached);
      setCarregando(false);
      setAtualizando(true);
    } else {
      setCarregando(true);
      setAtualizando(false);
    }

    try {
      const dados = await obterResumoDashboard(
        DATA_INICIO_HISTORICO,
        dataFimHistorico,
        { forceRefresh: opcoes.forceRefresh ?? Boolean(podeUsarCache) },
      );
      setResumo(dados);
      setErro(null);
    } catch (error) {
      console.error("Erro ao carregar dashboard", error);
      const status = (error as { response?: { status?: number } }).response?.status;
      if (!podeUsarCache) {
        setResumo(null);
      }
      setErro(
        status === 401
          ? "Sua sessão expirou. Faça login novamente para carregar o dashboard."
          : podeUsarCache
            ? "Não foi possível atualizar agora. Exibindo os últimos dados carregados."
            : "Não foi possível carregar o dashboard agora. Tente novamente em instantes.",
      );
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }, [chaveCache, dataFimHistorico]);

  useEffect(() => {
    void carregarResumo();
  }, [carregarResumo, location.key]);

  useEffect(() => {
    const atualizarAoVoltarParaAba = () => {
      if (document.visibilityState === "visible") {
        void carregarResumo({ forceRefresh: true });
      }
    };

    document.addEventListener("visibilitychange", atualizarAoVoltarParaAba);
    return () => {
      document.removeEventListener("visibilitychange", atualizarAoVoltarParaAba);
    };
  }, [carregarResumo]);

  const carregandoPrimeiraVez = carregando && !resumo;

  const formatarHoras = (minutosTotal: number) => {
    const horas = Math.floor(minutosTotal / 60);
    const minutos = minutosTotal % 60;
    return `${horas}h ${minutos}m`;
  };

  const formatarMoeda = (valor: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(valor);
  };

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-primary-hover">
            Visão geral
          </p>
          <div className="flex items-center gap-2 mt-2">
            <Sparkles className="h-6 w-6 text-yellow-400" />
            <h1 className="text-3xl font-bold text-white">
              Olá, {usuario.nome}!
            </h1>
          </div>
          <p className="mt-1 text-gray-400">
            Confira o seu progresso consolidado.
          </p>
          {carregandoPrimeiraVez ? (
            <div className="mt-3">
              <InlineLoading label="Carregando dashboard..." />
            </div>
          ) : atualizando ? (
            <div className="mt-3">
              <InlineLoading />
            </div>
          ) : null}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {erro ? (
          <div className="md:col-span-2 lg:col-span-4 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>{erro}</p>
            </div>
          </div>
        ) : null}

        {/* Card Horas Trabalhadas */}
        <div className="group relative overflow-hidden rounded-2xl border border-border-dark bg-card-dark p-6 shadow-2xl shadow-black/20 backdrop-blur transition-all hover:border-primary/40">
          <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-primary/10 blur-2xl transition-all group-hover:bg-primary/20" />
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-primary/30 bg-primary/15 text-primary-hover">
              <Clock className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-400">Horas totais</p>
              <h2 className="mt-1 text-2xl font-bold text-white tracking-tight">
                {carregandoPrimeiraVez ? (
                  <div className="h-7 w-20 animate-pulse rounded bg-white/10" />
                ) : (
                  formatarHoras(resumo?.total_minutos ?? 0)
                )}
              </h2>
            </div>
          </div>
        </div>

        {/* Card Estimativa Financeira */}
        <div className="group relative overflow-hidden rounded-2xl border border-border-dark bg-card-dark p-6 shadow-2xl shadow-black/20 backdrop-blur transition-all hover:border-emerald-500/40">
          <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-emerald-500/10 blur-2xl transition-all group-hover:bg-emerald-500/20" />
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/15 text-emerald-400">
              <DollarSign className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-400">Estimativa financeira</p>
              <h2 className="mt-1 text-2xl font-bold text-white tracking-tight">
                {carregandoPrimeiraVez ? (
                  <div className="h-7 w-28 animate-pulse rounded bg-white/10" />
                ) : (
                  formatarMoeda(resumo?.total_valor_estimado ?? 0)
                )}
              </h2>
            </div>
          </div>
        </div>

        {/* Card Projetos Ativos */}
        <div className="group relative overflow-hidden rounded-2xl border border-border-dark bg-card-dark p-6 shadow-2xl shadow-black/20 backdrop-blur transition-all hover:border-indigo-500/40">
          <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-indigo-500/10 blur-2xl transition-all group-hover:bg-indigo-500/20" />
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-indigo-500/30 bg-indigo-500/15 text-indigo-400">
              <Briefcase className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-400">Projetos ativos</p>
              <h2 className="mt-1 text-2xl font-bold text-white tracking-tight">
                {carregandoPrimeiraVez ? (
                  <div className="h-7 w-12 animate-pulse rounded bg-white/10" />
                ) : (
                  resumo?.projetos_ativos ?? 0
                )}
              </h2>
            </div>
          </div>
        </div>

        {/* Card Clientes Atendidos */}
        <div className="group relative overflow-hidden rounded-2xl border border-border-dark bg-card-dark p-6 shadow-2xl shadow-black/20 backdrop-blur transition-all hover:border-fuchsia-500/40">
          <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-fuchsia-500/10 blur-2xl transition-all group-hover:bg-fuchsia-500/20" />
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-fuchsia-500/30 bg-fuchsia-500/15 text-fuchsia-400">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-400">Clientes atendidos</p>
              <h2 className="mt-1 text-2xl font-bold text-white tracking-tight">
                {carregandoPrimeiraVez ? (
                  <div className="h-7 w-12 animate-pulse rounded bg-white/10" />
                ) : (
                  resumo?.clientes_atendidos ?? 0
                )}
              </h2>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2 mt-2">
        {/* Top Projetos */}
        <div className="rounded-2xl border border-border-dark bg-card-dark p-6 shadow-2xl shadow-black/20 backdrop-blur">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 text-gray-300">
              <BarChart2 className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-semibold text-white">Top projetos por horas</h3>
          </div>
          
          <div className="flex flex-col gap-4">
            {carregandoPrimeiraVez ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="h-5 w-40 animate-pulse rounded bg-white/10" />
                  <div className="h-5 w-16 animate-pulse rounded bg-white/10" />
                </div>
              ))
            ) : erro && !resumo ? (
              <p className="text-sm text-gray-500">Dados indisponíveis.</p>
            ) : resumo?.top_projetos && resumo.top_projetos.length > 0 ? (
              resumo.top_projetos.map((projeto, idx) => (
                <div key={idx} className="flex items-center justify-between group">
                  <span className="text-sm font-medium text-gray-300 transition-colors group-hover:text-primary-hover">
                    {projeto.nome}
                  </span>
                  <span className="text-sm font-bold text-white bg-white/5 px-2.5 py-1 rounded-md">
                    {formatarHoras(projeto.minutos)}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500">Nenhuma hora registrada.</p>
            )}
          </div>
        </div>

        {/* Atividades Recentes */}
        <div className="rounded-2xl border border-border-dark bg-card-dark p-6 shadow-2xl shadow-black/20 backdrop-blur">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 text-gray-300">
              <Activity className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-semibold text-white">Atividades recentes</h3>
          </div>
          
          <div className="flex flex-col gap-4">
            {carregandoPrimeiraVez ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex flex-col gap-2">
                  <div className="h-4 w-56 animate-pulse rounded bg-white/10" />
                  <div className="h-3 w-32 animate-pulse rounded bg-white/5" />
                </div>
              ))
            ) : erro && !resumo ? (
              <p className="text-sm text-gray-500">Dados indisponíveis.</p>
            ) : resumo?.ultimos_registros && resumo.ultimos_registros.length > 0 ? (
              resumo.ultimos_registros.map((registro) => (
                <div key={registro.id} className="flex flex-col gap-1 border-l-2 border-primary/30 pl-3 transition-colors hover:border-primary-hover">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-sm font-medium text-gray-200 line-clamp-1">
                      {registro.descricao}
                    </span>
                    <span className="shrink-0 text-xs font-bold text-primary-hover">
                      +{formatarHoras(registro.minutos)}
                    </span>
                  </div>
                  <span className="text-xs text-gray-500">
                    {registro.projeto} • {new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short" }).format(new Date(registro.data))}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500">Nenhuma atividade registrada.</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Dashboard;
