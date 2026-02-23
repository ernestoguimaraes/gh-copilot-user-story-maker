// Markdown rendering utility
function renderMarkdown(content) {
  if (typeof marked === 'undefined') {
    // Fallback if marked is not loaded
    return content.replace(/\n/g, '<br>');
  }
  
  // Configure marked options
  marked.setOptions({
    breaks: true,
    gfm: true,
    headerIds: false,
    mangle: false
  });
  
  try {
    return marked.parse(content);
  } catch (error) {
    console.error('Error rendering markdown:', error);
    return content.replace(/\n/g, '<br>');
  }
}

// Local Storage Manager
class StorageManager {
  constructor() {
    this.storageKey = 'copilot-chat-sessions';
  }

  // Get all chat sessions
  getAllSessions() {
    const data = localStorage.getItem(this.storageKey);
    return data ? JSON.parse(data) : [];
  }

  // Save a chat session
  saveSession(session) {
    const sessions = this.getAllSessions();
    const existingIndex = sessions.findIndex(s => s.id === session.id);
    
    if (existingIndex >= 0) {
      sessions[existingIndex] = session;
    } else {
      sessions.unshift(session);
    }
    
    // Keep only last 50 sessions
    if (sessions.length > 50) {
      sessions.splice(50);
    }
    
    localStorage.setItem(this.storageKey, JSON.stringify(sessions));
  }

  // Get a specific session
  getSession(sessionId) {
    const sessions = this.getAllSessions();
    return sessions.find(s => s.id === sessionId);
  }

  // Delete a session
  deleteSession(sessionId) {
    const sessions = this.getAllSessions();
    const filtered = sessions.filter(s => s.id !== sessionId);
    localStorage.setItem(this.storageKey, JSON.stringify(filtered));
  }

  // Clear all sessions
  clearAllSessions() {
    localStorage.removeItem(this.storageKey);
  }

  // Create new session
  createNewSession() {
    return {
      id: Date.now().toString(),
      title: 'New Chat',
      messages: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      creativityScore: 0
    };
  }
}

// App State Manager
class ChatApp {
  constructor() {
    this.storage = new StorageManager();
    this.currentSession = null;
    this.isProcessing = false;
    this.currentResponseDiv = null;
    this.statusMessageTimeout = null;
    this.creativityScoreTimeout = null;

    this.init();
  }

  init() {
    this.setupEventListeners();
    this.loadChatSessions();
    this.startNewChat();
  }

  setupEventListeners() {
    // Message input
    const input = document.getElementById('message-input');
    const sendBtn = document.getElementById('send-btn');

    input.addEventListener('input', () => {
      this.autoResizeTextarea(input);
      sendBtn.disabled = !input.value.trim() || this.isProcessing;
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        if (!this.isProcessing && input.value.trim()) {
          this.sendMessage();
        }
      }
    });

    sendBtn.addEventListener('click', () => {
      this.sendMessage();
    });

    // New chat button
    document.getElementById('new-chat-btn').addEventListener('click', () => {
      this.startNewChat();
    });

    // Clear history button
    document.getElementById('clear-history-btn')?.addEventListener('click', () => {
      this.clearHistory();
    });

    // Copilot response listeners
    window.api.onResponseChunk((data) => {
      this.handleResponseChunk(data.content);
    });

    window.api.onResponseComplete(() => {
      this.handleResponseComplete();
    });

    window.api.onError((data) => {
      this.handleError(data.error);
    });

