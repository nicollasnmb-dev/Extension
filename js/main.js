const AppState = {
    theme: 'auto',
    language: 'pt',
    focusMode: false,
    soundPlaying: null,
    sidebarOpen: false
};

document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

async function initializeApp() {
    console.log('🚀 Iniciando Momentum Dashboard...');
    
    
    loadSettings();
    
    initClock();
    initGreeting();
    initTheme();
    initFocusMode();
    initSidebar();
    initSearch();
    initModals();
    
    await loadBackground();
    await loadQuote();
    await loadWeather();
    
    initMainFocus();
    
    checkFirstRun();
    
    console.log('✅ Dashboard carregado!');
}

function initClock() {
    const clockEl = document.getElementById('clock');
    const dateEl = document.getElementById('date');
    
    function updateClock() {
        const now = new Date();
        
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        clockEl.textContent = `${hours}:${minutes}`;
        
        const options = { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        };
        const locale = AppState.language === 'pt' ? 'pt-BR' : 
                      AppState.language === 'es' ? 'es-ES' : 'en-US';
        dateEl.textContent = now.toLocaleDateString(locale, options);
    }
    
    updateClock();
    setInterval(updateClock, 1000);
}

function initGreeting() {
    const greetingEl = document.getElementById('greeting');
    const focusGreetingEl = document.getElementById('focus-greeting');
    
    function updateGreeting() {
        const hour = new Date().getHours();
        const userName = localStorage.getItem('userName') || '';
        
        let greetingText = '';
        
        const greetings = {
            pt: {
                morning: 'Bom dia',
                afternoon: 'Boa tarde',
                evening: 'Boa noite',
                night: 'Boa noite'
            },
            en: {
                morning: 'Good morning',
                afternoon: 'Good afternoon',
                evening: 'Good evening',
                night: 'Good night'
            },
            es: {
                morning: 'Buenos días',
                afternoon: 'Buenas tardes',
                evening: 'Buenas noches',
                night: 'Buenas noches'
            }
        };
        
        const lang = greetings[AppState.language] || greetings.pt;
        
        if (hour >= 5 && hour < 12) {
            greetingText = lang.morning;
        } else if (hour >= 12 && hour < 18) {
            greetingText = lang.afternoon;
        } else if (hour >= 18 && hour < 22) {
            greetingText = lang.evening;
        } else {
            greetingText = lang.night;
        }
        
        if (userName) {
            greetingText += `, ${userName}`;
        }
        
        greetingEl.textContent = greetingText + '!';
        focusGreetingEl.textContent = greetingText + '!';
    }
    
    updateGreeting();
    
    setInterval(updateGreeting, 30000);
}

function initMainFocus() {
    const mainFocusInput = document.getElementById('main-focus');
    const focusMainGoalEl = document.getElementById('focus-main-goal');
    
    const savedFocus = localStorage.getItem('mainFocus');
    if (savedFocus) {
        mainFocusInput.value = savedFocus;
        focusMainGoalEl.textContent = savedFocus;
    }
    
    mainFocusInput.addEventListener('input', (e) => {
        const value = e.target.value;
        localStorage.setItem('mainFocus', value);
        focusMainGoalEl.textContent = value || 'Seu foco aqui...';
    });
    
    mainFocusInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            mainFocusInput.blur();
        }
    });
}

function initTheme() {
    const themeToggle = document.getElementById('theme-toggle');
    const savedTheme = localStorage.getItem('theme') || 'auto';
    
    AppState.theme = savedTheme;
    applyTheme();
    
    themeToggle.addEventListener('click', () => {
        if (AppState.theme === 'light') {
            AppState.theme = 'dark';
        } else if (AppState.theme === 'dark') {
            AppState.theme = 'auto';
        } else {
            AppState.theme = 'light';
        }
        
        localStorage.setItem('theme', AppState.theme);
        applyTheme();
    });
}

