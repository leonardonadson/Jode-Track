import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import FormularioProjeto from "../components/FormularioProjeto";
import { useProjetoStore } from "../stores/projetoStore";
import { listarClientes, type Cliente } from "../services/clienteService";
import { formatarMoeda, obterTipoContratoTexto } from "../utils/formatar";
import {
  type Projeto,
  type StatusProjeto,
} from "../services/projetoService";

type ModalProjeto = "cadastro" | "detalhes" | "edicao" | "exclusao" | null;

const obterStatusBadge = (status: StatusProjeto) => {
  switch (status) {
    case "PLANEJADO":
      return (
        <span className="inline-flex w-fit items-center rounded-md border border-blue-400/20 bg-blue-400/10 px-2.5 py-1 text-xs font-semibold text-blue-100">
          Planejado
        </span>
      );
    case "EM_ANDAMENTO":
      return (
        <span className="inline-flex w-fit items-center rounded-md border border-amber-400/20 bg-amber-400/10 px-2.5 py-1 text-xs font-semibold text-amber-100">
          Em Andamento
        </span>
      );
    case "FINALIZADO":
      return (
        <span className="inline-flex w-fit items-center rounded-md border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-xs font-semibold text-emerald-100">
          Finalizado
        </span>
      );
    case "CANCELADO":
      return (
        <span className="inline-flex w-fit items-center rounded-md border border-rose-400/20 bg-rose-400/10 px-2.5 py-1 text-xs font-semibold text-rose-100">
          Cancelado
        </span>
      );
    default:
      return null;
  }
};

