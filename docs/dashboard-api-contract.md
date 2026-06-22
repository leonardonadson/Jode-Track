# API Contract: Dashboard

## Endpoint
`GET /dashboard/resumo`

## Descrição
Retorna os dados consolidados do Dashboard para um período específico. Exige autenticação e retorna apenas dados do usuário logado.

## Request

### Headers
`Authorization: Bearer <access_token>`

### Query Params

| Param | Tipo | Obrigatório | Formato | Descrição |
| :--- | :--- | :--- | :--- | :--- |
| `dataInicio` | string | Sim | `YYYY-MM-DD` | Data inicial (inclusiva). |
| `dataFim` | string | Sim | `YYYY-MM-DD` | Data final (inclusiva). |

## Resposta de Sucesso (200 OK)

```json
{
  "total_minutos": 2730,
  "total_valor_estimado": 1540.5,
  "projetos_ativos": 4,
  "clientes_atendidos": 3,
  "top_projetos": [
    {
      "nome": "App de Delivery Mobile",
      "minutos": 1200
    }
  ],
  "ultimos_registros": [
    {
      "id": 1,
      "descricao": "Implementação da API de pagamentos",
      "minutos": 120,
      "projeto": "App de Delivery Mobile",
      "data": "2026-06-17T20:00:00Z"
    }
  ]
}
```
*(Array vazio `[]` deve ser retornado caso não existam dados nas listas. O valor numérico será `0` se não houver registros).*

## Respostas de Erro

- **400 Bad Request:** Parâmetros ausentes, formato de data inválido, ou `dataInicio` > `dataFim`.
- **401 Unauthorized:** Token ausente, inválido ou expirado.
- **500 Internal Server Error:** Falha inesperada de processamento.

## Regras de Negócio e Cálculo

### Escopo (Filtro Base)
Apenas registros com:
- Vínculo com o usuário autenticado.
- `deletado_em IS NULL`.
- `fim IS NOT NULL`.
- `duracao_minutos IS NOT NULL`.
- `inicio` compreendido entre `dataInicio` e `dataFim` (inclusive).

### Estrutura de Campos

1. **`total_minutos`**: Soma direta de `duracao_minutos` dentro do escopo.
2. **`projetos_ativos`**: Count *distinct* de `projeto_id` baseados nos registros do escopo.
3. **`clientes_atendidos`**: Count *distinct* de `cliente_id` associados aos projetos do escopo.
4. **`top_projetos`**: Agrupamento dos registros do escopo por projeto somando `duracao_minutos`.
   - **Ordenação:** 1º DESC por minutos, 2º ASC por nome.
   - **Limite:** 5 projetos.
5. **`ultimos_registros`**: Lista dos registros brutos do escopo.
   - **Ordenação:** `inicio DESC`.
   - **Limite:** 5 registros.
   - **Tratamento:** Se `descricao` for nula, retornar `""`.

### Cálculo: `total_valor_estimado`
Somatório individual por projeto com base em seu respectivo `tipo_contrato`:
- **Contrato `por_hora`**: `valor * (minutos_alocados_no_projeto / 60)`
- **Contrato `fixo`**: Utilizar o `valor` cheio do projeto (somado uma única vez desde que o projeto contenha registros no escopo).
