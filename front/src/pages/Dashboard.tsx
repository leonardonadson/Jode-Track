import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import FormularioCliente from "../components/FormularioCliente";
import {
  excluirCliente,
  listarClientes,
  type Cliente,
} from "../services/clienteService";
import { formatarCnpj } from "../utils/validarCliente";

const obterChaveCliente = (cliente: Cliente) => cliente.id ?? cliente.cnpj;
type ModalCliente = "cadastro" | "detalhes" | "edicao" | "exclusao" | null;

const Dashboard = () => {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [modalCliente, setModalCliente] = useState<ModalCliente>(null);
  const [clienteSelecionado, setClienteSelecionado] = useState<Cliente | null>(
    null,
  );
  const [excluindo, setExcluindo] = useState(false);

  const carregarClientes = async () => {
    try {
      setCarregando(true);
      setErro(null);
      const clientesApi = await listarClientes();
      setClientes(clientesApi);
    } catch {
      setErro("Não foi possível carregar os clientes.");
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    let componenteAtivo = true;

    void listarClientes()
      .then((clientesApi) => {
        if (componenteAtivo) {
          setClientes(clientesApi);
          setErro(null);
        }
      })
      .catch(() => {
        if (componenteAtivo) {
          setErro("Não foi possível carregar os clientes.");
        }
      })
      .finally(() => {
        if (componenteAtivo) {
          setCarregando(false);
        }
      });

    return () => {
      componenteAtivo = false;
    };
  }, []);

  const abrirCadastro = () => {
    setClienteSelecionado(null);
    setModalCliente("cadastro");
  };

  const abrirModalCliente = (tipo: Exclude<ModalCliente, "cadastro" | null>, cliente: Cliente) => {
    setClienteSelecionado(cliente);
    setModalCliente(tipo);
  };

  const fecharModal = () => {
    setModalCliente(null);
    setClienteSelecionado(null);
    setExcluindo(false);
  };

  const confirmarExclusao = async () => {
    if (!clienteSelecionado) {
      return;
    }

    try {
      setExcluindo(true);
      await excluirCliente(clienteSelecionado.id ?? clienteSelecionado.cnpj);
      toast.dismiss();
      toast.success("Cliente excluído com sucesso");
      fecharModal();
      await carregarClientes();
    } catch {
      toast.dismiss();
      toast.error("Erro ao excluir cliente");
      setExcluindo(false);
    }
  };

  const tituloModal =
    modalCliente === "edicao"
      ? "Editar cliente"
      : modalCliente === "detalhes"
        ? "Detalhes do cliente"
        : modalCliente === "exclusao"
          ? "Excluir cliente"
          : "Novo cliente";

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-primary-hover">
            Visão geral
          </p>
          <h1 className="mt-2 text-3xl font-bold text-white">Clientes</h1>
        </div>

        <button
          type="button"
          onClick={abrirCadastro}
          className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary/15 transition hover:-translate-y-0.5 hover:bg-primary-hover"
        >
          Novo cliente
        </button>
      </div>

      <div className="overflow-hidden rounded-lg border border-border-dark bg-card-dark shadow-2xl shadow-black/20 backdrop-blur">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-4 md:px-5">
          <h2 className="text-lg font-semibold text-white">Clientes cadastrados</h2>
          <button
            type="button"
            onClick={() => void carregarClientes()}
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
        ) : clientes.length === 0 ? (
          <div className="flex flex-col items-center gap-4 p-8 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-md border border-primary/30 bg-primary/15 text-xl text-primary-hover">
              ＋
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white">
                Nenhum cliente cadastrado
              </h3>
            </div>
            <button
              type="button"
              onClick={abrirCadastro}
              className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover"
            >
              Cadastrar cliente
            </button>
          </div>
        ) : (
          <div className="divide-y divide-white/10">
            {clientes.map((cliente) => (
              <article
                key={obterChaveCliente(cliente)}
                className="grid gap-4 px-4 py-4 transition hover:bg-white/[0.03] md:grid-cols-[minmax(0,1.1fr)_minmax(160px,0.7fr)_minmax(160px,0.7fr)_auto_auto] md:items-center md:px-5"
              >
                <div className="min-w-0">
                  <h3 className="truncate text-base font-semibold text-white">
                    {cliente.nome}
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    {formatarCnpj(cliente.cnpj)}
                  </p>
                </div>
                <p className="min-w-0 break-words text-sm text-gray-300">
                  {cliente.contato}
                </p>
                {cliente.link_arquivos?.trim() ? (
                  <a
                    href={cliente.link_arquivos}
                    target="_blank"
                    rel="noreferrer"
                    className="min-w-0 truncate text-sm font-medium text-primary-hover transition hover:text-white"
                  >
                    Arquivos na nuvem
                  </a>
                ) : (
                  <span className="text-sm text-gray-500">Sem link</span>
                )}
                <span className="inline-flex w-fit items-center rounded-md border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-xs font-semibold text-emerald-100">
                  Ativo
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => abrirModalCliente("detalhes", cliente)}
                    className="flex h-9 w-9 items-center justify-center rounded-md border border-white/10 text-gray-300 transition hover:border-primary/40 hover:bg-primary/10 hover:text-white"
                    aria-label={`Ver detalhes de ${cliente.nome}`}
                    title="Detalhes"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" stroke="currentColor" strokeWidth="1.8" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => abrirModalCliente("edicao", cliente)}
                    className="flex h-9 w-9 items-center justify-center rounded-md border border-white/10 text-gray-300 transition hover:border-primary/40 hover:bg-primary/10 hover:text-white"
                    aria-label={`Editar ${cliente.nome}`}
                    title="Editar"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="m14 8 2 2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => abrirModalCliente("exclusao", cliente)}
                    className="flex h-9 w-9 items-center justify-center rounded-md border border-white/10 text-gray-300 transition hover:border-[#fb7185] hover:bg-[#fb7185]/10 hover:text-[#fecdd3]"
                    aria-label={`Excluir ${cliente.nome}`}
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

      {modalCliente ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur"
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-cadastro-cliente"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              fecharModal();
            }
          }}
        >
          <div className={`w-full ${modalCliente === "exclusao" ? "max-w-lg" : "max-w-4xl"}`}>
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-widest text-primary-hover">
                  Clientes
                </p>
                <h2
                  id="titulo-cadastro-cliente"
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

            {modalCliente === "cadastro" ? (
              <FormularioCliente
                onCancel={fecharModal}
                onSuccess={() => {
                  fecharModal();
                  void carregarClientes();
                }}
              />
            ) : null}

            {modalCliente === "edicao" && clienteSelecionado ? (
              <FormularioCliente
                modo="edicao"
                clienteInicial={clienteSelecionado}
                onCancel={fecharModal}
                onSuccess={() => {
                  fecharModal();
                  void carregarClientes();
                }}
              />
            ) : null}

            {modalCliente === "detalhes" && clienteSelecionado ? (
              <div className="rounded-lg border border-border-dark bg-card-dark p-4 shadow-2xl shadow-black/20 backdrop-blur md:p-6">
                <dl className="grid gap-4 md:grid-cols-2">
                  <div>
                    <dt className="text-sm text-gray-400">Nome</dt>
                    <dd className="mt-1 text-base font-semibold text-white">
                      {clienteSelecionado.nome}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm text-gray-400">CNPJ</dt>
                    <dd className="mt-1 text-base text-gray-100">
                      {formatarCnpj(clienteSelecionado.cnpj)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm text-gray-400">Contato</dt>
                    <dd className="mt-1 break-words text-base text-gray-100">
                      {clienteSelecionado.contato}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm text-gray-400">Link de arquivos</dt>
                    <dd className="mt-1 min-w-0 text-base">
                      {clienteSelecionado.link_arquivos?.trim() ? (
                        <a
                          href={clienteSelecionado.link_arquivos}
                          target="_blank"
                          rel="noreferrer"
                          className="break-words font-medium text-primary-hover transition hover:text-white"
                        >
                          {clienteSelecionado.link_arquivos}
                        </a>
                      ) : (
                        <span className="text-gray-500">Sem link cadastrado</span>
                      )}
                    </dd>
                  </div>
                </dl>

                <div className="mt-6 flex justify-end gap-3 border-t border-white/10 pt-5">
                  <button
                    type="button"
                    onClick={() => setModalCliente("edicao")}
                    className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover"
                  >
                    Editar cliente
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

            {modalCliente === "exclusao" && clienteSelecionado ? (
              <div className="rounded-lg border border-[#fb7185]/40 bg-card-dark p-5 shadow-2xl shadow-black/20 backdrop-blur">
                <p className="text-sm text-gray-300">
                  Excluir <strong className="text-white">{clienteSelecionado.nome}</strong>?
                </p>
                <p className="mt-2 text-sm text-gray-500">
                  Essa ação remove o cliente da lista.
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
                    {excluindo ? "Excluindo..." : "Excluir cliente"}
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

export default Dashboard;