const Projetos = () => {
  const {
    projetos,
    carregando: carregandoProjetos,
    erro: erroProjetos,
    carregarProjetos,
    deletarProjeto,
  } = useProjetoStore();

  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [carregandoClientes, setCarregandoClientes] = useState(true);
  const [modalProjeto, setModalProjeto] = useState<ModalProjeto>(null);
  const [projetoSelecionado, setProjetoSelecionado] = useState<Projeto | null>(null);
  const [excluindo, setExcluindo] = useState(false);

  // Filtros
  const [clienteFiltro, setClienteFiltro] = useState<string>("");
  const [buscaNome, setBuscaNome] = useState<string>("");

  const carregarDados = async () => {
    try {
      setCarregandoClientes(true);
      await Promise.all([
        carregarProjetos().catch((err) => console.error("Erro ao carregar projetos:", err)),
        listarClientes()
          .then((lista) => setClientes(lista))
          .catch((err) => console.error("Erro ao carregar clientes:", err)),
      ]);
    } finally {
      setCarregandoClientes(false);
    }
  };

  useEffect(() => {
    void carregarDados();
  }, []);

  const abrirCadastro = () => {
    setProjetoSelecionado(null);
    setModalProjeto("cadastro");
  };

  const abrirModalProjeto = (tipo: Exclude<ModalProjeto, "cadastro" | null>, projeto: Projeto) => {
    setProjetoSelecionado(projeto);
    setModalProjeto(tipo);
  };

  const fecharModal = () => {
    setModalProjeto(null);
    setProjetoSelecionado(null);
    setExcluindo(false);
  };

  const confirmarExclusao = async () => {
    if (!projetoSelecionado) {
      return;
    }

    try {
      setExcluindo(true);
      await deletarProjeto(projetoSelecionado.id ?? "");
      toast.dismiss();
      toast.success("Projeto excluído com sucesso");
      fecharModal();
    } catch {
      toast.dismiss();
      toast.error("Erro ao excluir projeto");
      setExcluindo(false);
    }
  };

  const obterNomeCliente = (clienteId: number | string) => {
    const cliente = clientes.find((c) => String(c.id ?? c.cnpj) === String(clienteId));
    return cliente ? cliente.nome : `Cliente #${clienteId}`;
  };

  const tituloModal =
    modalProjeto === "edicao"
      ? "Editar projeto"
      : modalProjeto === "detalhes"
        ? "Detalhes do projeto"
        : modalProjeto === "exclusao"
          ? "Excluir projeto"
          : "Novo projeto";

  const projetosFiltrados = projetos.filter((projeto) => {
    const correspondeCliente = clienteFiltro === "" || String(projeto.cliente_id) === clienteFiltro;
    const correspondeNome = projeto.nome.toLowerCase().includes(buscaNome.toLowerCase());
    return correspondeCliente && correspondeNome;
  });

  const carregando = carregandoProjetos || carregandoClientes;
  const erro = erroProjetos;

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-primary-hover">
            Visão geral
          </p>
          <h1 className="mt-2 text-3xl font-bold text-white">Projetos</h1>
        </div>

        <button
          type="button"
          onClick={abrirCadastro}
          className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary/15 transition hover:-translate-y-0.5 hover:bg-primary-hover"
        >
          Novo projeto
        </button>
      </div>

      {/* Filtros e Busca */}
      <div className="grid gap-4 rounded-lg border border-border-dark bg-slate-950/40 p-4 md:grid-cols-2 lg:grid-cols-3">
        <div className="flex flex-col gap-1.5 text-left">
          <label htmlFor="busca-nome" className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            Buscar por nome
          </label>
          <input
            id="busca-nome"
            type="text"
            placeholder="Nome do projeto..."
            value={buscaNome}
            onChange={(e) => setBuscaNome(e.target.value)}
            className="w-full bg-slate-900/40 border border-white/5 rounded-md px-3.5 py-2 text-sm text-gray-100 placeholder-gray-500 outline-none transition-all duration-200 focus:border-primary/50 focus:bg-slate-900/60"
          />
        </div>

        <div className="flex flex-col gap-1.5 text-left">
          <label htmlFor="filtro-cliente" className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            Filtrar por cliente
          </label>
          <select
            id="filtro-cliente"
            value={clienteFiltro}
            onChange={(e) => setClienteFiltro(e.target.value)}
            className="w-full bg-slate-900/40 border border-white/5 rounded-md px-3.5 py-2 text-sm text-gray-100 outline-none transition-all duration-200 focus:border-primary/50 focus:bg-slate-900/60"
          >
            <option value="" className="bg-slate-950 text-gray-400">Todos os clientes</option>
            {clientes.map((c) => (
              <option key={c.id ?? c.cnpj} value={String(c.id ?? c.cnpj)} className="bg-slate-950 text-white">
                {c.nome}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-border-dark bg-card-dark shadow-2xl shadow-black/20 backdrop-blur">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-4 md:px-5">
          <h2 className="text-lg font-semibold text-white">Projetos cadastrados</h2>
          <button
            type="button"
            onClick={() => void carregarDados()}
            className="rounded-md border border-white/10 px-3 py-1.5 text-sm font-semibold text-gray-300 transition hover:border-primary/40 hover:bg-primary/10 hover:text-white"
          >
            Atualizar
          </button>
        </div>

        {carregando ? (
          <div className="grid gap-3 p-4 md:p-5">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="h-16 animate-pulse rounded-md bg-slate-900/70"
              />
            ))}
          </div>
        ) : erro ? (
          <div className="p-6 text-center">
            <p className="text-sm text-red-300">{erro}</p>
          </div>
        ) : projetosFiltrados.length === 0 ? (
          <div className="flex flex-col items-center gap-4 p-8 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-md border border-primary/30 bg-primary/15 text-xl text-primary-hover">
              ＋
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white">
                Nenhum projeto encontrado
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                {projetos.length === 0
                  ? "Cadastre um novo projeto para começar a gerenciar."
                  : "Nenhum projeto corresponde aos filtros aplicados."}
              </p>
            </div>
            {projetos.length === 0 && (
              <button
                type="button"
                onClick={abrirCadastro}
                className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover"
              >
                Cadastrar projeto
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-white/10">
            {projetosFiltrados.map((projeto) => (
              <article
                key={projeto.id ?? projeto.nome}
                className="grid gap-4 px-4 py-4 transition hover:bg-white/[0.03] md:grid-cols-[minmax(0,1.2fr)_minmax(120px,0.7fr)_minmax(120px,0.6fr)_minmax(120px,0.6fr)_auto_auto] md:items-center md:px-5"
              >
                <div className="min-w-0">
                  <h3 className="truncate text-base font-semibold text-white">
                    {projeto.nome}
                  </h3>
                  <p className="mt-1 truncate text-sm text-gray-400">
                    {obterNomeCliente(projeto.cliente_id)}
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white">
                    {formatarMoeda(projeto.valor)}
                  </p>
                  <p className="mt-0.5 text-xs text-gray-500">
                    {obterTipoContratoTexto(projeto.tipo_contrato)}
                  </p>
                </div>
                {projeto.repo?.trim() ? (
                  <a
                    href={projeto.repo}
                    target="_blank"
                    rel="noreferrer"
                    className="min-w-0 truncate text-sm font-medium text-primary-hover transition hover:text-white"
                  >
                    Repositório
                  </a>
                ) : (
                  <span className="text-sm text-gray-500">Sem repositório</span>
                )}
                <div>
                  {obterStatusBadge(projeto.status)}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => abrirModalProjeto("detalhes", projeto)}
                    className="flex h-9 w-9 items-center justify-center rounded-md border border-white/10 text-gray-300 transition hover:border-primary/40 hover:bg-primary/10 hover:text-white"
                    aria-label={`Ver detalhes do projeto ${projeto.nome}`}
                    title="Detalhes"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" stroke="currentColor" strokeWidth="1.8" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => abrirModalProjeto("edicao", projeto)}
                    className="flex h-9 w-9 items-center justify-center rounded-md border border-white/10 text-gray-300 transition hover:border-primary/40 hover:bg-primary/10 hover:text-white"
                    aria-label={`Editar projeto ${projeto.nome}`}
                    title="Editar"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="m14 8 2 2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => abrirModalProjeto("exclusao", projeto)}
                    className="flex h-9 w-9 items-center justify-center rounded-md border border-white/10 text-gray-300 transition hover:border-[#fb7185] hover:bg-[#fb7185]/10 hover:text-[#fecdd3]"
                    aria-label={`Excluir projeto ${projeto.nome}`}
                    title="Excluir"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M4 7h16M9 7V5h6v2M10 11v6M14 11v6M6 7l1 13h10l1-13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {modalProjeto ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur"
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-cadastro-projeto"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              fecharModal();
            }
          }}
        >
          <div className={`w-full ${modalProjeto === "exclusao" ? "max-w-lg" : "max-w-4xl"}`}>
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-widest text-primary-hover">
                  Projetos
                </p>
                <h2
                  id="titulo-cadastro-projeto"
                  className="mt-2 text-2xl font-bold text-white"
                >
                  {tituloModal}
                </h2>
              </div>
              <button
                type="button"
                onClick={fecharModal}
                className="flex h-10 w-10 items-center justify-center rounded-md border border-white/10 text-gray-300 transition hover:border-primary/40 hover:bg-primary/10 hover:text-white"
                aria-label="Fechar modal"
              >
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M6 6l12 12M18 6L6 18"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>

            {modalProjeto === "cadastro" ? (
              <FormularioProjeto
                onCancel={fecharModal}
                onSuccess={() => {
                  fecharModal();
                  void carregarDados();
                }}
              />
            ) : null}

            {modalProjeto === "edicao" && projetoSelecionado ? (
              <FormularioProjeto
                modo="edicao"
                projetoInicial={projetoSelecionado}
                onCancel={fecharModal}
                onSuccess={() => {
                  fecharModal();
                  void carregarDados();
                }}
              />
            ) : null}

            {modalProjeto === "detalhes" && projetoSelecionado ? (
              <div className="rounded-lg border border-border-dark bg-card-dark p-4 shadow-2xl shadow-black/20 backdrop-blur md:p-6 text-left">
                <dl className="grid gap-4 md:grid-cols-2">
                  <div>
                    <dt className="text-sm text-gray-400 font-medium">Nome do Projeto</dt>
                    <dd className="mt-1 text-base font-semibold text-white">
                      {projetoSelecionado.nome}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm text-gray-400 font-medium">Cliente</dt>
                    <dd className="mt-1 text-base text-gray-100">
                      {obterNomeCliente(projetoSelecionado.cliente_id)}
                    </dd>
                  </div>
                  <div className="md:col-span-2">
                    <dt className="text-sm text-gray-400 font-medium">Descrição</dt>
                    <dd className="mt-1 text-base text-gray-100 whitespace-pre-wrap">
                      {projetoSelecionado.descricao}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm text-gray-400 font-medium">Valor do Projeto</dt>
                    <dd className="mt-1 text-base font-semibold text-white">
                      {formatarMoeda(projetoSelecionado.valor)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm text-gray-400 font-medium">Tipo de Contrato</dt>
                    <dd className="mt-1 text-base text-gray-100">
                      {obterTipoContratoTexto(projetoSelecionado.tipo_contrato)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm text-gray-400 font-medium">Status</dt>
                    <dd className="mt-1">
                      {obterStatusBadge(projetoSelecionado.status)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm text-gray-400 font-medium">Repositório (Repo)</dt>
                    <dd className="mt-1 min-w-0 text-base">
                      {projetoSelecionado.repo?.trim() ? (
                        <a
                          href={projetoSelecionado.repo}
                          target="_blank"
                          rel="noreferrer"
                          className="break-words font-medium text-primary-hover transition hover:text-white"
                        >
                          {projetoSelecionado.repo}
                        </a>
                      ) : (
                        <span className="text-gray-500">Sem repositório cadastrado</span>
                      )}
                    </dd>
                  </div>
                </dl>

                <div className="mt-6 flex justify-end gap-3 border-t border-white/10 pt-5">
                  <button
                    type="button"
                    onClick={() => setModalProjeto("edicao")}
                    className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover"
                  >
                    Editar projeto
                  </button>
                  <button
                    type="button"
                    onClick={fecharModal}
                    className="inline-flex items-center justify-center rounded-md border border-white/10 px-4 py-2.5 text-sm font-semibold text-gray-300 transition hover:border-white/20 hover:bg-white/5 hover:text-white"
                  >
                    Fechar
                  </button>
                </div>
              </div>
            ) : null}

            {modalProjeto === "exclusao" && projetoSelecionado ? (
              <div className="rounded-lg border border-[#fb7185]/40 bg-card-dark p-5 shadow-2xl shadow-black/20 backdrop-blur text-left">
                <p className="text-sm text-gray-300">
                  Excluir o projeto <strong className="text-white">{projetoSelecionado.nome}</strong>?
                </p>
                <p className="mt-2 text-sm text-gray-500">
                  Essa ação remove o projeto permanentemente da lista.
                </p>

                <div className="mt-6 flex flex-col-reverse gap-3 border-t border-white/10 pt-5 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={fecharModal}
                    disabled={excluindo}
                    className="inline-flex items-center justify-center rounded-md border border-white/10 px-4 py-2.5 text-sm font-semibold text-gray-300 transition hover:border-white/20 hover:bg-white/5 hover:text-white"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={() => void confirmarExclusao()}
                    disabled={excluindo}
                    className="inline-flex items-center justify-center rounded-md bg-[#e11d48] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#be123c] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {excluindo ? "Excluindo..." : "Excluir projeto"}
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  );
};

export default Projetos;
