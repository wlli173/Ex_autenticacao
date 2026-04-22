# Sistema de Autenticação OAuth com JWT
## Visão Geral
Este projeto implementa um sistema completo de autenticação usando OAuth 2.0 com GitHub e JWT (JSON Web Tokens) para gerenciamento de sessão. A aplicação demonstra as práticas para autenticação de terceiros em uma arquitetura API REST.

## Funcionalidades
* Autenticação OAuth 2.0 com GitHub
* Geração e validação de tokens JWT
* Proteção de rotas da API
* Área restrita para usuários autenticados
* Gerenciamento de sessão stateless
* Logout

## Arquitetura
## Estrutura do projeto
```
oauth-app/
├── backend/           # API REST em Node.js/Express
│   ├── server.js      # Servidor principal
│   ├── .env          # Variáveis de ambiente
│   └── package.json  # Dependências
└── frontend/         # Aplicação cliente
    ├── index.html    # Página de login
    ├── dashboard.html # Área protegida
    ├── style.css     # Estilos
    └── script.js     # Lógica do cliente
```

## Tecnologias Utilizadas
Backend
* Node.js + Express: Servidor HTTP e API REST
* JWT (jsonwebtoken): Tokens de autenticação
* Axios: Requisições HTTP para APIs externas
* CORS: Compartilhamento de recursos entre origens
* dotenv: Gerenciamento de variáveis de ambiente

Frontend
* HTML5/CSS3: Estrutura e estilização
* JavaScript Vanilla: Sem dependências de frameworks
* Fetch API: Comunicação com o backend

## Fluxo de Autenticação
### Início da Autenticação
```
[Cliente] → GET /api/auth/github
[Servidor] → Redireciona para GitHub OAuth
```

### Autorização no GitHub
```
[Usuário] → Autoriza aplicação no GitHub
[GitHub] → Redireciona com código de autorização
```

### Callback e Troca de Token
```
[GitHub] → GET /api/auth/github/callback?code={code}
[Servidor] → Troca código por Access Token
[Servidor] → Obtém dados do usuário do GitHub
[Servidor] → Gera JWT com dados do usuário
```

### Acesso à Área Protegida
```
[Servidor] → Redireciona para dashboard com JWT
[Cliente] → Armazena JWT em localStorage
[Cliente] → Requisições autenticadas com Bearer Token
```

## Configuração e Instalação
Pré-requisitos
* Node.js 14+
* NPM ou Yarn
* Conta no GitHub para criar OAuth App

1. Configurar OAuth no GitHub
* Acesse GitHub Developer Settings
* Clique em "New OAuth App"
* Preencha os campos:
```
Application name: Meu App OAuth
Homepage URL: http://localhost:5500
Authorization callback URL: http://localhost:3000/api/auth/github/callback
```
* Clique em "Register application"
* Gere um Client Secret
* Copie o Client ID e Client Secret

2. Configurar Backend
```
# Navegue para o diretório backend
cd backend

# Instale as dependências
npm install

# Configure as variáveis de ambiente
cp .env.example .env
```

Edite o arquivo .env:
```
PORT=3000
GITHUB_CLIENT_ID=seu_client_id_aqui
GITHUB_CLIENT_SECRET=seu_client_secret_aqui
GITHUB_CALLBACK_URL=http://localhost:3000/api/auth/github/callback
JWT_SECRET=um_segredo_muito_seguro_e_longo
FRONTEND_URL=http://localhost:5500
```

3. Iniciar Backend
```
# Modo desenvolvimento (com hot reload)
npm run dev

# Modo produção
npm start
```
O servidor estará rodando em: `http://localhost:3000`

4. Iniciar o Frontend
```
# Navegue para o diretório frontend
cd ../frontend

# Opção 1: Usando Python
python -m http.server 5500

# Opção 2: Usando Node.js
npx http-server -p 5500

# Opção 3: Usando PHP
php -S localhost:5500
```
O frontend estará disponível em: `http://localhost:5500`