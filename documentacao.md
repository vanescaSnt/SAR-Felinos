# Sistema de Gestão e Adoção de Gatos

## 1\. Descrição do projeto

Desenvolvimento de uma aplicação web para gerenciamento de gatos disponíveis para adoção e apadrinhamento.

O sistema permitirá que visitantes visualizem os gatos cadastrados, pesquisem por características e, após realizar login, possam solicitar a adoção ou o apadrinhamento de um animal.

Também contará com um painel administrativo para gerenciamento de gatos, clientes, funcionários e solicitações, com controle de acesso baseado em níveis de permissão.

## 2\. Tecnologias

- **Frontend e Backend\:** Nuxt
- **Banco de dados\:** PostgreSQL
- **Autenticação\:** Login e gerenciamento de sessões.
- **Backend\:** Server Actions / funcionalidades server-side do Nuxt.

## 3\. Tipos de usuários e permissões

**Visitante (não autenticado)**

- Visualizar gatos disponíveis.
- Pesquisar por nome e cor.
- Consultar detalhes dos gatos.

**Cliente (autenticado)**

- Visualizar e pesquisar gatos.
- Solicitar adoção.
- Solicitar apadrinhamento.
- Preencher formulários de solicitação.
- Acompanhar suas solicitações.

**Funcionário**

- Cadastrar, editar, visualizar e excluir gatos.
- Consultar solicitações de adoção e apadrinhamento.
- Gerenciar status dos gatos e solicitações.
- Consultar clientes cadastrados.

**Administrador**

- Todas as permissões de funcionário.
- Cadastrar, editar, visualizar e excluir funcionários.

Regra: para acessar o gerenciamento de funcionários, o usuário deve ser funcionário e possuir `admin = true`\.

## 4\. Funcionalidades

### Cadastro e gerenciamento de gatos

Cada gato deverá possuir\:

- Foto;
- Nome;
- Idade;
- Vacinas;
- Descrição;
- Cor;
- Status: disponível, em processo de adoção ou adotado.

Funcionários poderão realizar o CRUD completo dos gatos.

### Adoção e apadrinhamento

- Selecionar um gato.
- Escolher entre adoção ou apadrinhamento.
- Preencher formulário com informações pessoais.
- Registrar a solicitação no sistema.
- Acompanhar o andamento da solicitação.

**Status das solicitações\:**

- Pendente;
- Em análise;
- Aprovada;
- Recusada.

### Autenticação e gerenciamento de usuários

- Cadastro de clientes.
- Login e logout.
- Cadastro de funcionários por administradores.
- Controle de permissões e sessões.

### Painel administrativo

- CRUD de gatos.
- CRUD de funcionários (restrito a administradores).
- Consulta e gerenciamento de solicitações.
- Consulta de clientes cadastrados.

## 5\. Modelagem inicial do banco de dados

Como clientes e funcionários possuem informações diferentes, serão utilizadas entidades separadas.

**Users (autenticação)**

- id
- email
- senha\_hash
- tipo (`CLIENTE` ou `FUNCIONARIO`\)

**Clientes**

- id
- user\_id (FK)
- nome
- telefone

**Funcionários**

- id
- user\_id (FK)
- nome
- admin (boolean)

**Cats (gatos)**

- id
- nome
- idade
- vacinas
- descricao
- cor
- foto
- status
- created\_at
- updated\_at

**Applications (solicitações)**

- id
- cliente\_id (FK)
- gato\_id (FK)
- tipo (`ADOCAO` ou `APADRINHAMENTO`\)
- status
- dados\_formulario
- created\_at
- updated\_at

## 6\. Estrutura de páginas

| Página | Permissão |
|--------|--------|
| Listagem de gatos | Pública |
| Detalhes do gato | Pública |
| Login e cadastro | Pública |
| Solicitação de adoção | Cliente |
| Solicitação de apadrinhamento | Cliente |
| Minhas solicitações | Cliente |
| Painel administrativo | Funcionário |
| CRUD de gatos | Funcionário |
| Gerenciamento de solicitações | Funcionário |
| CRUD de funcionários | Administrador |

## 7\. Requisitos técnicos

- Utilizar PostgreSQL.
- Implementar autenticação e gerenciamento de sessões.
- Implementar controle de acesso por tipo de usuário.
- Proteger páginas e funcionalidades restritas.
- Implementar operações server-side.
- Validar dados enviados pelos formulários.
- Armazenar senhas utilizando hash seguro.
- Garantir que as permissões sejam verificadas no servidor.

**Observação de modelagem\:** a tabela `Users` centraliza as credenciais de autenticação, enquanto `Clientes` e `Funcionários` armazenam os dados específicos de cada perfil. Assim, o telefone fica exclusivo do cadastro de clientes e o campo `admin` exclusivo dos funcionários.