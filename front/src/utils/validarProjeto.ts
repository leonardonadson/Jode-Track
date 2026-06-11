import {
  validarCampoObrigatorio,
  validarLinkArquivos,
} from "./validarCliente";

export const validarValorProjeto = (valor: string): string | null => {
  if (!valor || valor.trim() === "") {
    return "Informe o valor";
  }
  const numero = Number(valor);
  if (isNaN(numero) || numero < 0) {
    return "O valor deve ser um número positivo";
  }
  return null;
};

export { validarCampoObrigatorio, validarLinkArquivos };
