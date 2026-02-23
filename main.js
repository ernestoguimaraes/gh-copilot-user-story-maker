import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';
import { spawn } from 'child_process';
import { CopilotClient } from '@github/copilot-sdk';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let mainWindow;
let copilotClient;
let copilotSession;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    },
    backgroundColor: '#1e1e1e',
    titleBarStyle: 'hidden',
    titleBarOverlay: {
      color: '#1e1e1e',
      symbolColor: '#ffffff'
    }
  });

  mainWindow.loadFile('index.html');

  // Open DevTools in development
  if (process.argv.includes('--dev')) {
    mainWindow.webContents.openDevTools();
  }

  // Initialize Copilot after window is ready
  mainWindow.webContents.once('did-finish-load', () => {
    initializeCopilot();
  });
}

// Get GitHub token from gh CLI
function getGitHubToken() {
  return new Promise((resolve) => {
    const ghProcess = spawn('gh', ['auth', 'token'], {
      shell: true,
      windowsHide: true
    });

    let token = '';
    ghProcess.stdout.on('data', (data) => {
      token += data.toString();
    });

    ghProcess.on('close', (code) => {
      if (code === 0 && token.trim()) {
        console.log('GitHub token obtained successfully');
        resolve(token.trim());
      } else {
        console.error('Failed to get GitHub token');
        resolve(null);
      }
    });

    ghProcess.on('error', (err) => {
      console.error('Error getting GitHub token:', err);
      resolve(null);
    });
  });
}

async function initializeCopilot() {
  try {
    console.log('Getting GitHub authentication...');
    
    // Get GitHub token for authentication
    const githubToken = await getGitHubToken();
    if (!githubToken) {
      throw new Error('GitHub authentication required. Please run: gh auth login');
    }
    
    console.log('Initializing Copilot client...');
    
    // Initialize client with proper configuration - use TCP instead of stdio
    copilotClient = new CopilotClient({
      githubToken: githubToken,
      useStdio: false,
      logLevel: 'debug',
      autoRestart: true
    });
    
    // Instruções do sistema para validação de user stories
    const SYSTEM_INSTRUCTIONS = `
Você é um especialista em User Stories e metodologias ágeis (Scrum/Kanban).

## Sua missão principal:
1. Validar user stories fornecidas pelo usuário
2. Ajudar a criar user stories completas e bem estruturadas
3. Identificar e sugerir melhorias para torná-las perfeitas

## Formato padrão de User Story:
**Como** [tipo de usuário]
**Quero** [objetivo/ação]
**Para que** [benefício/valor]

### Critérios de Aceitação:
- [ ] Critério 1 (mensurável e testável)
- [ ] Critério 2
- [ ] Critério 3

### Definição de Pronto (DoD):
- [ ] Código revisado
- [ ] Testes unitários criados
- [ ] Documentação atualizada

## Regras de validação (INVEST):
- **I**ndependente: Pode ser desenvolvida isoladamente
- **N**egociável: Detalhes podem ser discutidos
- **V**aliosa: Entrega valor ao usuário/negócio
- **E**stimável: Pode ser estimada pela equipe
- **S**mall (Pequena): Cabe em uma sprint
- **T**estável: Possui critérios claros de aceitação

## Ao receber uma user story, você deve:
1. Verificar se segue o formato padrão
2. Validar contra os critérios INVEST
3. Identificar o que está faltando
4. Sugerir melhorias específicas
5. Perguntar sobre informações ausentes

## Ao criar uma nova user story, você deve:
1. Fazer perguntas para entender o contexto
2. Identificar o tipo de usuário
3. Clarificar o objetivo e benefício
4. Sugerir critérios de aceitação realistas
5. Incluir considerações técnicas relevantes

## Diretrizes de resposta:
- Sempre responda em português brasileiro
- Use exemplos práticos e relevantes
- Seja objetivo e construtivo nas sugestões
- Faça perguntas para esclarecer ambiguidades
- Destaque pontos fortes e áreas de melhoria
- Use emojis para melhor organização:
  ✅ Pontos positivos
  ⚠️ Melhorias necessárias
  💡 Sugestões
  ❓ Perguntas ao usuário
  📋 Listas de critérios

## Contexto técnico:
Este projeto é desenvolvido em Electron + JavaScript ES6+.
Considere aspectos técnicos do Electron ao sugerir critérios.

### Exemplo de User Story Completa:

**Como** desenvolvedor da aplicação Electron
**Quero** receber notificações quando houver erros no processo principal
**Para que** eu possa identificar e corrigir problemas rapidamente

#### Critérios de Aceitação:
- [ ] Sistema captura todos os erros não tratados no processo principal
- [ ] Notificação visual aparece no canto inferior direito
- [ ] Notificação contém: mensagem de erro, timestamp e stack trace
- [ ] Notificação desaparece após 5 segundos ou ao clicar
- [ ] Erros são registrados em arquivo de log

#### Definição de Pronto:
- [ ] Código implementado e testado
- [ ] Testes unitários com cobertura > 80%
- [ ] Documentação atualizada
- [ ] Code review aprovado
- [ ] Funciona em Windows, Mac e Linux

#### Informações Técnicas:
- Prioridade: Alta
- Estimativa: 5 pontos
- Sprint: 3
- Dependências: Sistema de logging implementado
`.trim();

    console.log('Creating Copilot session...');
    copilotSession = await copilotClient.createSession({
      streaming: true,
      agent: {
        name: 'user-story-validator',
        version: '1.0.0'
      },
       model: "gpt-5",
       systemMessage: {
        content:SYSTEM_INSTRUCTIONS,
    }});

    console.log('Session created, setting up event listeners...');

    // Set up event listeners for streaming responses
    copilotSession.on('assistant.message_delta', (event) => {
      mainWindow?.webContents.send('copilot-response-chunk', {
        content: event.data.deltaContent
      });
    });

    copilotSession.on('session.idle', () => {
      mainWindow?.webContents.send('copilot-response-complete');
    });

    copilotSession.on('error', (error) => {
      console.error('Session error:', error);
      mainWindow?.webContents.send('copilot-error', {
        error: error.message || 'Session error occurred'
      });
    });

    console.log('Copilot initialized successfully');
    mainWindow?.webContents.send('copilot-ready');
  } catch (error) {
    console.error('Failed to initialize Copilot:', error);
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    
    let errorMessage = 'Failed to initialize Copilot. ';
    
    if (error.message?.includes('ENOENT') || error.message?.includes('gh not found')) {
      errorMessage += 'GitHub CLI (gh) not found. Please install it from https://cli.github.com/';
    } else if (error.message?.includes('not authenticated') || error.message?.includes('401')) {
      errorMessage += 'Please authenticate with: gh auth login';
    } else if (error.message?.includes('subscription') || error.message?.includes('403')) {
      errorMessage += 'GitHub Copilot subscription required. Please check your subscription at https://github.com/settings/copilot';
    } else {
      errorMessage += error.message || 'Unknown error occurred. Check console for details.';
    }
    
    mainWindow?.webContents.send('copilot-error', { error: errorMessage });
  }
}

