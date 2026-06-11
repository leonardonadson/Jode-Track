import type { TipoContrato } from "../services/projetoService";

export const formatarMoeda = (valor: number | string): string => {
  const num = typeof valor === "number" ? valor : Number(valor);
  if (isNaN(num)) return "R$ 0,00";
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(num);
};

export const obterTipoContratoTexto = (tipo: TipoContrato): string => {
  switch (tipo) {
    case "VALOR_FIXO":
      return "Valor Fixo";
    case "HORA":
      return "Por Hora";
    case "MENSAL":
      return "Mensal";
    default:
      return tipo;
  }
};
