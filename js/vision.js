// ===== VISION.JS - Gerenciamento do Quadro de Visão =====

const VisionManager = {
    items: [],
    maxItems: 12
};

// ===== INICIALIZAR VISION BOARD =====
function initVisionBoard() {
    console.log('🎯 Inicializando Vision Board...');
    
    // Carregar itens do localStorage
    loadVisionItems();
    
    // Renderizar board
    renderVisionBoard();
    
    // Setup event listeners
    setupVisionListeners();
    
    console.log('✅ Vision Board inicializado');
}

// ===== CARREGAR ITENS DO LOCALSTORAGE =====
function loadVisionItems() {
    const savedItems = localStorage.getItem('visionBoard');
    
    if (savedItems) {
        try {
            VisionManager.items = JSON.parse(savedItems);
        } catch (error) {
            console.error('Erro ao carregar Vision Board:', error);
            VisionManager.items = [];
        }
    }
}

// ===== SALVAR ITENS NO LOCALSTORAGE =====
function saveVisionItems() {
    localStorage.setItem('visionBoard', JSON.stringify(VisionManager.items));
}

// ===== RENDERIZAR VISION BOARD =====
function renderVisionBoard() {
    const container = document.getElementById('vision-items');
    
    if (!container) return;
    
    // Limpar container
    container.innerHTML = '';
    
    // Se não houver itens, mostrar mensagem
    if (VisionManager.items.length === 0) {
        const emptyMessage = document.createElement('div');
        emptyMessage.style.cssText = `
            grid-column: 1 / -1;
            padding: 30px 20px;
            text-align: center;
            color: var(--text-tertiary);
            font-size: 14px;
        `;
        
        const language = localStorage.getItem('language') || 'pt';
        const messages = {
            pt: 'Nenhuma meta ainda. Adicione suas metas e sonhos!',
            en: 'No goals yet. Add your goals and dreams!',
            es: '¡Ninguna meta aún. Agrega tus metas y sueños!'
        };
        
        emptyMessage.textContent = messages[language] || messages.pt;
        container.appendChild(emptyMessage);
        return;
    }
    
    // Renderizar cada item
    VisionManager.items.forEach(item => {
        const itemElement = createVisionItem(item);
        container.appendChild(itemElement);
    });
}

