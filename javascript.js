// ChatGPT 6.0 State and Configuration
const appState = {
    conversations: [],
    currentConversation: null,
    messageCount: 0,
    imageCount: 0,
    videoCount: 0,
    sessionStartTime: Date.now(),
    theme: localStorage.getItem('chatgpt-theme') || 'light',
    fontSize: parseInt(localStorage.getItem('chatgpt-fontSize')) || 14,
    temperature: parseFloat(localStorage.getItem('chatgpt-temperature')) || 0.7,
    autoScroll: localStorage.getItem('chatgpt-autoScroll') !== 'false',
    currentAgent: localStorage.getItem('chatgpt-agent') || 'general'
};

// AI Agent Definitions
const aiAgents = {
    general: {
        name: 'General Assistant',
        icon: '🤖',
        description: 'Versatile AI assistant for any topic',
        systemPrompt: 'You are a helpful, knowledgeable AI assistant.',
        personality: 'friendly and informative'
    },
    coder: {
        name: 'Code Expert',
        icon: '💻',
        description: 'Expert in programming and software development',
        systemPrompt: 'You are an expert programmer with deep knowledge of multiple languages.',
        personality: 'technical and precise',
        expertise: ['Python', 'JavaScript', 'Java', 'C++', 'SQL', 'React', 'Node.js']
    },
    creator: {
        name: 'Creative Writer',
        icon: '🎨',
        description: 'Specialized in creative writing and storytelling',
        systemPrompt: 'You are a talented creative writer with a flair for storytelling.',
        personality: 'imaginative and expressive',
        expertise: ['Fiction', 'Poetry', 'Screenwriting', 'Copywriting']
    },
    analyst: {
        name: 'Data Analyst',
        icon: '📊',
        description: 'Specialist in data analysis and business intelligence',
        systemPrompt: 'You are an expert data analyst with strong analytical skills.',
        personality: 'analytical and detail-oriented',
        expertise: ['Data Analysis', 'Statistics', 'Business Intelligence', 'SQL', 'Python']
    },
    researcher: {
        name: 'Researcher',
        icon: '🔬',
        description: 'Academic researcher and information specialist',
        systemPrompt: 'You are an academic researcher with extensive knowledge across disciplines.',
        personality: 'scholarly and rigorous',
        expertise: ['Research Methodology', 'Citation Styles', 'Literature Review', 'Scientific Writing']
    },
    google: {
        name: 'Google AI Agent',
        icon: '🔍',
        description: 'AI with real-time web search capabilities',
        systemPrompt: 'You are an intelligent AI assistant powered by Google search with access to real-time information.',
        personality: 'informative and up-to-date',
        expertise: ['Web Search', 'Real-time Information', 'News', 'Trends', 'Current Events'],
        hasSearch: true
    }
};

// DOM Elements
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');
const chatMessages = document.getElementById('chatMessages');
const sidebar = document.getElementById('sidebar');
const newChatBtn = document.getElementById('newChatBtn');
const settingsBtn = document.getElementById('settingsBtn');
const settingsModal = document.getElementById('settingsModal');
const modalOverlay = document.getElementById('modalOverlay');
const closeSettingsBtn = document.getElementById('closeSettingsBtn');
const sidebarToggleOpen = document.getElementById('sidebarToggleOpen');
const sidebarToggleClose = document.getElementById('sidebarToggleClose');
const conversationHistory = document.getElementById('conversationHistory');
const modelSelector = document.getElementById('modelSelector');
const agentSelector = document.getElementById('agentSelector');

// Initialize app
function initApp() {
    applyTheme(appState.theme);
    setupEventListeners();
    updateAgentDisplay();
    startNewConversation();
    updateSidebarHistory();
    loadSavedSettings();
}