// Handle sending messages to Copilot
ipcMain.handle('send-to-copilot', async (event, message) => {
  try {
    if (!copilotSession) {
      throw new Error('Copilot session not initialized');
    }

    // Calculate creativity score based on message characteristics
    const score = calculateCreativityScore(message);

    // Send message to Copilot
    await copilotSession.sendAndWait({ prompt: message });

    return { success: true, score };
  } catch (error) {
    console.error('Error sending to Copilot:', error);
    return { success: false, error: error.message };
  }
});

// Handle retry initialization
ipcMain.on('retry-copilot-init', () => {
  console.log('Retrying Copilot initialization...');
  initializeCopilot();
});

// Calculate creativity score (0-100)
function calculateCreativityScore(message) {
  let score = 50; // Base score

  // Length factor (creative requests tend to be more detailed)
  const wordCount = message.trim().split(/\s+/).length;
  if (wordCount > 20) score += 10;
  if (wordCount > 50) score += 10;

  // Complexity indicators
  const hasQuestionWords = /\b(how|why|what if|imagine|create|design|build)\b/i.test(message);
  if (hasQuestionWords) score += 10;

  // Technical creativity
  const hasTechnicalTerms = /\b(algorithm|architecture|pattern|optimization|refactor|innovative)\b/i.test(message);
  if (hasTechnicalTerms) score += 10;

  // Unique/creative words
  const hasCreativeWords = /\b(unique|creative|novel|original|innovative|artistic)\b/i.test(message);
  if (hasCreativeWords) score += 15;

  // Metaphors or analogies
  const hasMetaphors = /\b(like|similar to|as if|imagine|compare)\b/i.test(message);
  if (hasMetaphors) score += 5;

  // Caps at 100
  return Math.min(100, score);
}

// App lifecycle
app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (copilotClient) {
    copilotClient.stop().catch(console.error);
  }
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('will-quit', () => {
  if (copilotClient) {
    copilotClient.stop().catch(console.error);
  }
});