// ===== CRIAR ELEMENTO VISION ITEM =====
function createVisionItem(item) {
    const div = document.createElement('div');
    div.className = 'vision-item';
    div.dataset.id = item.id;
    div.style.cssText = `
        position: relative;
        background: var(--input-bg);
        border-radius: 12px;
        overflow: hidden;
        aspect-ratio: 1;
        cursor: pointer;
        transition: all 0.3s ease;
    `;
    
    // Se tiver imagem
    if (item.image) {
        const img = document.createElement('img');
        img.src = item.image;
        img.style.cssText = `
            width: 100%;
            height: 100%;
            object-fit: cover;
        `;
        div.appendChild(img);
    } else {
        // Fundo gradiente se não tiver imagem
        const colors = ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#00f2fe', '#43e97b'];
        const randomColor1 = colors[Math.floor(Math.random() * colors.length)];
        const randomColor2 = colors[Math.floor(Math.random() * colors.length)];
        div.style.background = `linear-gradient(135deg, ${randomColor1}, ${randomColor2})`;
    }
    
    // Texto
    if (item.text) {
        const textDiv = document.createElement('div');
        textDiv.className = 'vision-item-text';
        textDiv.textContent = item.text;
        textDiv.style.cssText = `
            position: absolute;
            bottom: 0;
            left: 0;
            right: 0;
            padding: 15px;
            background: linear-gradient(to top, rgba(0,0,0,0.8), transparent);
            color: white;
            font-size: 13px;
            font-weight: 500;
            text-align: center;
            line-height: 1.4;
        `;
        div.appendChild(textDiv);
    }
    
    // Botão de deletar (aparece no hover)
    const deleteBtn = document.createElement('button');
    deleteBtn.innerHTML = '×';
    deleteBtn.style.cssText = `
        position: absolute;
        top: 8px;
        right: 8px;
        width: 24px;
        height: 24px;
        border-radius: 50%;
        border: none;
        background: rgba(0, 0, 0, 0.7);
        color: white;
        font-size: 18px;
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
        deleteVisionItem(item.id);
    });
    
    div.addEventListener('mouseenter', () => {
        deleteBtn.style.opacity = '1';
        div.style.transform = 'scale(1.05)';
    });
    
    div.addEventListener('mouseleave', () => {
        deleteBtn.style.opacity = '0';
        div.style.transform = 'scale(1)';
    });
    
    // Click para editar
    div.addEventListener('click', () => {
        editVisionItem(item.id);
    });
    
    div.appendChild(deleteBtn);
    
    return div;
}

// ===== SETUP EVENT LISTENERS =====
function setupVisionListeners() {
    const addBtn = document.getElementById('add-vision-btn');
    
    if (!addBtn) return;
    
    addBtn.addEventListener('click', showAddVisionModal);
}

// ===== ADICIONAR ITEM =====
function showAddVisionModal() {
    // Verificar limite
    if (VisionManager.items.length >= VisionManager.maxItems) {
        const language = localStorage.getItem('language') || 'pt';
        const messages = {
            pt: `Limite de ${VisionManager.maxItems} itens atingido. Delete algum item para adicionar mais.`,
            en: `Limit of ${VisionManager.maxItems} items reached. Delete an item to add more.`,
            es: `Límite de ${VisionManager.maxItems} elementos alcanzado. Elimina un elemento para agregar más.`
        };
        alert(messages[language] || messages.pt);
        return;
    }
    
    const language = localStorage.getItem('language') || 'pt';
    
    const prompts = {
        text: {
            pt: 'Descreva sua meta ou sonho:',
            en: 'Describe your goal or dream:',
            es: 'Describe tu meta o sueño:'
        },
        choice: {
            pt: 'Deseja adicionar uma imagem?\n\n1 - Sim, vou fazer upload\n2 - Não, usar apenas texto\n\nDigite 1 ou 2:',
            en: 'Do you want to add an image?\n\n1 - Yes, I will upload\n2 - No, use text only\n\nType 1 or 2:',
            es: '¿Quieres agregar una imagen?\n\n1 - Sí, voy a subir\n2 - No, usar solo texto\n\nEscribe 1 o 2:'
        }
    };
    
    const text = prompt(prompts.text[language] || prompts.text.pt);
    if (!text || !text.trim()) return;
    
    const choice = prompt(prompts.choice[language] || prompts.choice.pt);
    
    if (choice === '1') {
        // Upload de imagem
        uploadVisionImage(text.trim());
    } else {
        // Apenas texto
        addVisionItem(text.trim(), null);
    }
}

// ===== UPLOAD DE IMAGEM =====
function uploadVisionImage(text) {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    
    input.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) {
            addVisionItem(text, null);
            return;
        }
        
        // Verificar tamanho (max 2MB)
        if (file.size > 2 * 1024 * 1024) {
            const language = localStorage.getItem('language') || 'pt';
            const messages = {
                pt: 'Imagem muito grande. Tamanho máximo: 2MB',
                en: 'Image too large. Maximum size: 2MB',
                es: 'Imagen demasiado grande. Tamaño máximo: 2MB'
            };
            alert(messages[language] || messages.pt);
            addVisionItem(text, null);
            return;
        }
        
        const reader = new FileReader();
        reader.onload = (e) => {
            addVisionItem(text, e.target.result);
        };
        reader.onerror = () => {
            addVisionItem(text, null);
        };
        reader.readAsDataURL(file);
    });
    
    input.click();
}

// ===== ADICIONAR ITEM AO ARRAY =====
function addVisionItem(text, image) {
    const newItem = {
        id: Date.now().toString(),
        text: text,
        image: image,
        createdAt: new Date().toISOString()
    };
    
    VisionManager.items.push(newItem);
    saveVisionItems();
    renderVisionBoard();
    
    // Animação
    setTimeout(() => {
        const itemElement = document.querySelector(`[data-id="${newItem.id}"]`);
        if (itemElement) {
            itemElement.style.animation = 'scaleIn 0.5s ease';
        }
    }, 50);
}

// ===== EDITAR ITEM =====
function editVisionItem(id) {
    const item = VisionManager.items.find(i => i.id === id);
    if (!item) return;
    
    const language = localStorage.getItem('language') || 'pt';
    
    const prompts = {
        text: {
            pt: 'Editar descrição:',
            en: 'Edit description:',
            es: 'Editar descripción:'
        },
        choice: {
            pt: 'Deseja alterar a imagem?\n\n1 - Sim, fazer novo upload\n2 - Manter atual\n3 - Remover imagem\n\nDigite 1, 2 ou 3:',
            en: 'Do you want to change the image?\n\n1 - Yes, upload new\n2 - Keep current\n3 - Remove image\n\nType 1, 2 or 3:',
            es: '¿Quieres cambiar la imagen?\n\n1 - Sí, subir nueva\n2 - Mantener actual\n3 - Eliminar imagen\n\nEscribe 1, 2 o 3:'
        }
    };
    
    const newText = prompt(prompts.text[language] || prompts.text.pt, item.text);
    if (newText === null) return;
    
    item.text = newText.trim();
    
    const choice = prompt(prompts.choice[language] || prompts.choice.pt);
    
    if (choice === '1') {
        // Novo upload
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        
        input.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) {
                saveVisionItems();
                renderVisionBoard();
                return;
            }
            
            if (file.size > 2 * 1024 * 1024) {
                const messages = {
                    pt: 'Imagem muito grande. Mantendo imagem atual.',
                    en: 'Image too large. Keeping current image.',
                    es: 'Imagen demasiado grande. Manteniendo imagen actual.'
                };
                alert(messages[language] || messages.pt);
                saveVisionItems();
                renderVisionBoard();
                return;
            }
            
            const reader = new FileReader();
            reader.onload = (e) => {
                item.image = e.target.result;
                saveVisionItems();
                renderVisionBoard();
            };
            reader.readAsDataURL(file);
        });
        
        input.click();
    } else if (choice === '3') {
        // Remover imagem
        item.image = null;
        saveVisionItems();
        renderVisionBoard();
    } else {
        // Manter atual
        saveVisionItems();
        renderVisionBoard();
    }
}

// ===== DELETAR ITEM =====
function deleteVisionItem(id) {
    const language = localStorage.getItem('language') || 'pt';
    const confirmMessages = {
        pt: 'Deletar este item do Vision Board?',
        en: 'Delete this item from Vision Board?',
        es: '¿Eliminar este elemento del Vision Board?'
    };
    
    if (!confirm(confirmMessages[language] || confirmMessages.pt)) {
        return;
    }
    
    const itemElement = document.querySelector(`[data-id="${id}"]`);
    
    if (itemElement) {
        itemElement.style.animation = 'scaleOut 0.3s ease';
        
        setTimeout(() => {
            VisionManager.items = VisionManager.items.filter(i => i.id !== id);
            saveVisionItems();
            renderVisionBoard();
        }, 300);
    }
}

// ===== EXPORTAR VISION BOARD =====
function exportVisionBoard() {
    if (VisionManager.items.length === 0) {
        const language = localStorage.getItem('language') || 'pt';
        const messages = {
            pt: 'Nenhum item para exportar.',
            en: 'No items to export.',
            es: 'Ningún elemento para exportar.'
        };
        alert(messages[language] || messages.pt);
        return;
    }
    
    const data = JSON.stringify(VisionManager.items, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vision-board-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

// ===== IMPORTAR VISION BOARD =====
function importVisionBoard() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    
    input.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const importedItems = JSON.parse(e.target.result);
                
                if (Array.isArray(importedItems)) {
                    VisionManager.items = importedItems;
                    saveVisionItems();
                    renderVisionBoard();
                    
                    const language = localStorage.getItem('language') || 'pt';
                    const messages = {
                        pt: 'Vision Board importado com sucesso!',
                        en: 'Vision Board imported successfully!',
                        es: '¡Vision Board importado con éxito!'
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
                    pt: 'Erro ao importar Vision Board.',
                    en: 'Error importing Vision Board.',
                    es: 'Error al importar Vision Board.'
                };
                alert(messages[language] || messages.pt);
            }
        };
        reader.readAsText(file);
    });
    
    input.click();
}

// ===== ADICIONAR MENU DE CONTEXTO =====
function addVisionContextMenu() {
    const visionBoard = document.getElementById('vision-board');
    
    if (!visionBoard) return;
    
    visionBoard.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        
        // Remover menu existente
        const existingMenu = document.querySelector('.vision-context-menu');
        if (existingMenu) {
            existingMenu.remove();
        }
        
        // Criar menu
        const menu = document.createElement('div');
        menu.className = 'vision-context-menu';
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
            add: { pt: '➕ Adicionar item', en: '➕ Add item', es: '➕ Agregar elemento' },
            export: { pt: '💾 Exportar', en: '💾 Export', es: '💾 Exportar' },
            import: { pt: '📂 Importar', en: '📂 Import', es: '📂 Importar' },
            clear: { pt: '🗑️ Limpar tudo', en: '🗑️ Clear all', es: '🗑️ Limpiar todo' }
        };
        
        const items = [
            { text: menuItems.add[language], action: showAddVisionModal },
            { text: menuItems.export[language], action: exportVisionBoard },
            { text: menuItems.import[language], action: importVisionBoard },
            { text: menuItems.clear[language], action: clearVisionBoard }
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
        
        // Remover ao clicar fora
        setTimeout(() => {
            document.addEventListener('click', () => {
                menu.remove();
            }, { once: true });
        }, 10);
    });
}

// ===== LIMPAR VISION BOARD =====
function clearVisionBoard() {
    if (VisionManager.items.length === 0) return;
    
    const language = localStorage.getItem('language') || 'pt';
    const confirmMessages = {
        pt: 'Tem certeza que deseja limpar todo o Vision Board?',
        en: 'Are you sure you want to clear the entire Vision Board?',
        es: '¿Estás seguro de que quieres limpiar todo el Vision Board?'
    };
    
    if (!confirm(confirmMessages[language] || confirmMessages.pt)) {
        return;
    }
    
    VisionManager.items = [];
    saveVisionItems();
    renderVisionBoard();
}

// ===== ANIMAÇÕES CSS =====
function addVisionAnimations() {
    const style = document.createElement('style');
    style.textContent = `
        @keyframes scaleIn {
            from {
                opacity: 0;
                transform: scale(0.5);
            }
            to {
                opacity: 1;
                transform: scale(1);
            }
        }
        
        @keyframes scaleOut {
            from {
                opacity: 1;
                transform: scale(1);
            }
            to {
                opacity: 0;
                transform: scale(0.5);
            }
        }
    `;
    document.head.appendChild(style);
}

// ===== INICIALIZAÇÃO =====
document.addEventListener('DOMContentLoaded', () => {
    initVisionBoard();
    setTimeout(() => {
        addVisionContextMenu();
        addVisionAnimations();
    }, 500);
});

// ===== EXPORT =====
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        initVisionBoard,
        addVisionItem,
        editVisionItem,
        deleteVisionItem,
        exportVisionBoard,
        importVisionBoard,
        clearVisionBoard
    };
}