function applyTheme() {
    const body = document.body;
    
    if (AppState.theme === 'auto') {
        const hour = new Date().getHours();
        const isDark = hour < 6 || hour >= 18;
        body.setAttribute('data-theme', isDark ? 'dark' : 'light');
    } else {
        body.setAttribute('data-theme', AppState.theme);
    }
}

function initFocusMode() {
    const focusToggle = document.getElementById('focus-toggle');
    const focusModeEl = document.getElementById('focus-mode');
    const mainContent = document.getElementById('main-content');
    
    focusToggle.addEventListener('click', () => {
        AppState.focusMode = !AppState.focusMode;
        
        if (AppState.focusMode) {
            focusModeEl.classList.add('active');
            mainContent.style.display = 'none';
        } else {
            focusModeEl.classList.remove('active');
            mainContent.style.display = 'flex';
        }
    });
    
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && AppState.focusMode) {
            focusToggle.click();
        }
    });
}

function initSidebar() {
    const sidebar = document.querySelector('.sidebar');
    const sidebarToggle = document.getElementById('sidebar-toggle');
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    
    sidebarToggle.addEventListener('click', () => {
        AppState.sidebarOpen = !AppState.sidebarOpen;
        sidebar.classList.toggle('open');
    });
    
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabName = btn.getAttribute('data-tab');
            
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            
            btn.classList.add('active');
            document.getElementById(`${tabName}-tab`).classList.add('active');
        });
    });
}

function initSearch() {
    const searchInput = document.getElementById('search-input');
    const searchEngine = document.getElementById('search-engine');
    
    const savedEngine = localStorage.getItem('searchEngine') || 'google';
    searchEngine.value = savedEngine;
    
    searchEngine.addEventListener('change', (e) => {
        localStorage.setItem('searchEngine', e.target.value);
    });
    
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            performSearch(searchInput.value, searchEngine.value);
        }
    });
}

function performSearch(query, engine) {
    if (!query.trim()) return;
    
    const urls = {
        google: `https://www.google.com/search?q=${encodeURIComponent(query)}`,
        bing: `https://www.bing.com/search?q=${encodeURIComponent(query)}`,
        duckduckgo: `https://duckduckgo.com/?q=${encodeURIComponent(query)}`
    };
    
    window.location.href = urls[engine] || urls.google;
}

function initModals() {
    const settingsToggle = document.getElementById('settings-toggle');
    const settingsModal = document.getElementById('settings-modal');
    const closeSettings = document.getElementById('close-settings');
    
    settingsToggle.addEventListener('click', () => {
        settingsModal.classList.remove('hidden');
    });
    
    closeSettings.addEventListener('click', () => {
        settingsModal.classList.add('hidden');
    });
    
    const soundToggle = document.getElementById('sound-toggle');
    const soundModal = document.getElementById('sound-modal');
    const closeSound = document.getElementById('close-sound');
    
    soundToggle.addEventListener('click', () => {
        soundModal.classList.remove('hidden');
    });
    
    closeSound.addEventListener('click', () => {
        soundModal.classList.add('hidden');
    });
    
    [settingsModal, soundModal].forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.add('hidden');
            }
        });
    });
}

