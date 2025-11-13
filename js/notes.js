// ===== NOTES.JS - Gerenciamento de Notas Rápidas =====

const NotesManager = {
    content: '',
    saveTimeout: null,
    autoSaveDelay: 1000, // 1 segundo
    lastSaved: null,
};

// ===== INICIALIZAR NOTAS =====
function initNotes() {
    console.log('📝 Inicializando Bloco de Notas...');
    
    // Carregar notas do localStorage
    loadNotes();
    
    // Setup event listeners
    setupNotesListeners();
    
    // Adicionar ferramentas
    addNotesToolbar();
    
    console.log('✅ Bloco de Notas inicializado');
}

// ===== CARREGAR NOTAS DO LOCALSTORAGE =====
function loadNotes() {
    const notesArea = document.getElementById('notes-area');
    
    if (!notesArea) return;
    
    const savedNotes = localStorage.getItem('notes');
    
    if (savedNotes) {
        notesArea.value = savedNotes;
        NotesManager.content = savedNotes;
    }
    
    // Carregar última data de salvamento
    const lastSaved = localStorage.getItem('notesLastSaved');
    if (lastSaved) {
        NotesManager.lastSaved = new Date(lastSaved);
        updateSaveIndicator();
    }
}

// ===== SALVAR NOTAS NO LOCALSTORAGE =====
function saveNotes() {
    const notesArea = document.getElementById('notes-area');
    
    if (!notesArea) return;
    
    const content = notesArea.value;
    
    localStorage.setItem('notes', content);
    localStorage.setItem('notesLastSaved', new Date().toISOString());
    
    NotesManager.content = content;
    NotesManager.lastSaved = new Date();
    
    updateSaveIndicator();
    showSaveNotification();
}

// ===== SETUP EVENT LISTENERS =====
function setupNotesListeners() {
    const notesArea = document.getElementById('notes-area');
    
    if (!notesArea) return;
    
    // Auto-save ao digitar (com debounce)
    notesArea.addEventListener('input', (e) => {
        // Limpar timeout anterior
        if (NotesManager.saveTimeout) {
            clearTimeout(NotesManager.saveTimeout);
        }
        
        // Criar novo timeout
        NotesManager.saveTimeout = setTimeout(() => {
            saveNotes();
        }, NotesManager.autoSaveDelay);
        
        // Atualizar contador de caracteres
        updateCharCount();
    });
    
    // Prevenir perda de dados ao sair
    window.addEventListener('beforeunload', (e) => {
        const notesArea = document.getElementById('notes-area');
        if (notesArea && notesArea.value !== NotesManager.content) {
            // Salvar antes de sair
            saveNotes();
        }
    });
    
    // Atalhos de teclado
    notesArea.addEventListener('keydown', handleKeyboardShortcuts);
}

// ===== ATALHOS DE TECLADO =====
function handleKeyboardShortcuts(e) {
    // Ctrl/Cmd + S para salvar
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        saveNotes();
        return;
    }
    
    // Ctrl/Cmd + B para negrito
    if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
        e.preventDefault();
        formatText('bold');
        return;
    }
    
    // Ctrl/Cmd + I para itálico
    if ((e.ctrlKey || e.metaKey) && e.key === 'i') {
        e.preventDefault();
        formatText('italic');
        return;
    }
}

// ===== FORMATAR TEXTO =====
function formatText(format) {
    const notesArea = document.getElementById('notes-area');
    
    if (!notesArea) return;
    
    const start = notesArea.selectionStart;
    const end = notesArea.selectionEnd;
    const selectedText = notesArea.value.substring(start, end);
    
    if (!selectedText) return;
    
    let formattedText = selectedText;
    
    switch (format) {
        case 'bold':
            formattedText = `**${selectedText}**`;
            break;
        case 'italic':
            formattedText = `*${selectedText}*`;
            break;
        case 'strikethrough':
            formattedText = `~~${selectedText}~~`;
            break;
        case 'code':
            formattedText = `\`${selectedText}\``;
            break;
    }
    
    // Substituir texto
    notesArea.value = notesArea.value.substring(0, start) + formattedText + notesArea.value.substring(end);
    
    // Restaurar seleção
    notesArea.selectionStart = start;
    notesArea.selectionEnd = start + formattedText.length;
    
    // Salvar
    saveNotes();
}

