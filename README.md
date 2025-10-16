# Sistema de Gestão Imobiliária

Um sistema web para gestão de vendas e reservas de apartamentos, desenvolvido com React e TypeScript.

## 🏢 Sobre o Projeto

Este sistema foi criado para facilitar o gerenciamento de:

- Cadastro de clientes
- Controle de apartamentos/unidades
- Reservas de imóveis
- Vendas e contratos
- Relatórios básicos

## 🚀 Como Rodar o Projeto Localmente

### Pré-requisitos

- Node.js 18+
- npm ou yarn

### Instalação

```bash
# Clone o repositório
git clone [url-do-repositorio]

# Entre no diretório do projeto
cd gestao-imobiliaria

# Instale as dependências
npm install
```

### Configuração do .env

Copie o arquivo de exemplo `.env.example` para um novo arquivo chamado `.env` na raiz do projeto:

```bash
cp .env.example .env
```

Se o arquivo `.env.example` não existir, crie um arquivo `.env` com o seguinte conteúdo:

```env
# API Configuration
VITE_API_URL=http://localhost:8000

# Environment
NODE_ENV=development
```

**Importante:** Caso seja necessário, altere a URL da API no arquivo `.env` para apontar para o servidor correto da API backend.

### Execução

```bash
# Execute em modo desenvolvimento
npm run dev
```

O sistema estará disponível em `http://localhost:5173`.

### Scripts Disponíveis

- `npm run dev` - Executa em modo desenvolvimento
- `npm run build` - Gera build para produção
- `npm run lint` - Verifica código com ESLint
- `npm run preview` - Visualiza o build de produção

## 🔧 Tecnologias Utilizadas

- **Frontend:** React 19, TypeScript
- **UI:** Material-UI (MUI)
- **Roteamento:** React Router
- **Build:** Vite
- **Estado:** Context API
- **Autenticação:** JWT tokens

## 📁 Estrutura do Projeto

```
src/
  ├── components/        # Componentes reutilizáveis
  │   ├── common/        # Componentes compartilhados
  │   └── layout/        # Layout principal
  ├── pages/            # Páginas da aplicação
  ├── services/         # Serviços para API
  ├── models/          # Tipos e interfaces
  ├── contexts/        # Contextos React
  └── utils/           # Utilitários
```

## 🔑 Funcionalidades

### Autenticação

- Login/logout com JWT
- Cadastro de usuários
- Proteção de rotas

### Gestão de Clientes

- Cadastro com validação de CPF/email
- Busca por nome ou CPF
- Edição e exclusão
- Formatação automática de telefone/CPF

### Gestão de Apartamentos

- Cadastro de unidades
- Controle de status (disponível/reservado/vendido)
- Informações detalhadas (quartos, metragem, preço)

### Reservas

- Criação de reservas

- Controle de prazos
- Status de reserva

### Vendas

- Registro de vendas
- Controle financeiro
- Histórico de transações

## ⚙️ Configuração

### Variáveis de Ambiente

```env
VITE_API_URL=http://localhost:8000
NODE_ENV=development
```

### Build para Produção

```bash
npm run build
```

## 🌐 API

O sistema consome uma API REST que deve implementar os endpoints:

- `/auth/*` - Autenticação
- `/clientes/*` - Gestão de clientes
- `/apartamentos/*` - Controle de apartamentos
- `/reservas/*` - Sistema de reservas
- `/vendas/*` - Registro de vendas