// Configuração da API
const API_URL = 'http://localhost:3000/api';
let currentToken = null;

// Verificar se está na página de dashboard
if (window.location.pathname.includes('dashboard.html')) {
    initializeDashboard();
} else {
    initializeLoginPage();
}

function initializeLoginPage() {
    const urlParams = new URLSearchParams(window.location.search);
    const error = urlParams.get('error');
    
    if (error) {
        showError('Falha na autenticação. Por favor, tente novamente.');
    }

    document.getElementById('githubLoginBtn').addEventListener('click', () => {
        window.location.href = `${API_URL}/auth/github`;
    });
}

// Inicializar dashboard
// Esta função é chamada quando o usuário acessa o dashboard.html
function initializeDashboard() {
    // Obter token da URL
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');
    
    if (token) {
        currentToken = token;
        localStorage.setItem('authToken', token);
        // Limpar token da URL
        window.history.replaceState({}, document.title, '/dashboard.html');
    } else {
        currentToken = localStorage.getItem('authToken');
    }

    if (!currentToken) {
        window.location.href = '/';
        return;
    }

    // Verificar token
    verifyToken();
    
    // Carregar dados
    loadUserProfile();
    loadProtectedContent();
    loadSessionInfo();
    
    // Configurar logout
    document.getElementById('logoutBtn').addEventListener('click', logout);
}

async function verifyToken() {
    try {
        const response = await fetch(`${API_URL}/auth/verify`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ token: currentToken })
        });

        const data = await response.json();
        
        if (!data.valid) {
            throw new Error('Token inválido');
        }
    } catch (error) {
        console.error('Token inválido:', error);
        logout();
    }
}

async function loadUserProfile() {
    try {
        const response = await fetch(`${API_URL}/user/profile`, {
            headers: {
                'Authorization': `Bearer ${currentToken}`
            }
        });

        if (!response.ok) {
            throw new Error('Falha ao carregar perfil');
        }

        const data = await response.json();
        displayUserProfile(data.user);
    } catch (error) {
        console.error('Erro ao carregar perfil:', error);
        document.getElementById('userInfo').innerHTML = `
            <div class="error-message" style="display: block;">
                Erro ao carregar informações do usuário
            </div>
        `;
    }
}

async function loadProtectedContent() {
    try {
        const response = await fetch(`${API_URL}/protected/content`, {
            headers: {
                'Authorization': `Bearer ${currentToken}`
            }
        });

        if (!response.ok) {
            throw new Error('Falha ao carregar conteúdo protegido');
        }

        const data = await response.json();
        displayProtectedContent(data.data);
    } catch (error) {
        console.error('Erro ao carregar conteúdo:', error);
        document.getElementById('exclusiveContent').innerHTML = `
            <div class="error-message" style="display: block;">
                Erro ao carregar conteúdo exclusivo
            </div>
        `;
    }
}
// Carregar informações da sessão
async function loadSessionInfo() {
    try {
        // Decodificar JWT para mostrar informações
        const tokenParts = currentToken.split('.');
        const payload = JSON.parse(atob(tokenParts[1]));
        
        const sessionData = {
            login: payload.login,
            email: payload.email,
            userId: payload.userId,
            issuedAt: new Date(payload.iat * 1000).toLocaleString('pt-BR'),
            expiresAt: new Date(payload.exp * 1000).toLocaleString('pt-BR')
        };

        displaySessionInfo(sessionData);
    } catch (error) {
        console.error('Erro ao processar sessão:', error);
        document.getElementById('sessionData').innerHTML = `
            <div class="error-message" style="display: block;">
                Erro ao carregar informações da sessão
            </div>
        `;
    }
}
 // Exibir informações do usuário
function displayUserProfile(user) {
    const userInfo = document.getElementById('userInfo');
    userInfo.innerHTML = `
        <div class="info-item">
            <div class="info-label">Login</div>
            <div class="info-value">@${user.login}</div>
        </div>
        <div class="info-item">
            <div class="info-label">Email</div>
            <div class="info-value">${user.email || 'Não disponível'}</div>
        </div>
        <div class="info-item">
            <div class="info-label">ID do Usuário</div>
            <div class="info-value">${user.userId}</div>
        </div>
        <div class="info-item">
            <div class="info-label">Tipo de Autenticação</div>
            <div class="info-value">OAuth 2.0 - GitHub</div>
        </div>
    `;
}
 // Exibir conteúdo protegido 
function displayProtectedContent(data) {
    const content = document.getElementById('exclusiveContent');
    content.innerHTML = `
        <p><strong>${data.secretInfo}</strong></p>
        <p>Nível de Acesso: <span style="color: #28a745;">${data.accessLevel}</span></p>
        <ul class="feature-list">
            ${data.features.map(feature => `<li>✓ ${feature}</li>`).join('')}
        </ul>
    `;
}
 // Exibir informações da sessão
function displaySessionInfo(sessionData) {
    const sessionInfo = document.getElementById('sessionData');
    sessionInfo.innerHTML = `
        <div class="info-item">
            <div class="info-label">Usuário</div>
            <div class="info-value">${sessionData.login}</div>
        </div>
        <div class="info-item">
            <div class="info-label">Email</div>
            <div class="info-value">${sessionData.email}</div>
        </div>
        <div class="info-item">
            <div class="info-label">Emitido em</div>
            <div class="info-value">${sessionData.issuedAt}</div>
        </div>
        <div class="info-item">
            <div class="info-label">Expira em</div>
            <div class="info-value">${sessionData.expiresAt}</div>
        </div>
        <div class="info-item">
            <div class="info-label">Token JWT</div>
            <div class="info-value" style="font-family: monospace; font-size: 12px; word-break: break-all;">
                ${currentToken.substring(0, 50)}...
            </div>
        </div>
    `;
}

function showError(message) {
    const errorElement = document.getElementById('errorMessage');
    errorElement.textContent = message;
    errorElement.style.display = 'block';
}

// Logout do usuário
function logout() {
    localStorage.removeItem('authToken');
    
    fetch(`${API_URL}/auth/logout`, {
        method: 'POST',
        credentials: 'include'
    }).finally(() => {
        window.location.href = '/';
    });
}