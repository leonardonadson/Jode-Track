export interface ProjetoResumo {
  nome: string;
  minutos: number;
}

export interface RegistroRecente {
  id: string | number;
  descricao: string;
  minutos: number;
  projeto: string;
  data: string;
}

export interface ResumoDashboard {
  total_minutos: number;
  total_valor_estimado: number;
  projetos_ativos: number;
  clientes_atendidos: number;
  top_projetos: ProjetoResumo[];
  ultimos_registros: RegistroRecente[];
}

export const obterResumoDashboard = async (
  dataInicio: string,
  dataFim: string,
): Promise<ResumoDashboard> => {
  // TODO: Remover mock e integrar com a API real quando o backend estiver pronto.
  // const response = await baseApi.get<ResumoDashboard>("/dashboard/resumo", {
  //   params: { dataInicio, dataFim },
  // });
  // return response.data;

  // ----------------------------------------------------
  // Mock expandido para o Front-end
  // ----------------------------------------------------
  console.log(`Buscando resumo para o período de ${dataInicio} até ${dataFim}...`);
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        total_minutos: 2730, // Ex: 45 horas e 30 minutos
        total_valor_estimado: 1540.50, // Ex: R$ 1.540,50
        projetos_ativos: 4,
        clientes_atendidos: 3,
        top_projetos: [
          { nome: "App de Delivery Mobile", minutos: 1200 },
          { nome: "Website Institucional ERP", minutos: 900 },
          { nome: "Consultoria e Arquitetura", minutos: 630 },
        ],
        ultimos_registros: [
          {
            id: "1",
            descricao: "Implementação da API de pagamentos",
            minutos: 120,
            projeto: "App de Delivery Mobile",
            data: new Date().toISOString(),
          },
          {
            id: "2",
            descricao: "Reunião de alinhamento com cliente",
            minutos: 60,
            projeto: "Consultoria e Arquitetura",
            data: new Date(Date.now() - 86400000).toISOString(), // 1 dia atrás
          },
          {
            id: "3",
            descricao: "Ajustes de layout no painel admin",
            minutos: 180,
            projeto: "Website Institucional ERP",
            data: new Date(Date.now() - 172800000).toISOString(), // 2 dias atrás
          },
        ],
      });
    }, 800);
  });
};