function loadSettings() {
    const language = localStorage.getItem('language') || 'pt';
    const theme = localStorage.getItem('theme') || 'auto';
    
    AppState.language = language;
    AppState.theme = theme;
    
    const langSelect = document.getElementById('language-select');
    if (langSelect) {
        langSelect.value = language;
        langSelect.addEventListener('change', (e) => {
            AppState.language = e.target.value;
            localStorage.setItem('language', e.target.value);
            location.reload(); 
        });
    }
    
    const themeRadios = document.querySelectorAll('input[name="theme"]');
    themeRadios.forEach(radio => {
        if (radio.value === theme) {
            radio.checked = true;
        }
        radio.addEventListener('change', (e) => {
            AppState.theme = e.target.value;
            localStorage.setItem('theme', e.target.value);
            applyTheme();
        });
    });
    
    const unsplashKeyInput = document.getElementById('unsplash-key');
    const weatherKeyInput = document.getElementById('weather-key');
    
    if (unsplashKeyInput) {
        unsplashKeyInput.value = localStorage.getItem('unsplashKey') || '';
        unsplashKeyInput.addEventListener('change', (e) => {
            localStorage.setItem('unsplashKey', e.target.value);
        });
    }
    
    if (weatherKeyInput) {
        weatherKeyInput.value = localStorage.getItem('weatherKey') || '';
        weatherKeyInput.addEventListener('change', (e) => {
            localStorage.setItem('weatherKey', e.target.value);
        });
    }
    
    document.getElementById('export-data')?.addEventListener('click', exportData);
    document.getElementById('import-data')?.addEventListener('click', importData);
    document.getElementById('reset-data')?.addEventListener('click', resetData);
}

function exportData() {
    const data = {
        settings: {
            language: AppState.language,
            theme: AppState.theme,
            searchEngine: localStorage.getItem('searchEngine')
        },
        todos: JSON.parse(localStorage.getItem('todos') || '[]'),
        habits: JSON.parse(localStorage.getItem('habits') || '[]'),
        notes: localStorage.getItem('notes') || '',
        shortcuts: JSON.parse(localStorage.getItem('shortcuts') || '[]'),
        visionBoard: JSON.parse(localStorage.getItem('visionBoard') || '[]'),
        mainFocus: localStorage.getItem('mainFocus') || '',
        userName: localStorage.getItem('userName') || ''
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `momentum-backup-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    alert('Dados exportados com sucesso!');
}

function importData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    
    input.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                
                if (data.settings) {
                    localStorage.setItem('language', data.settings.language || 'pt');
                    localStorage.setItem('theme', data.settings.theme || 'auto');
                    localStorage.setItem('searchEngine', data.settings.searchEngine || 'google');
                }
                
                localStorage.setItem('todos', JSON.stringify(data.todos || []));
                localStorage.setItem('habits', JSON.stringify(data.habits || []));
                localStorage.setItem('notes', data.notes || '');
                localStorage.setItem('shortcuts', JSON.stringify(data.shortcuts || []));
                localStorage.setItem('visionBoard', JSON.stringify(data.visionBoard || []));
                localStorage.setItem('mainFocus', data.mainFocus || '');
                localStorage.setItem('userName', data.userName || '');
                
                alert('Dados importados com sucesso!');
                location.reload();
            } catch (err) {
                alert('Erro ao importar dados: ' + err.message);
            }
        };
        reader.readAsText(file);
    });
    
    input.click();
}

function resetData() {
    if (!confirm('Tem certeza que deseja apagar TODOS os dados? Esta ação não pode ser desfeita!')) {
        return;
    }
    
    localStorage.clear();
    alert('Todos os dados foram apagados!');
    location.reload();
}

function checkFirstRun() {
    const firstRun = localStorage.getItem('firstRun');
    
    if (!firstRun) {
        showOnboarding();
        localStorage.setItem('firstRun', 'false');
    }
}

function showOnboarding() {
    const userName = prompt('Bem-vindo ao Momentum Dashboard! 🌊\n\nQual é o seu nome?');
    
    if (userName && userName.trim()) {
        localStorage.setItem('userName', userName.trim());
        alert(`Olá, ${userName}! 👋\n\nDicas rápidas:\n\n✨ Digite seu foco principal no centro\n📝 Use a sidebar (→) para tarefas e notas\n🎨 Mude o tema com o ícone ☀️\n🎯 Modo foco para concentração máxima\n\nAproveite!`);
        location.reload();
    }
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

setInterval(() => {
    if (AppState.theme === 'auto') {
        applyTheme();
    }
}, 3600000); 