# ⏱️ Jode - Gestão de Horas, Clientes e Ganhos

## 🚀 Descrição do Projeto

Este repositório reúne o código e a documentação do **Jode**, um sistema web para **registro de horas, gestão de clientes, projetos e geração de relatórios financeiros e de produtividade**, desenvolvido para a disciplina **IMD1306 - Gestão de Projetos e Metodologias Ágeis - T02 (2026.1)**.

O projeto tem como foco programadores freelancers e autônomos de TI que precisam substituir planilhas, anotações e métodos manuais por uma ferramenta centralizada para acompanhar tempo trabalhado, projetos, clientes e ganhos.

> 📌 Propósito: substituir a utilização de planilhas ou métodos manuais para o registro e acompanhamento de informações sobre prestação de serviços.

> 🎯 Objetivo: evoluir a gestão manual e desorganizada para um sistema centralizado que traga visibilidade real sobre tempo, projeto e rentabilidade.

***

## 📚 Tópicos e Conceitos Abordados

### 🔹 Planejamento de Produto

* Definição do problema de negócio: carência de ferramentas simples e acessíveis no mercado de TI brasileiro para controle de horas, clientes e ganhos.
* Identificação do público de interesse: programadores freelancers, autônomos de TI, usuários beta e potenciais investidores.
* Definição do produto: sistema web para registro de horas, gestão de clientes, projetos e geração de relatórios financeiros e de produtividade.
* Planejamento de um MVP com autenticação, cadastro de clientes, registro de horas e relatórios básicos.

### 🔹 Gestão de Projetos e Metodologias Ágeis

* Planejamento de entregas em um ciclo de **05 semanas de desenvolvimento**.
* Identificação de riscos como crescimento de escopo, baixa adesão de usuários e tempo de desenvolvimento apertado.
* Definição de restrições do projeto: equipe de 5 desenvolvedores, zero orçamento para infraestrutura no MVP e armazenamento de contratos/notas fiscais fora do sistema.
* Uso de canais de comunicação definidos: WhatsApp, Trello, Meet e encontros presenciais.

### 🔹 Funcionalidades Planejadas

* Registro de horas por timer e por entrada manual.
* Cadastro de clientes e projetos.
* Relatórios por período.
* Cálculo de valor estimado por projeto.
* Autenticação de usuários.
* Relatórios básicos para apoiar análise de produtividade e ganhos.

***

## 🧩 Funcionalidades Principais Planejadas

### 👤 Usuário

* Criar conta e acessar o sistema por meio do módulo de autenticação.
* Cadastrar clientes.
* Cadastrar projetos vinculados ao controle de horas.
* Registrar horas trabalhadas manualmente.
* Utilizar timer para acompanhamento do tempo trabalhado.
* Consultar relatórios básicos por período.
* Visualizar estimativas de valor por projeto.

### 📊 Gestão e Relatórios

* Acompanhar produtividade por período.
* Consultar ganhos por projeto e cliente.
* Reduzir o tempo gasto com administração manual.
* Apoiar uma cobrança mais precisa dos serviços prestados.

***

## 🎯 Problema e Proposta de Valor

No mercado de TI brasileiro, existe a carência de ferramentas simples e acessíveis que permitam o controle de horas, clientes e ganhos. Programadores freelancers e autônomos muitas vezes utilizam planilhas, anotações ou memória para registrar o trabalho realizado, o que pode gerar perda de precisão na cobrança e baixa visibilidade sobre produtividade.

O **Jode** propõe centralizar essas informações em um sistema web, oferecendo mais precisão na cobrança, menos tempo com administração e uma visão clara de produtividade e ganhos por projeto e cliente.

| Para freelancers e autônomos de TI | Para o projeto |
| :--- | :--- |
| Registro centralizado de horas | MVP com foco em funcionalidades essenciais |
| Gestão de clientes e projetos | Escopo controlado para 05 semanas |
| Relatórios por período | Zero orçamento para infraestrutura no MVP |
| Cálculo de valor estimado por projeto | Hospedagem gratuita para apresentação e testes |
| Mais precisão na cobrança | Contratos e notas fiscais fora do sistema |

***

## ▶️ Como Executar o Projeto

### 🔹 Frontend

Pré-requisito:

* Node.js e npm instalados.

Comandos:

```bash
cd front
npm install
npm run dev
```

