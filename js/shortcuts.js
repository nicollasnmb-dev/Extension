const ShortcutsManager = {
    shortcuts: [],
    defaultShortcuts: [
        { name: 'Gmail', url: 'https://mail.google.com', icon: '📧' },
        { name: 'YouTube', url: 'https://youtube.com', icon: '▶️' },
        { name: 'GitHub', url: 'https://github.com', icon: '💻' },
        { name: 'Twitter', url: 'https://twitter.com', icon: '🐦' },
        { name: 'LinkedIn', url: 'https://linkedin.com', icon: '💼' }
    ]
};

function initShortcuts() {
    console.log('🔗 Inicializando Atalhos...');
    
    loadShortcuts();
    
    renderShortcuts();
    
    setupShortcutListeners();
    
    console.log('✅ Atalhos inicializados');
}

function loadShortcuts() {
    const savedShortcuts = localStorage.getItem('shortcuts');
    
    if (savedShortcuts) {
        try {
            ShortcutsManager.shortcuts = JSON.parse(savedShortcuts);
        } catch (error) {
            console.error('Erro ao carregar atalhos:', error);
            ShortcutsManager.shortcuts = [];
        }
    }
    
    if (ShortcutsManager.shortcuts.length === 0) {
        ShortcutsManager.shortcuts = [...ShortcutsManager.defaultShortcuts];
        saveShortcuts();
    }
}

function saveShortcuts() {
    localStorage.setItem('shortcuts', JSON.stringify(ShortcutsManager.shortcuts));
}

function renderShortcuts() {
    const container = document.getElementById('shortcuts-container');
    
    if (!container) return;
    
    container.innerHTML = '';
    
    ShortcutsManager.shortcuts.forEach(shortcut => {
        const shortcutElement = createShortcutElement(shortcut);
        container.appendChild(shortcutElement);
    });
}

