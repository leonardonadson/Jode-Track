import { ChevronDown, FolderKanban, LayoutDashboard, Palette, Smartphone, Code2 } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useActiveUser } from "../stores/activeUser";
import { useProjetoStore } from "../stores/projetoStore";
import { listarClientes, type Cliente } from "../services/clienteService";
import {
  type Projeto,
  type DadosCadastroProjeto,
  type StatusProjeto,
  type TipoContrato,
} from "../services/projetoService";
import {
  validarCampoObrigatorio,
  validarValorProjeto,
} from "../utils/validarProjeto";

interface ErrosProjeto {
  cliente_id: string | null;
  nome: string | null;
  descricao: string | null;
  status: string | null;
  tipo_contrato: string | null;
  valor: string | null;
}

const errosIniciais: ErrosProjeto = {
  cliente_id: null,
  nome: null,
  descricao: null,
  status: null,
  tipo_contrato: null,
  valor: null,
};

interface PropsFormularioProjeto {
  onCancel: () => void;
  onSuccess: () => void;
  projetoInicial?: Projeto;
  modo?: "cadastro" | "edicao";
}

const statusOptions: Array<{ value: StatusProjeto; label: string }> = [
  { value: "PLANEJADO", label: "Planejamento" },
  { value: "EM_ANDAMENTO", label: "Em Andamento" },
  { value: "EM_REVISAO", label: "Em Revisão" },
  { value: "FINALIZADO", label: "Finalizado" },
];

const iconesProjeto = [
  { value: "layout-dashboard", label: "Layout", Icon: LayoutDashboard },
  { value: "smartphone", label: "App", Icon: Smartphone },
  { value: "palette", label: "Design", Icon: Palette },
  { value: "code-2", label: "Código", Icon: Code2 },
  { value: "folder-kanban", label: "Projeto", Icon: FolderKanban },
];

const campoBase =
  "w-full rounded-md border border-slate-600/70 bg-[#111827] px-3 py-2 text-sm leading-tight text-slate-100 outline-none transition focus:border-primary-hover focus:ring-3 focus:ring-primary/15 disabled:cursor-not-allowed disabled:opacity-55";

const erroClasse = "border-rose-400/70 focus:border-rose-300 focus:ring-rose-400/15";