    window.api.onReady(() => {
      this.showStatusMessage('✅ GitHub Copilot connected successfully!', 'success');
    });
  }

  autoResizeTextarea(textarea) {
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 200) + 'px';
  }

  loadChatSessions() {
    const sessions = this.storage.getAllSessions();
    const chatList = document.getElementById('chat-list');
    chatList.innerHTML = '';

    if (sessions.length === 0) {
      chatList.innerHTML = '<div style="padding: 16px; text-align: center; color: var(--text-secondary); font-size: 13px;">No chat history yet</div>';
      return;
    }

    sessions.forEach(session => {
      const chatItem = this.createChatItem(session);
      chatList.appendChild(chatItem);
    });
  }

  createChatItem(session) {
    const div = document.createElement('div');
    div.className = 'chat-item';
    div.dataset.sessionId = session.id;

    const title = session.title || 'New Chat';
    const preview = session.messages.length > 0 
      ? session.messages[session.messages.length - 1].content.substring(0, 50) + '...'
      : 'No messages yet';
    
    const date = new Date(session.updatedAt).toLocaleDateString();
    const score = session.creativityScore || 0;

    div.innerHTML = `
      <div class="chat-item-title">${this.escapeHtml(title)}</div>
      <div class="chat-item-preview">${this.escapeHtml(preview)}</div>
      <div class="chat-item-meta">
        <span>${date}</span>
        <span class="chat-item-score">⭐ ${score}</span>
      </div>
    `;

    div.addEventListener('click', () => {
      this.loadSession(session.id);
    });

    return div;
  }

  startNewChat() {
    this.currentSession = this.storage.createNewSession();
    this.renderCurrentSession();
    this.updateChatList();
    // Focus on input with slight delay to ensure rendering is complete
    setTimeout(() => {
      document.getElementById('message-input').focus();
    }, 100);
  }

  loadSession(sessionId) {
    const session = this.storage.getSession(sessionId);
    if (session) {
      this.currentSession = session;
      this.renderCurrentSession();
      this.updateChatList();
      // Focus on input after loading session
      setTimeout(() => {
        document.getElementById('message-input').focus();
      }, 100);
    }
  }

  clearHistory() {
    // Show confirmation dialog
    const confirmed = confirm('Tem certeza que deseja excluir todo o histórico de conversas? Esta ação não pode ser desfeita.');
    
    if (confirmed) {
      // Clear all sessions
      this.storage.clearAllSessions();
      
      // Start a new chat
      this.startNewChat();
      
      // Reload the chat list
      this.loadChatSessions();
      
      // Show success message
      this.showStatusMessage('✅ Histórico excluído com sucesso!', 'success');
      
      // Ensure focus on input after all operations
      setTimeout(() => {
        document.getElementById('message-input').focus();
      }, 100);
    }
  }

  renderCurrentSession() {
    const messagesContainer = document.getElementById('chat-messages');
    const chatTitle = document.getElementById('chat-title');

    messagesContainer.innerHTML = '';
    chatTitle.textContent = this.currentSession.title || 'New Chat';

    if (this.currentSession.messages.length === 0) {
      messagesContainer.innerHTML = `
        <div class="welcome-message">
          <svg class="welcome-icon" viewBox="0 0 16 16" width="48" height="48" fill="currentColor">
            <path d="M7.5 1.5c-.8 0-1.5.7-1.5 1.5v.5c-1.6.3-3 1.4-3.5 3H2c-.6 0-1 .4-1 1v1c0 .6.4 1 1 1h.5c.5 1.6 1.9 2.7 3.5 3v.5c0 .8.7 1.5 1.5 1.5h1c.8 0 1.5-.7 1.5-1.5v-.5c1.6-.3 3-1.4 3.5-3H14c.6 0 1-.4 1-1V7c0-.6-.4-1-1-1h-.5c-.5-1.6-1.9-2.7-3.5-3V3c0-.8-.7-1.5-1.5-1.5h-1zm0 1h1c.3 0 .5.2.5.5v.8l.3.1c1.4.3 2.5 1.4 2.8 2.8l.1.3h.8c.1 0 .2.1.2.2v1c0 .1-.1.2-.2.2h-.8l-.1.3c-.3 1.4-1.4 2.5-2.8 2.8l-.3.1v.8c0 .3-.2.5-.5.5h-1c-.3 0-.5-.2-.5-.5v-.8l-.3-.1c-1.4-.3-2.5-1.4-2.8-2.8l-.1-.3H2c-.1 0-.2-.1-.2-.2V7c0-.1.1-.2.2-.2h.8l.1-.3c.3-1.4 1.4-2.5 2.8-2.8l.3-.1V3c0-.3.2-.5.5-.5z"/>
          </svg>
          <h2>Welcome to GitHub Copilot Chat</h2>
          <p>Ask me anything! I'm here to help with your coding questions.</p>
        </div>
      `;
    } else {
      this.currentSession.messages.forEach(msg => {
        this.addMessageToUI(msg.role, msg.content);
      });
    }

    this.scrollToBottom();
  }

  updateChatList() {
    const chatList = document.getElementById('chat-list');
    const items = chatList.querySelectorAll('.chat-item');
    
    items.forEach(item => {
      if (item.dataset.sessionId === this.currentSession.id) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });
  }

  async sendMessage() {
    const input = document.getElementById('message-input');
    const message = input.value.trim();

    if (!message || this.isProcessing) return;

    this.isProcessing = true;
    input.value = '';
    input.style.height = 'auto';
    document.getElementById('send-btn').disabled = true;

    // Add user message to UI and session
    this.addMessageToSession('user', message);
    this.addMessageToUI('user', message);

    // Update session title if it's the first message
    if (this.currentSession.messages.length === 1) {
      this.currentSession.title = message.substring(0, 50) + (message.length > 50 ? '...' : '');
      document.getElementById('chat-title').textContent = this.currentSession.title;
    }

    // Show typing indicator
    this.currentResponseDiv = this.addTypingIndicator();

    try {
      // Send to Copilot and get score
      const result = await window.api.sendMessage(message);

      if (result.success) {
        // Display creativity score
        this.showCreativityScore(result.score);
        this.currentSession.creativityScore = Math.max(this.currentSession.creativityScore || 0, result.score);
      } else {
        throw new Error(result.error || 'Failed to send message');
      }
    } catch (error) {
      console.error('Error:', error);
      this.handleError(error.message);
    }
  }

  handleResponseChunk(content) {
    if (this.currentResponseDiv) {
      // Remove typing indicator if present
      const typingIndicator = this.currentResponseDiv.querySelector('.typing-indicator');
      if (typingIndicator) {
        typingIndicator.remove();
      }

      // Add content with markdown rendering
      const contentDiv = this.currentResponseDiv.querySelector('.message-content');
      if (contentDiv) {
        // Store raw content in a data attribute
        const currentText = contentDiv.dataset.rawText || '';
        const newText = currentText + content;
        contentDiv.dataset.rawText = newText;
        
        // Render markdown
        contentDiv.innerHTML = renderMarkdown(newText);
        this.scrollToBottom();
      }
    }
  }

  handleResponseComplete() {
    if (this.currentResponseDiv) {
      const contentDiv = this.currentResponseDiv.querySelector('.message-content');
      const responseText = contentDiv?.dataset.rawText || contentDiv?.textContent || '';

      // Add to session
      this.addMessageToSession('assistant', responseText);

      // Save session
      this.currentSession.updatedAt = new Date().toISOString();
      this.storage.saveSession(this.currentSession);
      this.loadChatSessions();
      this.updateChatList();
    }

    this.isProcessing = false;
    document.getElementById('send-btn').disabled = false;
    this.currentResponseDiv = null;
    document.getElementById('message-input').focus();
  }

  handleError(errorMessage) {
    // Remove typing indicator
    if (this.currentResponseDiv) {
      this.currentResponseDiv.remove();
    }

    // Show error message with retry button
    const messagesContainer = document.getElementById('chat-messages');
    const errorDiv = document.createElement('div');
    errorDiv.className = 'status-message error';
    errorDiv.innerHTML = `
      <div style="margin-bottom: 10px;">${this.escapeHtml(errorMessage)}</div>
      <button class="retry-button" onclick="window.api.retryInitialization(); this.textContent='Reconnecting...'; this.disabled=true;">
        🔄 Retry Connection
      </button>
    `;
    messagesContainer.appendChild(errorDiv);

    this.isProcessing = false;
    document.getElementById('send-btn').disabled = false;
    this.currentResponseDiv = null;
    this.scrollToBottom();
  }

  showStatusMessage(message, type = 'info') {
    const messagesContainer = document.getElementById('chat-messages');
    const statusDiv = document.createElement('div');
    statusDiv.className = `status-message ${type}`;
    statusDiv.textContent = message;
    messagesContainer.appendChild(statusDiv);
    
    // Auto-remove success messages after 3 seconds
    if (type === 'success') {
      // Clear any existing timeout
      if (this.statusMessageTimeout) {
        clearTimeout(this.statusMessageTimeout);
      }
      
      this.statusMessageTimeout = setTimeout(() => {
        if (statusDiv.parentNode) {
          statusDiv.remove();
        }
        this.statusMessageTimeout = null;
      }, 3000);
    }
    
    this.scrollToBottom();
  }

  addMessageToSession(role, content) {
    this.currentSession.messages.push({
      role,
      content,
      timestamp: new Date().toISOString()
    });
  }

  addMessageToUI(role, content) {
    const messagesContainer = document.getElementById('chat-messages');
    
    // Remove welcome message if present
    const welcomeMsg = messagesContainer.querySelector('.welcome-message');
    if (welcomeMsg) {
      welcomeMsg.remove();
    }

    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${role}`;

    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.textContent = role === 'user' ? 'U' : '✨';

    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content markdown-content';
    
    // Render markdown for assistant messages, plain text for user messages
    if (role === 'assistant') {
      contentDiv.innerHTML = renderMarkdown(content);
    } else {
      contentDiv.textContent = content;
    }

    messageDiv.appendChild(avatar);
    messageDiv.appendChild(contentDiv);
    messagesContainer.appendChild(messageDiv);

    this.scrollToBottom();

    return messageDiv;
  }

  addTypingIndicator() {
    const messagesContainer = document.getElementById('chat-messages');
    
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message assistant';

    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.textContent = '✨';

    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content markdown-content';
    contentDiv.dataset.rawText = ''; // Initialize raw text storage
    
    const typingIndicator = document.createElement('div');
    typingIndicator.className = 'typing-indicator';
    typingIndicator.innerHTML = '<span></span><span></span><span></span>';
    
    contentDiv.appendChild(typingIndicator);
    messageDiv.appendChild(avatar);
    messageDiv.appendChild(contentDiv);
    messagesContainer.appendChild(messageDiv);

    this.scrollToBottom();

    return messageDiv;
  }

  showCreativityScore(score) {
    const scoreContainer = document.getElementById('creativity-score');
    const scoreValue = document.getElementById('score-value');
    const scoreFill = document.getElementById('score-fill');

    scoreValue.textContent = score;
    scoreFill.style.width = score + '%';
    scoreContainer.style.display = 'flex';

    // Hide after 5 seconds
    // Clear any existing timeout
    if (this.creativityScoreTimeout) {
      clearTimeout(this.creativityScoreTimeout);
    }
    
    this.creativityScoreTimeout = setTimeout(() => {
      scoreContainer.style.display = 'none';
      this.creativityScoreTimeout = null;
    }, 5000);
  }

  scrollToBottom() {
    const messagesContainer = document.getElementById('chat-messages');
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  new ChatApp();
});
