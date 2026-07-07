import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import type { Cliente, DadosCadastroCliente } from "../services/clienteService";
import { useClienteStore } from "../stores/clienteStore";
import {
  extrairDigitos,
  formatarCnpj,
  validarCampoObrigatorio,
  validarCnpj,
  validarLinkArquivos,
} from "../utils/validarCliente";
import Input from "./Input";
import LoadingButton from "./LoadingButton";

interface ErrosCliente {
  nome: string | null;
  cnpj: string | null;
  contato: string | null;
  linkArquivos: string | null;
}

const errosIniciais: ErrosCliente = {
  nome: null,
  cnpj: null,
  contato: null,
  linkArquivos: null,
};

interface PropsFormularioCliente {
  onCancel: () => void;
  onSuccess: () => void;
  clienteInicial?: Cliente;
  modo?: "cadastro" | "edicao";
}

const FormularioCliente = ({
  onCancel,
  onSuccess,
  clienteInicial,
  modo = "cadastro",
}: PropsFormularioCliente) => {
  const adicionarCliente = useClienteStore((state) => state.adicionarCliente);
  const editarCliente = useClienteStore((state) => state.editarCliente);
  const [nome, setNome] = useState(clienteInicial?.nome ?? "");
  const [cnpj, setCnpj] = useState(
    clienteInicial ? formatarCnpj(clienteInicial.cnpj) : "",
  );
  const [contato, setContato] = useState(clienteInicial?.contato ?? "");
  const [linkArquivos, setLinkArquivos] = useState(
    clienteInicial?.link_arquivos ?? "",
  );
  const [enviando, setEnviando] = useState(false);
  const [errosValidacao, setErrosValidacao] =
    useState<ErrosCliente>(errosIniciais);
  const editando = modo === "edicao";

  const validarFormulario = () => {
    const erros: ErrosCliente = {
      nome: validarCampoObrigatorio(nome, "o nome"),
      cnpj: validarCnpj(cnpj),
      contato: validarCampoObrigatorio(contato, "o contato"),
      linkArquivos: validarLinkArquivos(linkArquivos),
    };

    setErrosValidacao(erros);
    return !Object.values(erros).some((erro) => erro !== null);
  };

  const validarCampo = (event: React.FocusEvent<HTMLInputElement>) => {
    const campo = event.target.name as keyof ErrosCliente;
    const valor = event.target.value;
    let erro: string | null = null;

    if (campo === "nome") {
      erro = validarCampoObrigatorio(valor, "o nome");
    }

    if (campo === "cnpj") {
      erro = validarCnpj(valor);
    }

    if (campo === "contato") {
      erro = validarCampoObrigatorio(valor, "o contato");
    }

    if (campo === "linkArquivos") {
      erro = validarLinkArquivos(valor);
    }

    setErrosValidacao((errosAtuais) => ({
      ...errosAtuais,
      [campo]: erro,
    }));
  };

  const enviarCadastro = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (enviando) {
      return;
    }

    if (!validarFormulario()) {
      return;
    }

    const cliente: DadosCadastroCliente = {
      nome: nome.trim(),
      cnpj: extrairDigitos(cnpj),
      contato: contato.trim(),
      link_arquivos: linkArquivos.trim(),
    };

    try {
      setEnviando(true);
      if (editando && clienteInicial) {
        await editarCliente(clienteInicial.id ?? clienteInicial.cnpj, cliente);
      } else {
        await adicionarCliente(cliente);
      }
      toast.dismiss();
      toast.success(
        editando
          ? "Cliente atualizado com sucesso"
          : "Cliente cadastrado com sucesso",
      );
      onSuccess();
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 409) {
        toast.dismiss();
        toast.error("Cliente já cadastrado");
        return;
      }

      toast.dismiss();
      toast.error(editando ? "Erro ao atualizar cliente" : "Erro ao cadastrar cliente");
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
        <Input
          label="Nome"
          type="text"
          name="nome"
          required
          placeholder="Empresa Aurora LTDA"
          value={nome}
          onChange={(event) => setNome(event.target.value)}
          onBlur={validarCampo}
          erro={errosValidacao.nome}
          autoComplete="organization"
        />

        <Input
          label="CNPJ"
          type="text"
          name="cnpj"
          required
          placeholder="00.000.000/0000-00"
          value={cnpj}
          onChange={(event) => setCnpj(formatarCnpj(event.target.value))}
          onBlur={validarCampo}
          erro={errosValidacao.cnpj}
          inputMode="numeric"
          maxLength={18}
        />
      </div>

      <Input
        label="Contato"
        type="text"
        name="contato"
        required
        placeholder="contato@empresa.com ou (84) 99999-9999"
        value={contato}
        onChange={(event) => setContato(event.target.value)}
        onBlur={validarCampo}
        erro={errosValidacao.contato}
        autoComplete="email"
      />

      <Input
        label="Link de arquivos"
        type="url"
        name="linkArquivos"
        placeholder="https://drive.google.com/..."
        value={linkArquivos}
        onChange={(event) => setLinkArquivos(event.target.value)}
        onBlur={validarCampo}
        erro={errosValidacao.linkArquivos}
        autoComplete="url"
      />

      <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-5 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={enviando}
          className="inline-flex items-center justify-center rounded-md border border-white/10 px-4 py-2.5 text-sm font-semibold text-gray-300 transition hover:border-white/20 hover:bg-white/5 hover:text-white"
        >
          Cancelar
        </button>
        <LoadingButton
          type="submit"
          loading={enviando}
          loadingText={editando ? "Salvando..." : "Cadastrando..."}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary/15 transition hover:-translate-y-0.5 hover:bg-primary-hover disabled:hover:translate-y-0"
        >
          {editando ? "Salvar alterações" : "Cadastrar cliente"}
        </LoadingButton>
      </div>
    </form>
  );
};

export default FormularioCliente;
