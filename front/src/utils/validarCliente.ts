export const extrairDigitos = (valor: string) => valor.replace(/\D/g, "");

export const formatarCnpj = (cnpj: string) => {
  const digitos = extrairDigitos(cnpj).slice(0, 14);

  return digitos
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1/$2")
    .replace(/(\d{4})(\d)/, "$1-$2");
};

export const validarCampoObrigatorio = (valor: string, nomeCampo: string) => {
  if (valor.trim() === "") {
    return `Informe ${nomeCampo}`;
  }

  return null;
};

export const validarCnpj = (cnpj: string) => {
  const digitos = extrairDigitos(cnpj);

  if (digitos === "") {
    return "Informe o CNPJ";
  }

  if (digitos.length !== 14) {
    return "O CNPJ deve ter 14 dígitos";
  }

  return null;
};

export const validarLinkArquivos = (link: string) => {
  if (link.trim() === "") {
    return null;
  }

  try {
    const url = new URL(link);
    const protocoloValido = url.protocol === "http:" || url.protocol === "https:";

    if (!protocoloValido) {
      return "Informe uma URL com http:// ou https://";
    }

    return null;
  } catch {
    return "Informe uma URL válida, incluindo https://";
  }
};