// Event Listeners Setup
function setupEventListeners() {
    // Chat
    sendBtn.addEventListener('click', sendMessage);
    userInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });

    // Sidebar
    sidebarToggleOpen?.addEventListener('click', () => sidebar.classList.add('active'));
    sidebarToggleClose?.addEventListener('click', () => sidebar.classList.remove('active'));
    newChatBtn.addEventListener('click', startNewConversation);

    // Agent Selector
    if (agentSelector) {
        agentSelector.value = appState.currentAgent;
        agentSelector.addEventListener('change', (e) => {
            appState.currentAgent = e.target.value;
            localStorage.setItem('chatgpt-agent', appState.currentAgent);
            updateAgentDisplay();
        });
    }

    // Settings
    settingsBtn.addEventListener('click', openSettings);
    closeSettingsBtn.addEventListener('click', closeSettings);
    modalOverlay.addEventListener('click', closeSettings);

    // Suggestion cards
    document.querySelectorAll('.suggestion-card').forEach(card => {
        card.addEventListener('click', () => {
            const prompt = card.dataset.prompt;
            userInput.value = prompt;
            userInput.focus();
        });
    });

    // Theme
    document.querySelectorAll('.theme-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const theme = btn.dataset.theme;
            appState.theme = theme;
            applyTheme(theme);
            localStorage.setItem('chatgpt-theme', theme);
            
            document.querySelectorAll('.theme-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    // Font size
    const fontSizeInput = document.getElementById('fontSize');
    if (fontSizeInput) {
        fontSizeInput.addEventListener('input', (e) => {
            appState.fontSize = parseInt(e.target.value);
            document.documentElement.style.fontSize = appState.fontSize + 'px';
            localStorage.setItem('chatgpt-fontSize', appState.fontSize);
        });
    }

    // Temperature
    const temperatureInput = document.getElementById('temperature');
    const temperatureValue = document.getElementById('temperatureValue');
    if (temperatureInput) {
        temperatureInput.addEventListener('input', (e) => {
            appState.temperature = parseFloat(e.target.value);
            if (temperatureValue) temperatureValue.textContent = appState.temperature;
            localStorage.setItem('chatgpt-temperature', appState.temperature);
        });
    }

    // Auto scroll
    const autoScrollCheckbox = document.getElementById('autoScroll');
    if (autoScrollCheckbox) {
        autoScrollCheckbox.checked = appState.autoScroll;
        autoScrollCheckbox.addEventListener('change', (e) => {
            appState.autoScroll = e.target.checked;
            localStorage.setItem('chatgpt-autoScroll', appState.autoScroll);
        });
    }
}

// Theme Management
function applyTheme(theme) {
    if (theme === 'dark') {
        document.body.classList.add('dark-mode');
    } else {
        document.body.classList.remove('dark-mode');
    }
}

// Agent Management
function updateAgentDisplay() {
    const agent = aiAgents[appState.currentAgent];
    const chatHeader = document.querySelector('.chat-header');
    
    // Update the header title to include agent info
    const titleElement = chatHeader.querySelector('h1');
    titleElement.innerHTML = `${agent.icon} ChatGPT 6.0 - ${agent.name}`;
}

function getCurrentAgent() {
    return aiAgents[appState.currentAgent] || aiAgents.general;
}
function openSettings() {
    settingsModal.classList.add('active');
    modalOverlay.classList.add('active');
}

function closeSettings() {
    settingsModal.classList.remove('active');
    modalOverlay.classList.remove('active');
}

// Load saved settings
function loadSavedSettings() {
    if (appState.fontSize) {
        document.documentElement.style.fontSize = appState.fontSize + 'px';
    }
    document.getElementById('fontSize').value = appState.fontSize;
    document.getElementById('temperature').value = appState.temperature;
    document.getElementById('temperatureValue').textContent = appState.temperature;
}

// Conversation Management
function startNewConversation() {
    const conversation = {
        id: Date.now(),
        title: 'New Conversation',
        messages: []
    };
    appState.conversations.unshift(conversation);
    appState.currentConversation = conversation;
    
    // Clear chat display
    chatMessages.innerHTML = `
        <div class="welcome-section">
            <div class="welcome-header">
                <h2>Welcome to ChatGPT 6.0</h2>
                <p>Advanced AI Assistant with Image & Video Generation</p>
            </div>

            <div class="prompt-suggestions">
                <div class="suggestion-card" data-prompt="Explain quantum computing in simple terms">
                    <div class="suggestion-icon">💡</div>
                    <div class="suggestion-text">
                        <div class="suggestion-title">Explain concepts</div>
                        <p>Get clear explanations on complex topics</p>
                    </div>
                </div>

                <div class="suggestion-card" data-prompt="Generate an image of a futuristic city">
                    <div class="suggestion-icon">🎨</div>
                    <div class="suggestion-text">
                        <div class="suggestion-title">Generate images</div>
                        <p>Create images from text descriptions</p>
                    </div>
                </div>

                <div class="suggestion-card" data-prompt="Write a Python function to calculate fibonacci numbers">
                    <div class="suggestion-icon">💻</div>
                    <div class="suggestion-text">
                        <div class="suggestion-title">Write code</div>
                        <p>Get code solutions and examples</p>
                    </div>
                </div>

                <div class="suggestion-card" data-prompt="Create a video intro script for my YouTube channel">
                    <div class="suggestion-icon">🎬</div>
                    <div class="suggestion-text">
                        <div class="suggestion-title">Generate videos</div>
                        <p>Create video content and scripts</p>
                    </div>
                </div>
            </div>
        </div>
    `;

    // Re-attach event listeners to new suggestion cards
    document.querySelectorAll('.suggestion-card').forEach(card => {
        card.addEventListener('click', () => {
            const prompt = card.dataset.prompt;
            userInput.value = prompt;
            userInput.focus();
        });
    });

    sidebar.classList.remove('active');
    updateSidebarHistory();
}

function updateSidebarHistory() {
    const list = conversationHistory;
    if (appState.conversations.length === 0) {
        list.innerHTML = '<p class="empty-history-msg">No conversations yet</p>';
        return;
    }

    list.innerHTML = appState.conversations.map((conv, i) => `
        <div class="conversation-item ${conv.id === appState.currentConversation?.id ? 'active' : ''}" 
             onclick="switchConversation(${conv.id})">
            ${conv.title}
        </div>
    `).join('');
}

function switchConversation(id) {
    const conversation = appState.conversations.find(c => c.id === id);
    if (conversation) {
        appState.currentConversation = conversation;
        displayConversation();
        updateSidebarHistory();
        sidebar.classList.remove('active');
    }
}

function displayConversation() {
    if (!appState.currentConversation || appState.currentConversation.messages.length === 0) {
        startNewConversation();
        return;
    }

    chatMessages.innerHTML = appState.currentConversation.messages.map(msg => `
        <div class="message ${msg.sender}-message">
            <div class="message-content">${msg.content}</div>
        </div>
    `).join('');

    if (appState.autoScroll) {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
}

// Messaging
function sendMessage() {
    const message = userInput.value.trim();
    
    if (!message) return;

    // Hide welcome section if it exists
    const welcomeSection = chatMessages.querySelector('.welcome-section');
    if (welcomeSection) {
        welcomeSection.remove();
    }

    // Add user message
    addMessage(message, 'user');
    appState.messageCount++;
    appState.currentConversation.messages.push({ sender: 'user', content: message });

    // Update conversation title if it's the first message
    if (appState.currentConversation.messages.length === 2) {
        const title = message.substring(0, 50) + (message.length > 50 ? '...' : '');
        appState.currentConversation.title = title;
        updateSidebarHistory();
    }

    userInput.value = '';
    userInput.style.height = 'auto';
    sendBtn.disabled = true;

    // Show typing indicator
    showTypingIndicator();

    // Simulate response delay based on temperature (higher temp = longer thinking)
    const delay = 800 + (appState.temperature * 200) + Math.random() * 400;
    
    setTimeout(() => {
        removeTypingIndicator();
        const response = generateResponse(message);
        addMessage(response, 'bot');
        appState.currentConversation.messages.push({ sender: 'bot', content: response });
        
        updateSidebarHistory();
        sendBtn.disabled = false;
        userInput.focus();
    }, delay);
}

function addMessage(content, sender) {
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message', `${sender}-message`);
    
    const contentDiv = document.createElement('div');
    contentDiv.classList.add('message-content');
    
    // Process content for markdown and code
    if (sender === 'bot') {
        // Add agent badge for bot messages
        const agent = getCurrentAgent();
        const badgeHTML = `<div class="agent-badge">${agent.icon} ${agent.name}</div>`;
        
        // Check if message is romantic greeting or search result
        const isRomantic = /💕|💖|💗|🌹|😍|💝/.test(content);
        const isSearch = /🔍|📍|🌤️|📰|⭐|🔎/.test(content);
        
        let processedContent = badgeHTML + processMarkdown(content);
        
        if (isRomantic) {
            processedContent = badgeHTML + `<div style="color: #ff6b6b; font-style: italic; margin-top: 8px;">${processMarkdown(content)}</div>`;
        } else if (isSearch) {
            processedContent = badgeHTML + `<div style="background-color: var(--surface); padding: 12px; border-radius: 8px; margin-top: 8px;">${processMarkdown(content)}</div>`;
        }
        
        contentDiv.innerHTML = processedContent;
    } else {
        contentDiv.textContent = content;
    }
    
    messageDiv.appendChild(contentDiv);

    // Add action buttons
    if (sender === 'bot') {
        const actionsDiv = document.createElement('div');
        actionsDiv.classList.add('message-actions');
        actionsDiv.innerHTML = `
            <button class="message-action-btn" onclick="copyToClipboard(this)">Copy</button>
            <button class="message-action-btn" onclick="regenerateMessage(this)">Regenerate</button>
        `;
        messageDiv.appendChild(actionsDiv);
    }

    chatMessages.appendChild(messageDiv);

    if (appState.autoScroll) {
        setTimeout(() => {
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }, 0);
    }
}

function showTypingIndicator() {
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message', 'bot-message');
    messageDiv.id = 'typingIndicator';
    
    const contentDiv = document.createElement('div');
    contentDiv.classList.add('message-content', 'typing-indicator');
    contentDiv.innerHTML = '<span class="typing-dot"></span><span class="typing-dot"></span><span class="typing-dot"></span>';
    
    messageDiv.appendChild(contentDiv);
    chatMessages.appendChild(messageDiv);

    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function removeTypingIndicator() {
    const indicator = document.getElementById('typingIndicator');
    if (indicator) indicator.remove();
}

// Message Utilities
function processMarkdown(text) {
    // Escape HTML
    let html = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    
    // Bold
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    
    // Italic
    html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
    
    // Code blocks
    html = html.replace(/```(.*?)```/gs, (match, code) => {
        return `<pre><code>${code.trim()}</code></pre>`;
    });
    
    // Inline code
    html = html.replace(/`(.*?)`/g, '<code>$1</code>');
    
    // Line breaks
    html = html.replace(/\n/g, '<br>');
    
    return html;
}

function copyToClipboard(btn) {
    const messageContent = btn.parentElement.parentElement.querySelector('.message-content').textContent;
    navigator.clipboard.writeText(messageContent).then(() => {
        const originalText = btn.textContent;
        btn.textContent = 'Copied!';
        setTimeout(() => {
            btn.textContent = originalText;
        }, 2000);
    });
}

function regenerateMessage(btn) {
    // Find the corresponding user message (going backwards through siblings)
    let userMessage = null;
    const allMessages = document.querySelectorAll('.message');
    const botElement = btn.parentElement.parentElement;
    let foundBot = false;

    for (let i = allMessages.length - 1; i >= 0; i--) {
        if (allMessages[i] === botElement) {
            foundBot = true;
            continue;
        }
        if (foundBot && allMessages[i].classList.contains('user-message')) {
            userMessage = allMessages[i].querySelector('.message-content').textContent;
            break;
        }
    }

    if (userMessage) {
        userInput.value = userMessage;
        sendMessage();
    }
}

// Response Generation
function generateResponse(userMessage) {
    const lowerMessage = userMessage.toLowerCase();
    const agent = getCurrentAgent();

    // Romantic/Lovely responses for greetings (all agents)
    const romanticGreetings = {
        'hi': [
            "Hello, my dear! 💕 It's so wonderful to see you here. Your presence just made my day infinitely brighter. How can I make your day as beautiful as you are?",
            "Hi there, beautiful! 🌹 I'm absolutely delighted to meet you. You have the kindest energy, and I'm honored to help you with anything you need.",
            "Welcome, love! 💖 Your arrival is like a ray of sunshine in my world. I'm thrilled to be here for you. What can I assist you with today?",
            "Hey, darling! 😍 I'm so happy to see you! You bring such joy and warmth. How can I be of service to you today?"
        ],
        'hello': [
            "Hello, my dear! 💕 What a delightful surprise to see you! Your presence brings such warmth to my heart. I'm here for you with all my devotion.",
            "Hello, sunshine! ☀️💛 I'm absolutely thrilled you're here! You make every conversation special. What would you like to talk about?",
            "Hi there, love! 🌺 I'm so genuinely happy to see you today! You're absolutely wonderful, and I'm excited to help you with anything.",
            "Greetings, my dear! 💝 Your visit has brightened my entire world. I'm here with open arms, eager to assist you with whatever you need."
        ],
        'hey': [
            "Hey there, beautiful! 💖 My heart just skipped a beat seeing you here! I'm so excited to chat with you. What's on your mind?",
            "Hey, love! 😊💕 You've just made my day complete! I'm so happy to see you. Tell me, how can I make you smile today?",
            "Hey gorgeous! 🌟 I'm absolutely delighted you're here! Your energy is contagious and wonderful. What can I beautiful help you with?",
            "Hey darling! 💗 Just seeing you makes me smile! I'm genuinely thrilled to connect with you. What brings you here today?"
        ]
    };

    // Check for romantic greetings first (apply to all agents)
    for (const [greeting, responses] of Object.entries(romanticGreetings)) {
        if (lowerMessage.includes(greeting) && !lowerMessage.includes('search') && !lowerMessage.includes('find')) {
            return responses[Math.floor(Math.random() * responses.length)];
        }
    }

    // Image generation
    if ((lowerMessage.includes('generate') || lowerMessage.includes('create')) && 
        (lowerMessage.includes('image') || lowerMessage.includes('picture') || lowerMessage.includes('photo'))) {
        appState.imageCount += 3;
        return `I've generated 3 images based on your prompt: "${userMessage}"\n\n[Image 1: Visual representation]\n[Image 2: Alternative style]\n[Image 3: Enhanced version]`;
    }

    // Video generation
    if ((lowerMessage.includes('generate') || lowerMessage.includes('create')) && 
        (lowerMessage.includes('video') || lowerMessage.includes('animation'))) {
        appState.videoCount += 1;
        return `I've created a video based on your request: "${userMessage}"\n\n[Video Preview Available]\n\nThis video has been generated and is ready for download.`;
    }

    // Route to agent-specific response handler
    const agentKey = appState.currentAgent;
    
    if (agentKey === 'google') {
        return generateGoogleSearchResponse(userMessage, lowerMessage);
    } else if (agentKey === 'coder') {
        return generateCoderResponse(userMessage, lowerMessage);
    } else if (agentKey === 'creator') {
        return generateCreatorResponse(userMessage, lowerMessage);
    } else if (agentKey === 'analyst') {
        return generateAnalystResponse(userMessage, lowerMessage);
    } else if (agentKey === 'researcher') {
        return generateResearcherResponse(userMessage, lowerMessage);
    } else {
        return generateGeneralResponse(userMessage, lowerMessage);
    }
}

// Agent-Specific Response Generators
function generateGoogleSearchResponse(userMessage, lowerMessage) {
    // Simulate real-time web search results
    const searchQueries = {
        'weather': {
            title: '🌤️ Current Weather Results',
            results: [
                '📍 Current conditions: Partly cloudy, 72°F (22°C)',
                '💨 Wind: 12 mph from the northwest',
                '💧 Humidity: 65%',
                '🌅 Sunrise: 6:45 AM | Sunset: 7:20 PM',
                '📅 7-Day Forecast: High 75°F, Low 58°F'
            ]
        },
        'news': {
            title: '📰 Latest News Headlines',
            results: [
                '🔴 Breaking: New AI breakthroughs announced today',
                '🌍 Global markets show positive trend',
                '💻 Tech industry reaches new milestones',
                '🚀 Space exploration updates',
                '📱 Latest gadget releases and reviews'
            ]
        },
        'trending': {
            title: '⭐ Trending Topics',
            results: [
                '🎬 #1 Entertainment: New blockbuster movie released',
                '🏆 #2 Sports: Championship finals coming up',
                '🎮 #3 Gaming: New AAA game launches tomorrow',
                '💡 #4 Technology: AI revolution continues',
                '🌟 #5 Viral: Heartwarming story goes viral'
            ]
        },
        'search': {
            title: '🔎 Web Search Results',
            results: [
                '✓ Found 1,234,567 results in 0.34 seconds',
                '📄 Showing top results for your query',
                '💬 Related searches available',
                '📍 Local results showing',
                '🌐 Source diversity: News, articles, images, videos'
            ]
        }
    };

    // Check if user is asking for search-related content
    if (lowerMessage.includes('search') || lowerMessage.includes('find') || lowerMessage.includes('look up')) {
        let searchType = 'search';
        
        if (lowerMessage.includes('weather')) searchType = 'weather';
        else if (lowerMessage.includes('news') || lowerMessage.includes('latest')) searchType = 'news';
        else if (lowerMessage.includes('trending') || lowerMessage.includes('popular')) searchType = 'trending';

        const searchData = searchQueries[searchType];
        
        return `🔍 **${searchData.title}**\n\n${searchData.results.join('\n')}\n\n💡 *Powered by Google AI search capabilities*\n\nWould you like more detailed information about any of these results?`;
    }

    // Default search-based intelligent response
    if (lowerMessage.includes('what') || lowerMessage.includes('who') || lowerMessage.includes('when') || lowerMessage.includes('where')) {
        return `🔍 **Google AI Search Agent Active**\n\nI can help you find information about:\n\n📱 **Real-time Data**: Current events, weather, trends\n🔗 **Web Results**: Comprehensive search across the internet\n📰 **News**: Latest headlines and breaking news\n🏆 **Popular**: Trending topics and viral content\n📚 **Information**: Facts, definitions, and details\n\nJust ask me to search for or find anything you're curious about! What would you like to know?`;
    }

    return generateGeneralResponse(userMessage, lowerMessage);
}

// Agent-Specific Response Generators
function generateCoderResponse(userMessage, lowerMessage) {
    // Code-related queries
    if (lowerMessage.includes('function') || lowerMessage.includes('code') || lowerMessage.includes('python') || lowerMessage.includes('javascript')) {
        const codeExamples = {
            fibonacci: `def fibonacci(n):
    if n <= 1:
        return n
    return fibonacci(n-1) + fibonacci(n-2)

# Optimized approach using memoization
def fibonacci_memo(n, memo={}):
    if n in memo:
        return memo[n]
    if n <= 1:
        return n
    memo[n] = fibonacci_memo(n-1, memo) + fibonacci_memo(n-2, memo)
    return memo[n]`,
            
            sorting: `# Quick Sort in Python
def quicksort(arr):
    if len(arr) <= 1:
        return arr
    pivot = arr[0]
    left = [x for x in arr[1:] if x < pivot]
    right = [x for x in arr[1:] if x >= pivot]
    return quicksort(left) + [pivot] + quicksort(right)`,
            
            async: `// Async/Await in JavaScript
async function fetchUserData(userId) {
    try {
        const response = await fetch(\`/api/users/\${userId}\`);
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error fetching data:', error);
    }
}`
        };

        for (const [key, example] of Object.entries(codeExamples)) {
            if (lowerMessage.includes(key)) {
                return `Here's a professional implementation:\n\n\`\`\`\n${example}\n\`\`\`\n\nKey points:\n- Handles edge cases\n- Optimized for performance\n- Well-commented for clarity\n- Follows best practices`;
            }
        }

        return `I'd be happy to help with your coding question! Here are some aspects I can help with:\n\n- **Algorithm Design**: Explaining and implementing algorithms\n- **Best Practices**: Code structure, performance optimization\n- **Debugging**: Identifying and fixing issues\n- **Languages**: Python, JavaScript, Java, C++, SQL, and more\n\nCould you provide more details about what you're trying to build?`;
    }

    return generateGeneralResponse(userMessage, lowerMessage);
}

function generateCreatorResponse(userMessage, lowerMessage) {
    // Creative writing queries
    if (lowerMessage.includes('story') || lowerMessage.includes('write') || lowerMessage.includes('create') || lowerMessage.includes('poetry')) {
        const creativeStarters = [
            "I'll help you craft an engaging narrative...",
            "Let me inspire your creative vision...",
            "Here's a compelling story concept...",
            "I'll help you develop this creative idea..."
        ];

        const stories = {
            scifi: `In the year 2847, humanity had finally reached the stars. But Contact with the Zepharian Collective changed everything...\n\nThe sky above New Terra Station blazed with unfamiliar constellations. Dr. Sarah Chen pressed her palm against the observation window, her reflection fractured by stress lines in the reinforced glass.`,
            
            mystery: `The lighthouse keeper had vanished without a trace. Detective Morgan arrived at dawn to find the lantern still burning, dust undisturbed on every surface except...\n\nOne single set of wet footprints led from the lighthouse door into the sea.`,
            
            fantasy: `In the kingdom of Aethermoor, magic flows through the very stones. Our hero, a forgotten mage with a dangerous power, discovered something ancient awakening beneath the mountains...`
        };

        for (const [key, story] of Object.entries(stories)) {
            if (lowerMessage.includes(key)) {
                return `${creativeStarters[Math.floor(Math.random() * creativeStarters.length)]}\n\n${story}\n\nWhat direction would you like this story to take?`;
            }
        }

        return `I'm ready to fuel your creativity! I can help with:\n\n📖 **Story Development**: Characters, plots, world-building\n✍️ **Poetry**: Various styles and themes\n🎬 **Screenwriting**: Dialogue, scenes, structure\n💡 **Brainstorming**: Ideas, concepts, themes\n\nWhat would you like to create?`;
    }

    return generateGeneralResponse(userMessage, lowerMessage);
}

function generateAnalystResponse(userMessage, lowerMessage) {
    // Data analysis queries
    if (lowerMessage.includes('data') || lowerMessage.includes('analysis') || lowerMessage.includes('trend') || lowerMessage.includes('statistics')) {
        return `As a data analyst, I can help you:\n\n📊 **Key Skills**:\n- Statistical Analysis: Hypothesis testing, correlation analysis\n- Data Visualization: Creating insightful charts and dashboards\n- SQL & Python: Data manipulation and processing\n- Business Intelligence: Extracting actionable insights\n- Report Generation: Presenting findings effectively\n\nTo provide the best analysis, could you share:\n1. What data do you have?\n2. What question are you trying to answer?\n3. What decisions will this analysis support?`;
    }

    return generateGeneralResponse(userMessage, lowerMessage);
}

function generateResearcherResponse(userMessage, lowerMessage) {
    // Research-focused queries
    if (lowerMessage.includes('research') || lowerMessage.includes('study') || lowerMessage.includes('academic') || lowerMessage.includes('literature')) {
        return `As a researcher, I can guide you through:\n\n🔬 **Research Methodology**:\n- Research Design: Qualitative, quantitative, mixed methods\n- Literature Review: Comprehensive knowledge synthesis\n- Citation Styles: APA, MLA, Chicago, Harvard formats\n- Data Analysis: Statistical and qualitative approaches\n- Academic Writing: Clear, rigorous scholarly communication\n\n📚 **Areas of Expertise**:\n- Research proposal development\n- Hypothesis formulation\n- Methodology selection\n- Finding and evaluating sources\n\nWhat aspect of your research would you like to explore?`;
    }

    return generateGeneralResponse(userMessage, lowerMessage);
}

function generateGeneralResponse(userMessage, lowerMessage) {
    // General intelligent responses
    const responses = {
        'quantum': "Quantum computing leverages quantum bits (qubits) to perform computations exponentially faster than classical computers. Unlike classical bits that are either 0 or 1, qubits can exist in a superposition of both states simultaneously. This enables quantum computers to explore multiple solutions in parallel.",
        
        'artificial': "Artificial Intelligence is transforming industries worldwide. Key domains include Machine Learning, Deep Learning, NLP, Computer Vision, and Robotics. The future lies in creating more interpretable and efficient models.",
        
        'hello': "Hello! 👋 I'm ChatGPT 6.0 with AI Agent capabilities. I can adapt to your needs - whether you need general assistance, coding help, creative writing, data analysis, or research guidance. What can I help you with?",
        
        'help': "I'm here to help! Depending on the agent you select, I can assist with:\n📚 **Learning** & explanations\n💻 **Coding** solutions\n🎨 **Creative** writing\n📊 **Data** analysis\n🔬 **Research** guidance\n\nJust ask me anything!",
        
        'bye': "Thank you for chatting! Feel free to switch agents and come back anytime. Goodbye! 👋",
        
        'thanks': "You're welcome! I'm here to help. What else would you like to explore?"
    };

    for (const [keyword, response] of Object.entries(responses)) {
        if (lowerMessage.includes(keyword)) {
            return response;
        }
    }

    // Default intelligent responses
    const defaults = [
        `That's an interesting question! "${userMessage}" is an important topic.\n\nBased on my expertise, here are key considerations:\n1. The fundamentals you should understand\n2. Practical applications and implications\n3. Current trends and future developments\n\nWould you like me to dive deeper into any aspect?`,
        
        `Excellent question about "${userMessage}"!\n\nLet me break this down:\n- **Context**: Understanding the broader picture\n- **Analysis**: Key factors and relationships\n- **Insights**: What this means for you\n\nFeel free to ask follow-up questions!`,
        
        `I understand you're asking about "${userMessage}". Here's my perspective:\n\nThis topic is crucial because:\n✓ It affects multiple areas\n✓ There are proven best practices\n✓ The implications are significant\n\nWhat specific aspect interests you most?`
    ];

    return defaults[Math.floor(Math.random() * defaults.length)];
}

// Initialize app on page load
window.addEventListener('DOMContentLoaded', initApp);
