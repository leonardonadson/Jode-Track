import axios from "axios";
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
  validarLinkArquivos,
  validarValorProjeto,
} from "../utils/validarProjeto";
import Input from "./Input";

interface ErrosProjeto {
  cliente_id: string | null;
  nome: string | null;
  descricao: string | null;
  repo: string | null;
  status: string | null;
  tipo_contrato: string | null;
  valor: string | null;
}

const errosIniciais: ErrosProjeto = {
  cliente_id: null,
  nome: null,
  descricao: null,
  repo: null,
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
  const [nome, setNome] = useState(projetoInicial?.nome ?? "");
  const [descricao, setDescricao] = useState(projetoInicial?.descricao ?? "");
  const [repo, setRepo] = useState(projetoInicial?.repo ?? "");
  const [status, setStatus] = useState<StatusProjeto>(
    projetoInicial?.status ?? "PLANEJADO",
  );
  const [tipoContrato, setTipoContrato] = useState<TipoContrato>(
    projetoInicial?.tipo_contrato ?? "VALOR_FIXO",
  );
  const [valor, setValor] = useState<string>(
    projetoInicial?.valor ? String(projetoInicial.valor) : "",
  );

  const [enviando, setEnviando] = useState(false);
  const [errosValidacao, setErrosValidacao] = useState<ErrosProjeto>(errosIniciais);
  const editando = modo === "edicao";

  // Carregar os clientes para o select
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
      repo: validarLinkArquivos(repo),
      status: validarCampoObrigatorio(status, "o status"),
      tipo_contrato: validarCampoObrigatorio(tipoContrato, "o tipo de contrato"),
      valor: validarValorProjeto(valor),
    };

    setErrosValidacao(erros);
    return !Object.values(erros).some((erro) => erro !== null);
  };

  const validarCampo = (
    campo: keyof ErrosProjeto,
    valorCampo: string,
  ) => {
    let erro: string | null = null;

    if (campo === "cliente_id") {
      erro = validarCampoObrigatorio(valorCampo, "o cliente");
    } else if (campo === "nome") {
      erro = validarCampoObrigatorio(valorCampo, "o nome do projeto");
    } else if (campo === "descricao") {
      erro = validarCampoObrigatorio(valorCampo, "a descrição");
    } else if (campo === "repo") {
      erro = validarLinkArquivos(valorCampo);
    } else if (campo === "status") {
      erro = validarCampoObrigatorio(valorCampo, "o status");
    } else if (campo === "tipo_contrato") {
      erro = validarCampoObrigatorio(valorCampo, "o tipo de contrato");
    } else if (campo === "valor") {
      erro = validarValorProjeto(valorCampo);
    }

    setErrosValidacao((errosAtuais) => ({
      ...errosAtuais,
      [campo]: erro,
    }));
  };

  const enviarCadastro = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!validarFormulario()) {
      return;
    }

    const clienteSelecionado = clientes.find((c) => String(c.id ?? c.cnpj) === clienteId);
    
    const loggedUserId = usuarioLogado.id ?? "";
    const clientOwnerUserId = clienteSelecionado?.usuario_id ?? "";

    const projeto: DadosCadastroProjeto = {
      cliente_id: isNaN(Number(clienteId)) ? clienteId : Number(clienteId),
      nome: nome.trim(),
      descricao: descricao.trim(),
      repo: repo.trim() || undefined,
      status,
      tipo_contrato: tipoContrato,
      valor: Number(valor),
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
      toast.success(
        editando
          ? "Projeto atualizado com sucesso"
          : "Projeto cadastrado com sucesso",
      );
      onSuccess();
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 409) {
        toast.dismiss();
        toast.error("Projeto já cadastrado com este nome para este cliente");
        return;
      }

      toast.dismiss();
      toast.error(editando ? "Erro ao atualizar projeto" : "Erro ao cadastrar projeto");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form
      onSubmit={enviarCadastro}
      className="grid gap-5 rounded-lg border border-border-dark bg-card-dark p-4 shadow-2xl shadow-black/20 backdrop-blur md:p-6"
    >
      <div className="grid gap-4 md:grid-cols-2">
        {/* Select Cliente */}
        <div className="flex flex-col gap-1.5 w-full text-left">
          <label
            htmlFor="cliente_id"
            className="text-sm font-medium text-gray-400 transition-colors duration-200 focus-within:text-primary"
          >
            Cliente *
          </label>
          <select
            id="cliente_id"
            name="cliente_id"
            required
            disabled={carregandoClientes || editando}
            value={clienteId}
            onChange={(e) => {
              setClienteId(e.target.value);
              validarCampo("cliente_id", e.target.value);
            }}
            onBlur={(e) => validarCampo("cliente_id", e.target.value)}
            className={`w-full bg-slate-900/60 border rounded-md px-4 py-2.5 text-base text-gray-100 placeholder-gray-500 outline-none transition-all duration-200 focus:border-primary/50 focus:bg-slate-900/80 focus:ring-3 focus:ring-primary/15 disabled:opacity-50 disabled:cursor-not-allowed ${
              errosValidacao.cliente_id
                ? "border-[#fb7185] focus:border-[#fb7185] focus:ring-[#fb7185]/20"
                : "border-white/10"
            }`}
          >
            <option value="" className="bg-slate-950 text-gray-400">
              {carregandoClientes ? "Carregando clientes..." : "Selecione um cliente"}
            </option>
            {clientes.map((cliente) => (
              <option
                key={cliente.id ?? cliente.cnpj}
                value={String(cliente.id ?? cliente.cnpj)}
                className="bg-slate-950 text-white"
              >
                {cliente.nome}
              </option>
            ))}
          </select>
          {errosValidacao.cliente_id ? (
            <span className="mt-1 text-xs font-medium text-[#fecdd3] animate-slide-in">
              {errosValidacao.cliente_id}
            </span>
          ) : null}
        </div>

        {/* Nome do Projeto */}
        <Input
          label="Nome do Projeto *"
          type="text"
          name="nome"
          required
          placeholder="Website Institucional"
          value={nome}
          onChange={(event) => {
            setNome(event.target.value);
            if (errosValidacao.nome) validarCampo("nome", event.target.value);
          }}
          onBlur={(event) => validarCampo("nome", event.target.value)}
          erro={errosValidacao.nome}
        />
      </div>

      {/* Descrição do Projeto */}
      <div className="flex flex-col gap-1.5 w-full text-left">
        <label
          htmlFor="descricao"
          className="text-sm font-medium text-gray-400 transition-colors duration-200 focus-within:text-primary"
        >
          Descrição *
        </label>
        <textarea
          id="descricao"
          name="descricao"
          required
          placeholder="Descreva o escopo do projeto, prazos e entregáveis..."
          value={descricao}
          onChange={(e) => {
            setDescricao(e.target.value);
            if (errosValidacao.descricao) validarCampo("descricao", e.target.value);
          }}
          onBlur={(e) => validarCampo("descricao", e.target.value)}
          rows={3}
          className={`w-full bg-slate-900/60 border rounded-md px-4 py-2.5 text-base text-gray-100 placeholder-gray-500 outline-none transition-all duration-200 focus:border-primary/50 focus:bg-slate-900/80 focus:ring-3 focus:ring-primary/15 disabled:opacity-50 disabled:cursor-not-allowed ${
            errosValidacao.descricao
              ? "border-[#fb7185] focus:border-[#fb7185] focus:ring-[#fb7185]/20"
              : "border-white/10"
          }`}
        />
        {errosValidacao.descricao ? (
          <span className="mt-1 text-xs font-medium text-[#fecdd3] animate-slide-in">
            {errosValidacao.descricao}
          </span>
        ) : null}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Repositório */}
        <Input
          label="Repositório (Repo)"
          type="url"
          name="repo"
          placeholder="https://github.com/usuario/projeto"
          value={repo}
          onChange={(event) => {
            setRepo(event.target.value);
            if (errosValidacao.repo) validarCampo("repo", event.target.value);
          }}
          onBlur={(event) => validarCampo("repo", event.target.value)}
          erro={errosValidacao.repo}
        />

        {/* Valor */}
        <Input
          label="Valor (R$) *"
          type="number"
          name="valor"
          required
          placeholder="5000"
          value={valor}
          onChange={(event) => {
            setValor(event.target.value);
            if (errosValidacao.valor) validarCampo("valor", event.target.value);
          }}
          onBlur={(event) => validarCampo("valor", event.target.value)}
          erro={errosValidacao.valor}
          inputMode="decimal"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Status Select */}
        <div className="flex flex-col gap-1.5 w-full text-left">
          <label
            htmlFor="status"
            className="text-sm font-medium text-gray-400 transition-colors duration-200 focus-within:text-primary"
          >
            Status *
          </label>
          <select
            id="status"
            name="status"
            required
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as StatusProjeto);
              validarCampo("status", e.target.value);
            }}
            onBlur={(e) => validarCampo("status", e.target.value)}
            className={`w-full bg-slate-900/60 border rounded-md px-4 py-2.5 text-base text-gray-100 outline-none transition-all duration-200 focus:border-primary/50 focus:bg-slate-900/80 focus:ring-3 focus:ring-primary/15 disabled:opacity-50 disabled:cursor-not-allowed ${
              errosValidacao.status
                ? "border-[#fb7185] focus:border-[#fb7185] focus:ring-[#fb7185]/20"
                : "border-white/10"
            }`}
          >
            <option value="PLANEJADO" className="bg-slate-950 text-white">Planejado</option>
            <option value="EM_ANDAMENTO" className="bg-slate-950 text-white">Em Andamento</option>
            <option value="FINALIZADO" className="bg-slate-950 text-white">Finalizado</option>
            <option value="CANCELADO" className="bg-slate-950 text-white">Cancelado</option>
          </select>
          {errosValidacao.status ? (
            <span className="mt-1 text-xs font-medium text-[#fecdd3] animate-slide-in">
              {errosValidacao.status}
            </span>
          ) : null}
        </div>

        {/* Tipo Contrato Select */}
        <div className="flex flex-col gap-1.5 w-full text-left">
          <label
            htmlFor="tipo_contrato"
            className="text-sm font-medium text-gray-400 transition-colors duration-200 focus-within:text-primary"
          >
            Tipo de Contrato *
          </label>
          <select
            id="tipo_contrato"
            name="tipo_contrato"
            required
            value={tipoContrato}
            onChange={(e) => {
              setTipoContrato(e.target.value as TipoContrato);
              validarCampo("tipo_contrato", e.target.value);
            }}
            onBlur={(e) => validarCampo("tipo_contrato", e.target.value)}
            className={`w-full bg-slate-900/60 border rounded-md px-4 py-2.5 text-base text-gray-100 outline-none transition-all duration-200 focus:border-primary/50 focus:bg-slate-900/80 focus:ring-3 focus:ring-primary/15 disabled:opacity-50 disabled:cursor-not-allowed ${
              errosValidacao.tipo_contrato
                ? "border-[#fb7185] focus:border-[#fb7185] focus:ring-[#fb7185]/20"
                : "border-white/10"
            }`}
          >
            <option value="VALOR_FIXO" className="bg-slate-950 text-white">Valor Fixo</option>
            <option value="HORA" className="bg-slate-950 text-white">Hora</option>
            <option value="MENSAL" className="bg-slate-950 text-white">Mensal</option>
          </select>
          {errosValidacao.tipo_contrato ? (
            <span className="mt-1 text-xs font-medium text-[#fecdd3] animate-slide-in">
              {errosValidacao.tipo_contrato}
            </span>
          ) : null}
        </div>
      </div>

      {/* Buttons */}
      <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-5 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={enviando}
          className="inline-flex items-center justify-center rounded-md border border-white/10 px-4 py-2.5 text-sm font-semibold text-gray-300 transition hover:border-white/20 hover:bg-white/5 hover:text-white"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={enviando || carregandoClientes}
          className="inline-flex items-center justify-center rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary/15 transition hover:-translate-y-0.5 hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
        >
          {enviando
            ? editando
              ? "Salvando..."
              : "Cadastrando..."
            : editando
              ? "Salvar alterações"
              : "Cadastrar projeto"}
        </button>
      </div>
    </form>
  );
};

export default FormularioProjeto;