function createShortcutElement(shortcut) {
    const div = document.createElement('div');
    div.className = 'shortcut-item';
    div.dataset.url = shortcut.url;
    
    const iconDiv = document.createElement('div');
    iconDiv.className = 'shortcut-icon';
    
    if (shortcut.icon) {
        iconDiv.textContent = shortcut.icon;
    } else if (shortcut.favicon) {
        const img = document.createElement('img');
        img.src = shortcut.favicon;
        img.style.cssText = 'width: 24px; height: 24px;';
        iconDiv.appendChild(img);
    } else {
        const domain = new URL(shortcut.url).hostname;
        const faviconUrl = `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
        const img = document.createElement('img');
        img.src = faviconUrl;
        img.style.cssText = 'width: 24px; height: 24px;';
        img.onerror = () => {
            iconDiv.textContent = '🔗';
        };
        iconDiv.appendChild(img);
    }
    
    const nameSpan = document.createElement('span');
    nameSpan.className = 'shortcut-name';
    nameSpan.textContent = shortcut.name;
    
    div.addEventListener('click', () => {
        window.location.href = shortcut.url;
    });
    
    const editBtn = document.createElement('button');
    editBtn.innerHTML = '✏️';
    editBtn.className = 'shortcut-edit-btn';
    editBtn.style.cssText = `
        position: absolute;
        top: -8px;
        right: -8px;
        width: 20px;
        height: 20px;
        border-radius: 50%;
        border: none;
        background: var(--accent-color);
        color: white;
        font-size: 10px;
        cursor: pointer;
        opacity: 0;
        transition: opacity 0.2s ease;
        display: flex;
        align-items: center;
        justify-content: center;
    `;
    
    editBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        editShortcut(shortcut);
    });
    
    const deleteBtn = document.createElement('button');
    deleteBtn.innerHTML = '×';
    deleteBtn.className = 'shortcut-delete-btn';
    deleteBtn.style.cssText = `
        position: absolute;
        top: -8px;
        left: -8px;
        width: 20px;
        height: 20px;
        border-radius: 50%;
        border: none;
        background: var(--danger-color);
        color: white;
        font-size: 14px;
        cursor: pointer;
        opacity: 0;
        transition: opacity 0.2s ease;
        display: flex;
        align-items: center;
        justify-content: center;
        line-height: 1;
    `;
    
    deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteShortcut(shortcut);
    });
    
    div.style.position = 'relative';
    div.addEventListener('mouseenter', () => {
        editBtn.style.opacity = '1';
        deleteBtn.style.opacity = '1';
    });
    
    div.addEventListener('mouseleave', () => {
        editBtn.style.opacity = '0';
        deleteBtn.style.opacity = '0';
    });
    
    div.appendChild(iconDiv);
    div.appendChild(nameSpan);
    div.appendChild(editBtn);
    div.appendChild(deleteBtn);
    
    return div;
}

function setupShortcutListeners() {
    const addBtn = document.getElementById('add-shortcut-btn');
    
    if (!addBtn) return;
    
    addBtn.addEventListener('click', showAddShortcutModal);
}

function showAddShortcutModal() {
    const language = localStorage.getItem('language') || 'pt';
    
    const prompts = {
        name: {
            pt: 'Nome do atalho:',
            en: 'Shortcut name:',
            es: 'Nombre del atajo:'
        },
        url: {
            pt: 'URL (exemplo: https://google.com):',
            en: 'URL (example: https://google.com):',
            es: 'URL (ejemplo: https://google.com):'
        },
        icon: {
            pt: 'Emoji do ícone (ou deixe em branco):',
            en: 'Emoji icon (or leave blank):',
            es: 'Emoji del icono (o déjalo en blanco):'
        }
    };
    
    const name = prompt(prompts.name[language] || prompts.name.pt);
    if (!name || !name.trim()) return;
    
    const url = prompt(prompts.url[language] || prompts.url.pt);
    if (!url || !url.trim()) return;
    
    let validUrl = url.trim();
    if (!validUrl.startsWith('http://') && !validUrl.startsWith('https://')) {
        validUrl = 'https://' + validUrl;
    }
    
    try {
        new URL(validUrl);
    } catch (e) {
        const errorMessages = {
            pt: 'URL inválida. Tente novamente.',
            en: 'Invalid URL. Try again.',
            es: 'URL inválida. Inténtalo de nuevo.'
        };
        alert(errorMessages[language] || errorMessages.pt);
        return;
    }
    
    const icon = prompt(prompts.icon[language] || prompts.icon.pt);
    
    const newShortcut = {
        id: Date.now().toString(),
        name: name.trim(),
        url: validUrl,
        icon: icon ? icon.trim() : null,
        createdAt: new Date().toISOString()
    };
    
    ShortcutsManager.shortcuts.push(newShortcut);
    
    saveShortcuts();
    
    renderShortcuts();
}

function editShortcut(shortcut) {
    const language = localStorage.getItem('language') || 'pt';
    
    const prompts = {
        name: {
            pt: 'Nome do atalho:',
            en: 'Shortcut name:',
            es: 'Nombre del atajo:'
        },
        url: {
            pt: 'URL:',
            en: 'URL:',
            es: 'URL:'
        },
        icon: {
            pt: 'Emoji do ícone:',
            en: 'Emoji icon:',
            es: 'Emoji del icono:'
        }
    };
    
    const name = prompt(prompts.name[language] || prompts.name.pt, shortcut.name);
    if (name === null) return;
    
    const url = prompt(prompts.url[language] || prompts.url.pt, shortcut.url);
    if (url === null) return;
    
    const icon = prompt(prompts.icon[language] || prompts.icon.pt, shortcut.icon || '');
    
    let validUrl = url.trim();
    if (!validUrl.startsWith('http://') && !validUrl.startsWith('https://')) {
        validUrl = 'https://' + validUrl;
    }
    
    try {
        new URL(validUrl);
    } catch (e) {
        const errorMessages = {
            pt: 'URL inválida.',
            en: 'Invalid URL.',
            es: 'URL inválida.'
        };
        alert(errorMessages[language] || errorMessages.pt);
        return;
    }
    
    shortcut.name = name.trim();
    shortcut.url = validUrl;
    shortcut.icon = icon ? icon.trim() : null;
    
    saveShortcuts();
    
    renderShortcuts();
}

function deleteShortcut(shortcut) {
    const language = localStorage.getItem('language') || 'pt';
    const confirmMessages = {
        pt: `Deletar atalho "${shortcut.name}"?`,
        en: `Delete shortcut "${shortcut.name}"?`,
        es: `¿Eliminar atajo "${shortcut.name}"?`
    };
    
    if (!confirm(confirmMessages[language] || confirmMessages.pt)) {
        return;
    }
    
    
    ShortcutsManager.shortcuts = ShortcutsManager.shortcuts.filter(s => s.id !== shortcut.id && s.url !== shortcut.url);
    
    saveShortcuts();
    
    renderShortcuts();
}

function enableDragAndDrop() {
    const container = document.getElementById('shortcuts-container');
    
    if (!container) return;
    
    let draggedElement = null;
    
    container.addEventListener('dragstart', (e) => {
        if (e.target.classList.contains('shortcut-item')) {
            draggedElement = e.target;
            e.target.style.opacity = '0.5';
        }
    });
    
    container.addEventListener('dragend', (e) => {
        if (e.target.classList.contains('shortcut-item')) {
            e.target.style.opacity = '1';
        }
    });
    
    container.addEventListener('dragover', (e) => {
        e.preventDefault();
    });
    
    container.addEventListener('drop', (e) => {
        e.preventDefault();
        
        if (e.target.classList.contains('shortcut-item') && draggedElement !== e.target) {
    
            const draggedUrl = draggedElement.dataset.url;
            const targetUrl = e.target.dataset.url;
            
            const draggedIndex = ShortcutsManager.shortcuts.findIndex(s => s.url === draggedUrl);
            const targetIndex = ShortcutsManager.shortcuts.findIndex(s => s.url === targetUrl);
            
            if (draggedIndex !== -1 && targetIndex !== -1) {
                const [removed] = ShortcutsManager.shortcuts.splice(draggedIndex, 1);
                ShortcutsManager.shortcuts.splice(targetIndex, 0, removed);
                
                saveShortcuts();
                renderShortcuts();
            }
        }
    });

    const shortcuts = container.querySelectorAll('.shortcut-item');
    shortcuts.forEach(shortcut => {
        shortcut.draggable = true;
    });
}

function resetToDefaultShortcuts() {
    const language = localStorage.getItem('language') || 'pt';
    const confirmMessages = {
        pt: 'Restaurar atalhos padrão? Isso apagará seus atalhos personalizados.',
        en: 'Restore default shortcuts? This will delete your custom shortcuts.',
        es: '¿Restaurar atajos predeterminados? Esto eliminará tus atajos personalizados.'
    };
    
    if (!confirm(confirmMessages[language] || confirmMessages.pt)) {
        return;
    }
    
    ShortcutsManager.shortcuts = [...ShortcutsManager.defaultShortcuts];
    saveShortcuts();
    renderShortcuts();
}

function exportShortcuts() {
    const data = JSON.stringify(ShortcutsManager.shortcuts, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shortcuts-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

function importShortcuts() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    
    input.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const importedShortcuts = JSON.parse(e.target.result);
                
                if (Array.isArray(importedShortcuts)) {
                    ShortcutsManager.shortcuts = importedShortcuts;
                    saveShortcuts();
                    renderShortcuts();
                    
                    const language = localStorage.getItem('language') || 'pt';
                    const messages = {
                        pt: 'Atalhos importados com sucesso!',
                        en: 'Shortcuts imported successfully!',
                        es: '¡Atajos importados con éxito!'
                    };
                    alert(messages[language] || messages.pt);
                } else {
                    const language = localStorage.getItem('language') || 'pt';
                    const messages = {
                        pt: 'Arquivo inválido.',
                        en: 'Invalid file.',
                        es: 'Archivo inválido.'
                    };
                    alert(messages[language] || messages.pt);
                }
            } catch (error) {
                const language = localStorage.getItem('language') || 'pt';
                const messages = {
                    pt: 'Erro ao importar atalhos.',
                    en: 'Error importing shortcuts.',
                    es: 'Error al importar atajos.'
                };
                alert(messages[language] || messages.pt);
            }
        };
        reader.readAsText(file);
    });
    
    input.click();
}

function addContextMenu() {
    const container = document.getElementById('shortcuts-container');
    
    if (!container) return;
    
    container.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        
        const existingMenu = document.querySelector('.shortcuts-context-menu');
        if (existingMenu) {
            existingMenu.remove();
        }
        
        const menu = document.createElement('div');
        menu.className = 'shortcuts-context-menu';
        menu.style.cssText = `
            position: fixed;
            top: ${e.clientY}px;
            left: ${e.clientX}px;
            background: var(--card-bg);
            backdrop-filter: blur(20px);
            border: 1px solid var(--input-border);
            border-radius: 8px;
            padding: 8px 0;
            box-shadow: 0 4px 20px var(--shadow);
            z-index: 10000;
            min-width: 180px;
        `;
        
        const language = localStorage.getItem('language') || 'pt';
        const menuItems = {
            add: { pt: '➕ Adicionar atalho', en: '➕ Add shortcut', es: '➕ Agregar atajo' },
            reset: { pt: '🔄 Restaurar padrões', en: '🔄 Restore defaults', es: '🔄 Restaurar predeterminados' },
            export: { pt: '💾 Exportar', en: '💾 Export', es: '💾 Exportar' },
            import: { pt: '📂 Importar', en: '📂 Import', es: '📂 Importar' }
        };
        
        const items = [
            { text: menuItems.add[language], action: showAddShortcutModal },
            { text: menuItems.reset[language], action: resetToDefaultShortcuts },
            { text: menuItems.export[language], action: exportShortcuts },
            { text: menuItems.import[language], action: importShortcuts }
        ];
        
        items.forEach(item => {
            const menuItem = document.createElement('div');
            menuItem.textContent = item.text;
            menuItem.style.cssText = `
                padding: 10px 16px;
                cursor: pointer;
                color: var(--text-primary);
                font-size: 14px;
                transition: background 0.2s ease;
            `;
            
            menuItem.addEventListener('mouseenter', () => {
                menuItem.style.background = 'var(--hover-bg)';
            });
            
            menuItem.addEventListener('mouseleave', () => {
                menuItem.style.background = 'transparent';
            });
            
            menuItem.addEventListener('click', () => {
                item.action();
                menu.remove();
            });
            
            menu.appendChild(menuItem);
        });
        
        document.body.appendChild(menu);
        
        setTimeout(() => {
            document.addEventListener('click', () => {
                menu.remove();
            }, { once: true });
        }, 10);
    });
}

document.addEventListener('DOMContentLoaded', () => {
    initShortcuts();
    setTimeout(() => {
        enableDragAndDrop();
        addContextMenu();
    }, 500);
});

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        initShortcuts,
        showAddShortcutModal,
        editShortcut,
        deleteShortcut,
        resetToDefaultShortcuts,
        exportShortcuts,
        importShortcuts
    };
}