Scripts disponíveis no frontend:

```bash
npm run dev
npm run build
npm run lint
npm run preview
```

### 🔹 Backend

Pré-requisito:

* Python 3 instalado.

Instalação das dependências já listadas no projeto:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install -r requirements.txt
```

***

## 🧪 Regras e Validação do MVP

O MVP prioriza as entregas descritas no planejamento do projeto e evita expansão de escopo além do necessário para apresentação e testes.

| Item | Resultado esperado |
| :--- | :--- |
| Autenticação | Usuário consegue acessar o sistema |
| Cadastro de clientes | Usuário consegue organizar clientes atendidos |
| Registro de horas | Usuário consegue registrar tempo trabalhado |
| Relatórios básicos | Usuário consegue consultar dados por período |
| Valor estimado por projeto | Sistema apoia a análise de ganhos |
| Infraestrutura | Uso de hospedagem gratuita para apresentação e testes |
| Arquivos fiscais e contratos | Permanecem fora do sistema no MVP |

***

## 🛠 Tecnologias

* **Frontend:** React, TypeScript, Vite, Tailwind CSS.
* **Backend:** FastAPI e SQLAlchemy.
* **Banco de Dados:** SQLite.
* **Gerenciamento de pacotes:** npm e pip.
* **Hospedagem:** Vercel e hospedagem gratuita para apresentação e testes.

***

## ⚠️ Riscos e Restrições

### Riscos

* Escopo crescer além do planejado.
* Baixa adesão de usuários.
* Tempo de desenvolvimento apertado.

### Restrições

* Equipe de 5 desenvolvedores.
* Zero orçamento para infraestrutura no MVP.
* Armazenamento de contratos e notas fiscais fora do sistema.

### Premissas

* Usuários têm acesso à internet.
* Usuários irão utilizar a ferramenta para otimizar seu trabalho de gestão profissional.

***

## 📚 Referências

* Documento de iniciação/planejamento do projeto.
* Descrição textual do tema do projeto.
* Planejamento da disciplina IMD1306 - Gestão de Projetos e Metodologias Ágeis - T02 (2026.1).
* Estrutura atual do repositório.

***

## 👨‍💻 Time

<table>
<tr>
<td align="center" width="140">
<a href="https://gitlab.com/arturrochel">
<img src="https://gitlab.com/uploads/-/system/user/avatar/37257228/avatar.png" width="100" height="100" alt="Foto de Artur Rochel no GitLab"/>
<br>
<sub>
<b>Artur<br>Rochel</b>
</sub>
</a>
</td>
<td align="center" width="140">
<a href="https://gitlab.com/Dags0n">
<img src="https://gitlab.com/uploads/-/system/user/avatar/22618064/avatar.png" width="100" height="100" alt="Foto de Dagson no GitLab"/>
<br>
<sub>
<b>Dagson<br>Gabriel</b>
</sub>
</a>
</td>
<td align="center" width="140">
<a href="https://gitlab.com/josegildenilson">
<img src="https://secure.gravatar.com/avatar/8ca4e871b558221005ebfe2c01697aac568cfbac0150ae111cb4262926ec361a?s=100&amp;d=identicon" width="100" height="100" alt="Foto de José Gildenilson no GitLab"/>
<br>
<sub>
<b>José<br>Gildenilson</b>
</sub>
</a>
</td>
<td align="center" width="140">
<a href="https://gitlab.com/leonardonadson">
<img src="https://gitlab.com/uploads/-/system/user/avatar/38643063/avatar.png" width="100" height="100" alt="Foto de Leonardo Nadson no GitLab"/>
<br>
<sub>
<b>Leonardo<br>Nadson</b>
</sub>
</a>
</td>
<td align="center" width="140">
<a href="https://gitlab.com/luscaer1">
<img src="https://secure.gravatar.com/avatar/19180aebb24b74ab7e3d6c03e7ec987ad1a01a5bbc8fc74c67cec16eaf6d3736?s=100&amp;d=identicon" width="100" height="100" alt="Foto de Lucas Emanuel no GitLab"/>
<br>
<sub>
<b>Lucas<br>Emanuel</b>
</sub>
</a>
</td>
</tr>
</table>

Desenvolvido como parte das atividades acadêmicas da disciplina **IMD1306 - Gestão de Projetos e Metodologias Ágeis - T02 (2026.1)**.