// ===== ADICIONAR TOOLBAR =====
function addNotesToolbar() {
    const notesTab = document.getElementById('notes-tab');
    
    if (!notesTab) return;
    
    // Criar toolbar
    const toolbar = document.createElement('div');
    toolbar.className = 'notes-toolbar';
    toolbar.style.cssText = `
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 10px;
        padding: 10px;
        background: var(--input-bg);
        border-radius: 8px;
        gap: 10px;
    `;
    
    // Botões de formatação
    const formatButtons = document.createElement('div');
    formatButtons.style.cssText = `
        display: flex;
        gap: 5px;
    `;
    
    const formats = [
        { name: 'bold', icon: 'B', title: 'Negrito (Ctrl+B)' },
        { name: 'italic', icon: 'I', title: 'Itálico (Ctrl+I)' },
        { name: 'strikethrough', icon: 'S', title: 'Tachado' },
        { name: 'code', icon: '</>', title: 'Código' }
    ];
    
    formats.forEach(format => {
        const btn = document.createElement('button');
        btn.className = 'format-btn';
        btn.innerHTML = format.icon;
        btn.title = format.title;
        btn.style.cssText = `
            width: 32px;
            height: 32px;
            border: 1px solid var(--input-border);
            background: transparent;
            border-radius: 6px;
            color: var(--text-primary);
            font-size: 12px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.2s ease;
        `;
        
        btn.addEventListener('mouseenter', () => {
            btn.style.background = 'var(--hover-bg)';
        });
        
        btn.addEventListener('mouseleave', () => {
            btn.style.background = 'transparent';
        });
        
        btn.addEventListener('click', () => formatText(format.name));
        
        formatButtons.appendChild(btn);
    });
    
    // Info e ações
    const infoDiv = document.createElement('div');
    infoDiv.style.cssText = `
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 11px;
        color: var(--text-tertiary);
    `;
    
    // Contador de caracteres
    const charCount = document.createElement('span');
    charCount.id = 'notes-char-count';
    charCount.textContent = '0 caracteres';
    
    // Indicador de salvamento
    const saveIndicator = document.createElement('span');
    saveIndicator.id = 'notes-save-indicator';
    saveIndicator.textContent = '';
    saveIndicator.style.color = 'var(--success-color)';
    
    // Botão de limpar
    const clearBtn = document.createElement('button');
    clearBtn.innerHTML = '🗑️';
    clearBtn.title = 'Limpar notas';
    clearBtn.style.cssText = `
        width: 32px;
        height: 32px;
        border: 1px solid var(--input-border);
        background: transparent;
        border-radius: 6px;
        color: var(--text-primary);
        font-size: 14px;
        cursor: pointer;
        transition: all 0.2s ease;
    `;
    
    clearBtn.addEventListener('mouseenter', () => {
        clearBtn.style.background = 'var(--danger-color)';
        clearBtn.style.borderColor = 'var(--danger-color)';
    });
    
    clearBtn.addEventListener('mouseleave', () => {
        clearBtn.style.background = 'transparent';
        clearBtn.style.borderColor = 'var(--input-border)';
    });
    
    clearBtn.addEventListener('click', clearNotes);
    
    // Botão de exportar
    const exportBtn = document.createElement('button');
    exportBtn.innerHTML = '💾';
    exportBtn.title = 'Exportar notas';
    exportBtn.style.cssText = `
        width: 32px;
        height: 32px;
        border: 1px solid var(--input-border);
        background: transparent;
        border-radius: 6px;
        color: var(--text-primary);
        font-size: 14px;
        cursor: pointer;
        transition: all 0.2s ease;
    `;
    
    exportBtn.addEventListener('mouseenter', () => {
        exportBtn.style.background = 'var(--hover-bg)';
    });
    
    exportBtn.addEventListener('mouseleave', () => {
        exportBtn.style.background = 'transparent';
    });
    
    exportBtn.addEventListener('click', exportNotes);
    
    infoDiv.appendChild(charCount);
    infoDiv.appendChild(saveIndicator);
    infoDiv.appendChild(clearBtn);
    infoDiv.appendChild(exportBtn);
    
    toolbar.appendChild(formatButtons);
    toolbar.appendChild(infoDiv);
    
    // Inserir toolbar antes da textarea
    const notesArea = document.getElementById('notes-area');
    notesTab.insertBefore(toolbar, notesArea);
    
    // Atualizar contador inicial
    updateCharCount();
}

// ===== ATUALIZAR CONTADOR DE CARACTERES =====
function updateCharCount() {
    const notesArea = document.getElementById('notes-area');
    const charCount = document.getElementById('notes-char-count');
    
    if (!notesArea || !charCount) return;
    
    const count = notesArea.value.length;
    const words = notesArea.value.trim().split(/\s+/).filter(w => w.length > 0).length;
    
    const language = localStorage.getItem('language') || 'pt';
    const labels = {
        pt: `${count} caracteres • ${words} palavras`,
        en: `${count} characters • ${words} words`,
        es: `${count} caracteres • ${words} palabras`
    };
    
    charCount.textContent = labels[language] || labels.pt;
}