const FormularioProjeto = ({
  onCancel,
  onSuccess,
  projetoInicial,
  modo = "cadastro",
}: PropsFormularioProjeto) => {
  const usuarioLogado = useActiveUser((state) => state.usuario);
  const adicionarProjetoStore = useProjetoStore((state) => state.adicionarProjeto);
  const editarProjetoStore = useProjetoStore((state) => state.editarProjeto);

  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [carregandoClientes, setCarregandoClientes] = useState(true);
  const [clienteId, setClienteId] = useState<string>(
    projetoInicial?.cliente_id ? String(projetoInicial.cliente_id) : "",
  );
  const [icone, setIcone] = useState(projetoInicial?.icone ?? "layout-dashboard");
  const [nome, setNome] = useState(projetoInicial?.nome ?? "");
  const [descricao, setDescricao] = useState(projetoInicial?.descricao ?? "");
  const [status, setStatus] = useState<StatusProjeto>(
    projetoInicial?.status ?? "PLANEJADO",
  );
  const [dataInicio, setDataInicio] = useState(projetoInicial?.data_inicio ?? "");
  const [prazo, setPrazo] = useState(projetoInicial?.prazo ?? "");
  const [tipoContrato, setTipoContrato] = useState<TipoContrato>(
    projetoInicial?.tipo_contrato ?? "VALOR_FIXO",
  );
  const [valor, setValor] = useState<string>(
    projetoInicial?.valor !== undefined ? String(projetoInicial.valor) : "",
  );
  const [horasEstimadas, setHorasEstimadas] = useState<string>(
    projetoInicial?.horas_estimadas ? String(projetoInicial.horas_estimadas) : "80",
  );
  const [enviando, setEnviando] = useState(false);
  const [errosValidacao, setErrosValidacao] = useState<ErrosProjeto>(errosIniciais);
  const [seletorIconeAberto, setSeletorIconeAberto] = useState(false);

  const editando = modo === "edicao";
  const IconeSelecionado = iconesProjeto.find((item) => item.value === icone)?.Icon ?? FolderKanban;

  useEffect(() => {
    let ativo = true;
    listarClientes()
      .then((lista) => {
        if (ativo) {
          setClientes(lista);
        }
      })
      .catch(() => {
        toast.error("Erro ao carregar clientes para o formulário.");
      })
      .finally(() => {
        if (ativo) {
          setCarregandoClientes(false);
        }
      });

    return () => {
      ativo = false;
    };
  }, []);

  const validarFormulario = () => {
    const erros: ErrosProjeto = {
      cliente_id: validarCampoObrigatorio(clienteId, "o cliente"),
      nome: validarCampoObrigatorio(nome, "o nome do projeto"),
      descricao: validarCampoObrigatorio(descricao, "a descrição"),
      status: validarCampoObrigatorio(status, "o status"),
      tipo_contrato: validarCampoObrigatorio(tipoContrato, "o tipo de cobrança"),
      valor: validarValorProjeto(valor),
    };

    setErrosValidacao(erros);
    return !Object.values(erros).some((erro) => erro !== null);
  };

  const enviarCadastro = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!validarFormulario()) {
      return;
    }

    const clienteSelecionado = clientes.find((cliente) => String(cliente.id ?? cliente.cnpj) === clienteId);
    const loggedUserId = usuarioLogado.id ?? 1;
    const clientOwnerUserId = clienteSelecionado?.usuario_id ?? loggedUserId;
    const projeto: DadosCadastroProjeto = {
      cliente_id: Number.isNaN(Number(clienteId)) ? clienteId : Number(clienteId),
      icone,
      nome: nome.trim(),
      descricao: descricao.trim(),
      repo: projetoInicial?.repo ?? "",
      status,
      tipo_contrato: tipoContrato,
      valor: Number(valor),
      data_inicio: dataInicio || undefined,
      prazo: prazo || undefined,
      horas_estimadas: horasEstimadas ? Number(horasEstimadas) : 80,
      usuario_id: loggedUserId,
      cliente_usuario_id: clientOwnerUserId,
    };

    try {
      setEnviando(true);
      if (editando && projetoInicial) {
        await editarProjetoStore(projetoInicial.id ?? "", projeto);
      } else {
        await adicionarProjetoStore(projeto);
      }
      toast.dismiss();
      toast.success(editando ? "Projeto atualizado com sucesso" : "Projeto criado com sucesso");
      onSuccess();
    } catch {
      toast.dismiss();
      toast.error(editando ? "Erro ao atualizar projeto" : "Erro ao criar projeto");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form
      onSubmit={enviarCadastro}
      className="flex max-h-[calc(100svh-1rem)] flex-col overflow-hidden rounded-lg border border-slate-600/60 bg-[#20293a] text-left shadow-2xl shadow-black/40"
    >
      <header className="shrink-0 border-b border-slate-600/60 px-4 py-3 pr-14 sm:px-5 sm:pr-14">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-purple-200/80">
          {editando ? "Editar" : "Novo"}
        </p>
        <h2 className="mt-0.5 text-xl font-bold leading-tight text-slate-100">
          {editando ? "Editar Projeto" : "Registrar Projeto"}
        </h2>
      </header>

      <div className="grid gap-3 overflow-y-auto overscroll-contain px-4 py-3 sm:px-5">
        <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_minmax(300px,0.72fr)]">
          <div className="grid h-full min-h-0 grid-rows-[auto_auto_1fr] gap-3">
            <div>
              <label htmlFor="cliente_id" className="text-sm font-medium text-slate-300">
                Cliente Associado
              </label>
              <div className="relative mt-1.5">
                <select
                  id="cliente_id"
                  value={clienteId}
                  disabled={carregandoClientes || editando}
                  onChange={(event) => setClienteId(event.target.value)}
                  className={`${campoBase} appearance-none pr-10 ${
                    errosValidacao.cliente_id ? erroClasse : ""
                  }`}
                >
                  <option value="">{carregandoClientes ? "Carregando clientes..." : "Selecione um cliente..."}</option>
                  {clientes.map((cliente) => (
                    <option key={cliente.id ?? cliente.cnpj} value={String(cliente.id ?? cliente.cnpj)}>
                      {cliente.nome}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </div>
              {errosValidacao.cliente_id ? (
                <p className="mt-1.5 text-xs font-medium text-rose-200">{errosValidacao.cliente_id}</p>
              ) : null}
            </div>

            <div className="grid gap-3 sm:grid-cols-[44px_minmax(0,1fr)]">
              <div className="relative">
                <span className="text-sm font-medium text-slate-400">Ícone</span>
                <button
                  type="button"
                  onClick={() => setSeletorIconeAberto((aberto) => !aberto)}
                  className="mt-1.5 flex h-10 w-10 items-center justify-center rounded-md border border-slate-600/70 bg-[#111827] text-purple-200 transition hover:border-purple-300/60 hover:bg-purple-400/10"
                  aria-label="Escolher ícone do projeto"
                  aria-expanded={seletorIconeAberto}
                >
                  <IconeSelecionado className="h-5 w-5" />
                </button>
                {seletorIconeAberto ? (
                  <div className="absolute bottom-full left-0 z-20 mb-1.5 flex w-max gap-1.5 rounded-md border border-slate-600/70 bg-[#111827] p-1.5 shadow-xl shadow-black/30">
                    {iconesProjeto.map((item) => (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => {
                          setIcone(item.value);
                          setSeletorIconeAberto(false);
                        }}
                        title={item.label}
                        aria-label={`Usar ícone ${item.label}`}
                        className={`flex h-8 w-8 items-center justify-center rounded-md border transition ${
                          icone === item.value
                            ? "border-purple-300 bg-purple-400/20 text-purple-100"
                            : "border-slate-700 bg-[#0b1220] text-slate-400 hover:border-purple-300/50 hover:text-slate-100"
                        }`}
                      >
                        <item.Icon className="h-4 w-4" />
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
              <div>
                <label htmlFor="nome" className="text-sm font-medium text-slate-300">
                  Nome do Projeto *
                </label>
                <input
                  id="nome"
                  value={nome}
                  onChange={(event) => setNome(event.target.value)}
                  placeholder="Ex: Redesign do Sistema"
                  className={`mt-1.5 ${campoBase} ${errosValidacao.nome ? erroClasse : ""}`}
                />
                {errosValidacao.nome ? (
                  <p className="mt-1.5 text-xs font-medium text-rose-200">{errosValidacao.nome}</p>
                ) : null}
              </div>
            </div>

            <div className="flex min-h-0 flex-col">
              <label htmlFor="descricao" className="text-sm font-medium text-slate-300">
                Descrição
              </label>
              <textarea
                id="descricao"
                rows={4}
                value={descricao}
                onChange={(event) => setDescricao(event.target.value)}
                placeholder="Breve descrição dos objetivos do projeto..."
                className={`mt-1.5 ${campoBase} min-h-[168px] flex-1 resize-none leading-relaxed ${
                  errosValidacao.descricao ? erroClasse : ""
                }`}
              />
              {errosValidacao.descricao ? (
                <p className="mt-1.5 text-xs font-medium text-rose-200">{errosValidacao.descricao}</p>
              ) : null}
            </div>
          </div>

          <div className="grid content-start gap-3">
            <div>
              <span className="text-sm font-medium text-slate-400">Status Inicial</span>
              <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                {statusOptions.map((item) => (
                  <label
                    key={item.value}
                    className={`flex min-w-0 cursor-pointer items-center gap-2 rounded-md border px-2.5 py-2 text-xs font-medium leading-tight transition ${
                      status === item.value
                        ? "border-purple-300/70 bg-purple-400/15 text-purple-100"
                        : "border-slate-600/60 bg-[#111827] text-slate-300 hover:border-purple-300/40"
                    }`}
                  >
                    <input
                      type="radio"
                      name="status"
                      value={item.value}
                      checked={status === item.value}
                      onChange={() => setStatus(item.value)}
                      className="h-3.5 w-3.5 shrink-0 accent-purple-400"
                    />
                    <span className="truncate">{item.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="data_inicio" className="text-sm font-medium text-slate-400">
                  Início
                </label>
                <div className="mt-1.5">
                  <input
                    id="data_inicio"
                    type="date"
                    value={dataInicio}
                    onChange={(event) => setDataInicio(event.target.value)}
                    className={campoBase}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="prazo" className="text-sm font-medium text-slate-400">
                  Prazo
                </label>
                <div className="mt-1.5">
                  <input
                    id="prazo"
                    type="date"
                    value={prazo}
                    onChange={(event) => setPrazo(event.target.value)}
                    className={campoBase}
                  />
                </div>
              </div>
            </div>

            <div className="rounded-md border border-slate-600/60 bg-[#1b2536] p-3">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                Faturamento
              </p>
              <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
                <div>
                  <label htmlFor="tipo_contrato" className="text-sm font-medium text-slate-400">
                    Cobrança
                  </label>
                  <div className="relative mt-1.5">
                    <select
                      id="tipo_contrato"
                      value={tipoContrato}
                      onChange={(event) => setTipoContrato(event.target.value as TipoContrato)}
                      className={`${campoBase} appearance-none pr-9 ${errosValidacao.tipo_contrato ? erroClasse : ""}`}
                    >
                      <option value="VALOR_FIXO">Fixo</option>
                      <option value="HORA">Por hora</option>
                      <option value="MENSAL">Mensal</option>
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  </div>
                </div>
                <div>
                  <label htmlFor="valor" className="text-sm font-medium text-slate-400">
                    Valor
                  </label>
                  <input
                    id="valor"
                    type="number"
                    min="0"
                    step="0.01"
                    value={valor}
                    onChange={(event) => setValor(event.target.value)}
                    placeholder="R$ 0,00"
                    className={`mt-1.5 ${campoBase} ${errosValidacao.valor ? erroClasse : ""}`}
                  />
                  {errosValidacao.valor ? (
                    <p className="mt-1.5 text-xs font-medium text-rose-200">{errosValidacao.valor}</p>
                  ) : null}
                </div>
              </div>
              <div className="mt-2.5">
                <label htmlFor="horas_estimadas" className="text-sm font-medium text-slate-400">
                  Horas estimadas
                </label>
                <input
                  id="horas_estimadas"
                  type="number"
                  min="1"
                  value={horasEstimadas}
                  onChange={(event) => setHorasEstimadas(event.target.value)}
                  className={`mt-1.5 ${campoBase}`}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <footer className="flex shrink-0 flex-col-reverse gap-2.5 border-t border-slate-600/60 px-4 py-3 sm:flex-row sm:justify-end sm:px-5">
        <button
          type="button"
          onClick={onCancel}
          disabled={enviando}
          className="inline-flex h-9 items-center justify-center rounded-md border border-slate-600 px-5 text-sm font-semibold text-slate-200 transition hover:bg-white/5 disabled:opacity-60"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={enviando || carregandoClientes}
          className="inline-flex h-9 items-center justify-center rounded-md bg-purple-400 px-6 text-sm font-semibold text-[#26113d] shadow-lg shadow-purple-500/20 transition hover:bg-purple-300 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {enviando ? "Salvando..." : editando ? "Salvar Alterações" : "Criar Projeto"}
        </button>
      </footer>
    </form>
  );
};

export default FormularioProjeto;
