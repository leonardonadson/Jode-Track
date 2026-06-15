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

export const formatarDataCurta = (valor?: string): string => {
  if (!valor) {
    return "Sem data";
  }

  const data = valor.includes("T") ? new Date(valor) : new Date(`${valor}T00:00:00`);
  if (Number.isNaN(data.getTime())) {
    return "Sem data";
  }

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(data);
};

export const formatarHora = (valor: string): string => {
  const data = new Date(valor);
  if (Number.isNaN(data.getTime())) {
    return "--:--";
  }

  return new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(data);
};

export const formatarDuracaoRelogio = (totalSegundos: number): string => {
  const seguro = Math.max(0, Math.floor(totalSegundos));
  const horas = Math.floor(seguro / 3600);
  const minutos = Math.floor((seguro % 3600) / 60);
  const segundos = seguro % 60;

  return [horas, minutos, segundos]
    .map((parte) => String(parte).padStart(2, "0"))
    .join(":");
};

export const formatarDuracaoMinutos = (minutos: number): string => {
  const horas = Math.floor(minutos / 60);
  const resto = minutos % 60;
  return `${String(horas).padStart(2, "0")}:${String(resto).padStart(2, "0")}:00`;
};

export const formatarHorasDecimais = (minutos: number): string => {
  return `${(minutos / 60).toLocaleString("pt-BR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })}h`;
};

export const obterDataRelativaRegistro = (valor: string): string => {
  const data = new Date(valor);
  if (Number.isNaN(data.getTime())) {
    return "Sem data";
  }

  const hoje = new Date();
  const ontem = new Date();
  ontem.setDate(hoje.getDate() - 1);

  const mesmaData = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  const hora = formatarHora(valor);
  if (mesmaData(data, hoje)) {
    return `Hoje, ${hora}`;
  }
  if (mesmaData(data, ontem)) {
    return `Ontem, ${hora}`;
  }

  return `${formatarDataCurta(valor)}, ${hora}`;
};