// ===== ATUALIZAR INDICADOR DE SALVAMENTO =====
function updateSaveIndicator() {
    const saveIndicator = document.getElementById('notes-save-indicator');
    
    if (!saveIndicator || !NotesManager.lastSaved) return;
    
    const now = new Date();
    const diff = Math.floor((now - NotesManager.lastSaved) / 1000); // segundos
    
    const language = localStorage.getItem('language') || 'pt';
    
    let text = '';
    
    if (diff < 60) {
        const labels = {
            pt: 'Salvo agora',
            en: 'Saved now',
            es: 'Guardado ahora'
        };
        text = labels[language] || labels.pt;
    } else if (diff < 3600) {
        const minutes = Math.floor(diff / 60);
        const labels = {
            pt: `Salvo há ${minutes}m`,
            en: `Saved ${minutes}m ago`,
            es: `Guardado hace ${minutes}m`
        };
        text = labels[language] || labels.pt;
    } else {
        const hours = Math.floor(diff / 3600);
        const labels = {
            pt: `Salvo há ${hours}h`,
            en: `Saved ${hours}h ago`,
            es: `Guardado hace ${hours}h`
        };
        text = labels[language] || labels.pt;
    }
    
    saveIndicator.textContent = text;
}

// ===== MOSTRAR NOTIFICAÇÃO DE SALVAMENTO =====
function showSaveNotification() {
    const saveIndicator = document.getElementById('notes-save-indicator');
    
    if (!saveIndicator) return;
    
    saveIndicator.style.opacity = '1';
    saveIndicator.style.transform = 'scale(1.1)';
    
    setTimeout(() => {
        saveIndicator.style.opacity = '0.7';
        saveIndicator.style.transform = 'scale(1)';
    }, 500);
}

// ===== LIMPAR NOTAS =====
function clearNotes() {
    const language = localStorage.getItem('language') || 'pt';
    const confirmMessages = {
        pt: 'Tem certeza que deseja apagar todas as notas?',
        en: 'Are you sure you want to clear all notes?',
        es: '¿Estás seguro de que quieres borrar todas las notas?'
    };
    
    if (!confirm(confirmMessages[language] || confirmMessages.pt)) {
        return;
    }
    
    const notesArea = document.getElementById('notes-area');
    
    if (notesArea) {
        notesArea.value = '';
        saveNotes();
        updateCharCount();
    }
}

// ===== EXPORTAR NOTAS =====
function exportNotes() {
    const notesArea = document.getElementById('notes-area');
    
    if (!notesArea || !notesArea.value.trim()) {
        const language = localStorage.getItem('language') || 'pt';
        const messages = {
            pt: 'Não há notas para exportar.',
            en: 'No notes to export.',
            es: 'No hay notas para exportar.'
        };
        alert(messages[language] || messages.pt);
        return;
    }
    
    const content = notesArea.value;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `notas-momentum-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
}

// ===== IMPORTAR NOTAS =====
function importNotes() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.txt,.md';
    
    input.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (e) => {
            const notesArea = document.getElementById('notes-area');
            if (notesArea) {
                notesArea.value = e.target.result;
                saveNotes();
                updateCharCount();
            }
        };
        reader.readAsText(file);
    });
    
    input.click();
}

function searchNotes(query) {
    const notesArea = document.getElementById('notes-area');
    
    if (!notesArea || !query) return false;
    
    const content = notesArea.value.toLowerCase();
    const searchQuery = query.toLowerCase();
    
    return content.includes(searchQuery);
}

function getNotesStats() {
    const notesArea = document.getElementById('notes-area');
    
    if (!notesArea) return null;
    
    const content = notesArea.value;
    const chars = content.length;
    const words = content.trim().split(/\s+/).filter(w => w.length > 0).length;
    const lines = content.split('\n').length;
    const paragraphs = content.split(/\n\n+/).filter(p => p.trim().length > 0).length;
    
    return {
        chars,
        words,
        lines,
        paragraphs
    };
}

function startIndicatorUpdate() {
    setInterval(() => {
        updateSaveIndicator();
    }, 30000); 
}

function addNotesStyles() {
    const style = document.createElement('style');
    style.textContent = `
        #notes-save-indicator {
            transition: all 0.3s ease;
        }
        
        .format-btn:active {
            transform: scale(0.95);
        }
        
        #notes-area {
            font-family: 'Courier New', monospace;
            line-height: 1.8;
        }
        
        #notes-area:focus {
            outline: none;
        }
    `;
    document.head.appendChild(style);
}

document.addEventListener('DOMContentLoaded', () => {
    initNotes();
    startIndicatorUpdate();
    addNotesStyles();
});

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        initNotes,
        saveNotes,
        clearNotes,
        exportNotes,
        importNotes,
        searchNotes,
        getNotesStats
    };
}