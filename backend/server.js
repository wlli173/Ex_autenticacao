const express = require("express");
const cors = require("cors");
const session = require("express-session");
const jwt = require("jsonwebtoken");
const axios = require("axios");
require("dotenv").config();

const app = express();

// Middleware
app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
  }),
);
app.use(express.json());
app.use(
  session({
    secret: process.env.JWT_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 },
  }),
);

// Middleware de autenticação JWT
const authenticateJWT = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ error: "Token não fornecido" });
  }

  const token = authHeader.split(" ")[1];

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: "Token inválido" });
    }
    req.user = user;
    next();
  });
};

// Rota inicial do OAuth - Redireciona para GitHub
app.get("/api/auth/github", (req, res) => {
  const githubAuthUrl = "https://github.com/login/oauth/authorize";
  const params = new URLSearchParams({
    client_id: process.env.GITHUB_CLIENT_ID,
    redirect_uri: process.env.GITHUB_CALLBACK_URL,
    scope: "read:user user:email",
    state: Math.random().toString(36).substring(7),
  });

  res.redirect(`${githubAuthUrl}?${params.toString()}`);
});

// Callback do GitHub
app.get("/api/auth/github/callback", async (req, res) => {
  const { code } = req.query;

  if (!code) {
    return res.redirect(`${process.env.FRONTEND_URL}?error=no_code`);
  }

  try {
    // Trocar code por access token
    const tokenResponse = await axios.post(
      "https://github.com/login/oauth/access_token",
      {
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code: code,
        redirect_uri: process.env.GITHUB_CALLBACK_URL,
      },
      {
        headers: { Accept: "application/json" },
      },
    );

    const accessToken = tokenResponse.data.access_token;

    // Obter dados do usuário
    const userResponse = await axios.get("https://api.github.com/user", {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    // Obter emails do usuário
    const emailsResponse = await axios.get(
      "https://api.github.com/user/emails",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );

    const primaryEmail =
      emailsResponse.data.find((email) => email.primary)?.email ||
      emailsResponse.data[0]?.email;

    const userData = {
      id: userResponse.data.id,
      login: userResponse.data.login,
      name: userResponse.data.name,
      email: primaryEmail,
      avatar_url: userResponse.data.avatar_url,
      bio: userResponse.data.bio,
      company: userResponse.data.company,
      location: userResponse.data.location,
    };

    // Gerar JWT
    const jwtToken = jwt.sign(
      {
        userId: userData.id,
        login: userData.login,
        email: userData.email,
      },
      process.env.JWT_SECRET,
      { expiresIn: "24h" },
    );

    // Redirecionar para frontend com token
    res.redirect(
      `${process.env.FRONTEND_URL}/dashboard.html?token=${jwtToken}`,
    );
  } catch (error) {
    console.error("Erro na autenticação:", error);
    res.redirect(`${process.env.FRONTEND_URL}?error=auth_failed`);
  }
});

// Rota protegida - Dados do usuário
// Rota protegida utilizando middleware de autenticação JWT
app.get("/api/user/profile", authenticateJWT, (req, res) => {
  res.json({
    message: "Acesso autorizado à área protegida",
    user: req.user,
    timestamp: new Date().toISOString(),
  });
});

// Rota protegida - Conteúdo exclusivo
app.get("/api/protected/content", authenticateJWT, (req, res) => {
  res.json({
    message: "Conteúdo exclusivo para usuários autenticados",
    data: {
      secretInfo: "Você está acessando dados protegidos da API",
      accessLevel: "premium",
      features: ["dashboard", "analytics", "reports"],
    },
  });
});

// Rota para verificar token
app.post("/api/auth/verify", (req, res) => {
  const { token } = req.body;

  if (!token) {
    return res.status(400).json({ valid: false });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    res.json({ valid: true, user: decoded });
  } catch (error) {
    res.status(401).json({ valid: false });
  }
});

// Rota de logout
// Logout destrói a sessão do usuário
app.post("/api/auth/logout", (req, res) => {
  req.session.destroy();
  res.json({ message: "Logout realizado com sucesso" });
});

app.listen(process.env.PORT, () => {
  console.log(`Servidor rodando na porta ${process.env.PORT}`);
});
