const SettingsManager = {
    settings: {
        language: 'pt',
        theme: 'auto',
        searchEngine: 'google',
        unsplashKey: '',
        weatherKey: '',
        userName: '',
        showWeather: true,
        showQuote: true,
        showShortcuts: true,
        showClock: true,
        clockFormat: '24h', 
        dateFormat: 'long', 
        animations: true,
        notifications: true
    }
};

function initSettings() {
    console.log('⚙️ Inicializando Configurações...');
    
    loadAllSettings();
    
    applyAllSettings();
    
    setupSettingsListeners();
    
    console.log('✅ Configurações inicializadas');
}

function loadAllSettings() {
    Object.keys(SettingsManager.settings).forEach(key => {
        const saved = localStorage.getItem(key);
        if (saved !== null) {
            if (saved === 'true') {
                SettingsManager.settings[key] = true;
            } else if (saved === 'false') {
                SettingsManager.settings[key] = false;
            } else {
                SettingsManager.settings[key] = saved;
            }
        }
    });
}

function saveSetting(key, value) {
    SettingsManager.settings[key] = value;
    localStorage.setItem(key, value);
    console.log(`✅ Configuração salva: ${key} = ${value}`);
}

function applyAllSettings() {
    const settings = SettingsManager.settings;
    
    toggleElement('#weather', settings.showWeather);
    toggleElement('.quote-container', settings.showQuote);
    toggleElement('.shortcuts-container', settings.showShortcuts);
    toggleElement('.time-container', settings.showClock);
    
    if (settings.clockFormat === '12h') {
        updateClockFormat12h();
    }
    
    if (!settings.animations) {
        disableAnimations();
    }
}

function toggleElement(selector, show) {
    const element = document.querySelector(selector);
    if (element) {
        element.style.display = show ? '' : 'none';
    }
}

function setupSettingsListeners() {
    const unsplashKeyInput = document.getElementById('unsplash-key');
    const weatherKeyInput = document.getElementById('weather-key');
    
    if (unsplashKeyInput) {
        unsplashKeyInput.addEventListener('blur', validateUnsplashKey);
    }
    
    if (weatherKeyInput) {
        weatherKeyInput.addEventListener('blur', validateWeatherKey);
    }
    
    addAdvancedSettings();
}

function validateUnsplashKey() {
    const input = document.getElementById('unsplash-key');
    if (!input) return;
    
    const key = input.value.trim();
    
    if (key && key.length < 20) {
        const language = localStorage.getItem('language') || 'pt';
        const messages = {
            pt: 'Chave Unsplash parece inválida. Verifique se copiou corretamente.',
            en: 'Unsplash key seems invalid. Check if you copied it correctly.',
            es: 'La clave de Unsplash parece inválida. Verifica si la copiaste correctamente.'
        };
        
        input.style.borderColor = 'var(--danger-color)';
        setTimeout(() => {
            input.style.borderColor = 'var(--input-border)';
        }, 2000);
        
        console.warn(messages[language] || messages.pt);
    } else {
        input.style.borderColor = 'var(--success-color)';
        setTimeout(() => {
            input.style.borderColor = 'var(--input-border)';
        }, 1000);
    }
}

function validateWeatherKey() {
    const input = document.getElementById('weather-key');
    if (!input) return;
    
    const key = input.value.trim();
    
    if (key && key.length < 20) {
        const language = localStorage.getItem('language') || 'pt';
        const messages = {
            pt: 'Chave StormGlass parece inválida.',
            en: 'StormGlass key seems invalid.',
            es: 'La clave de StormGlass parece inválida.'
        };
        
        input.style.borderColor = 'var(--danger-color)';
        setTimeout(() => {
            input.style.borderColor = 'var(--input-border)';
        }, 2000);
        
        console.warn(messages[language] || messages.pt);
    } else {
        input.style.borderColor = 'var(--success-color)';
        setTimeout(() => {
            input.style.borderColor = 'var(--input-border)';
        }, 1000);
    }
}

function addAdvancedSettings() {
    const settingsModal = document.getElementById('settings-modal');
    if (!settingsModal) return;
    
    const modalContent = settingsModal.querySelector('.modal-content');
    if (!modalContent) return;
    
    const language = localStorage.getItem('language') || 'pt';
    
    const displaySection = document.createElement('div');
    displaySection.className = 'settings-section';
    displaySection.innerHTML = `
        <h3>${getTranslation('display', language)}</h3>
    `;
    
    const displayOptions = [
        { key: 'showWeather', label: getTranslation('showWeather', language) },
        { key: 'showQuote', label: getTranslation('showQuote', language) },
        { key: 'showShortcuts', label: getTranslation('showShortcuts', language) },
        { key: 'showClock', label: getTranslation('showClock', language) },
        { key: 'animations', label: getTranslation('animations', language) },
        { key: 'notifications', label: getTranslation('notifications', language) }
    ];
    
    displayOptions.forEach(option => {
        const label = document.createElement('label');
        label.style.cssText = `
            display: flex;
            align-items: center;
            gap: 10px;
            margin-bottom: 10px;
            cursor: pointer;
        `;
        
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = SettingsManager.settings[option.key];
        checkbox.style.cssText = `
            width: 18px;
            height: 18px;
            cursor: pointer;
        `;
        
        checkbox.addEventListener('change', (e) => {
            saveSetting(option.key, e.target.checked);
            applyAllSettings();
        });
        
        const text = document.createElement('span');
        text.textContent = option.label;
        text.style.fontSize = '14px';
        
        label.appendChild(checkbox);
        label.appendChild(text);
        displaySection.appendChild(label);
    });
    
    const formatSection = document.createElement('div');
    formatSection.className = 'settings-section';
    formatSection.innerHTML = `
        <h3>${getTranslation('format', language)}</h3>
    `;
    
    const clockFormatLabel = document.createElement('label');
    clockFormatLabel.style.display = 'block';
    clockFormatLabel.style.marginBottom = '10px';
    clockFormatLabel.innerHTML = `
        <span style="display: block; margin-bottom: 5px; font-size: 14px;">
            ${getTranslation('clockFormat', language)}
        </span>
    `;
    
    const clockFormatSelect = document.createElement('select');
    clockFormatSelect.style.cssText = `
        width: 100%;
        padding: 10px;
        background: var(--input-bg);
        border: 1px solid var(--input-border);
        border-radius: 8px;
        color: var(--text-primary);
        font-size: 14px;
    `;
    
    clockFormatSelect.innerHTML = `
        <option value="24h">24 ${getTranslation('hours', language)}</option>
        <option value="12h">12 ${getTranslation('hours', language)}</option>
    `;
    clockFormatSelect.value = SettingsManager.settings.clockFormat;
    
    clockFormatSelect.addEventListener('change', (e) => {
        saveSetting('clockFormat', e.target.value);
        location.reload();
    });
    
    clockFormatLabel.appendChild(clockFormatSelect);
    formatSection.appendChild(clockFormatLabel);
    
    const dataSection = modalContent.querySelector('.settings-section:last-child');
    if (dataSection) {
        modalContent.insertBefore(displaySection, dataSection);
        modalContent.insertBefore(formatSection, dataSection);
    }
}

function getTranslation(key, language) {
    const translations = {
        display: {
            pt: 'Exibição',
            en: 'Display',
            es: 'Visualización'
        },
        showWeather: {
            pt: 'Mostrar clima',
            en: 'Show weather',
            es: 'Mostrar clima'
        },
        showQuote: {
            pt: 'Mostrar citação',
            en: 'Show quote',
            es: 'Mostrar cita'
        },
        showShortcuts: {
            pt: 'Mostrar atalhos',
            en: 'Show shortcuts',
            es: 'Mostrar atajos'
        },
        showClock: {
            pt: 'Mostrar relógio',
            en: 'Show clock',
            es: 'Mostrar reloj'
        },
        animations: {
            pt: 'Ativar animações',
            en: 'Enable animations',
            es: 'Activar animaciones'
        },
        notifications: {
            pt: 'Ativar notificações',
            en: 'Enable notifications',
            es: 'Activar notificaciones'
        },
        format: {
            pt: 'Formato',
            en: 'Format',
            es: 'Formato'
        },
        clockFormat: {
            pt: 'Formato do relógio',
            en: 'Clock format',
            es: 'Formato del reloj'
        },
        hours: {
            pt: 'horas',
            en: 'hours',
            es: 'horas'
        }
    };
    
    return translations[key]?.[language] || translations[key]?.pt || key;
}

function updateClockFormat12h() {
    const clockEl = document.getElementById('clock');
    if (!clockEl) return;
    
    const observer = new MutationObserver(() => {
        const time = clockEl.textContent;
        if (time && time.includes(':')) {
            const [hours, minutes] = time.split(':');
            const hour = parseInt(hours);
            const period = hour >= 12 ? 'PM' : 'AM';
            const hour12 = hour % 12 || 12;
            clockEl.textContent = `${hour12}:${minutes} ${period}`;
        }
    });
    
    observer.observe(clockEl, { childList: true, characterData: true, subtree: true });
}

function disableAnimations() {
    const style = document.createElement('style');
    style.id = 'disable-animations';
    style.textContent = `
        * {
            animation-duration: 0s !important;
            transition-duration: 0s !important;
        }
    `;
    document.head.appendChild(style);
}

function enableAnimations() {
    const style = document.getElementById('disable-animations');
    if (style) {
        style.remove();
    }
}

function resetSettings() {
    const language = localStorage.getItem('language') || 'pt';
    const confirmMessages = {
        pt: 'Tem certeza que deseja resetar todas as configurações para o padrão?',
        en: 'Are you sure you want to reset all settings to default?',
        es: '¿Estás seguro de que quieres restablecer todas las configuraciones?'
    };
    
    if (!confirm(confirmMessages[language] || confirmMessages.pt)) {
        return;
    }
    
    const userName = localStorage.getItem('userName');
    const lang = localStorage.getItem('language');
    
    const settingsKeys = Object.keys(SettingsManager.settings);
    settingsKeys.forEach(key => {
        if (key !== 'userName' && key !== 'language') {
            localStorage.removeItem(key);
        }
    });
    
    if (userName) localStorage.setItem('userName', userName);
    if (lang) localStorage.setItem('language', lang);
    
    const successMessages = {
        pt: 'Configurações resetadas! Recarregando...',
        en: 'Settings reset! Reloading...',
        es: '¡Configuraciones restablecidas! Recargando...'
    };
    
    alert(successMessages[language] || successMessages.pt);
    location.reload();
}

function getAllSettings() {
    return { ...SettingsManager.settings };
}

function importSettings(settingsData) {
    try {
        if (typeof settingsData === 'string') {
            settingsData = JSON.parse(settingsData);
        }
        
        Object.keys(settingsData).forEach(key => {
            if (SettingsManager.settings.hasOwnProperty(key)) {
                saveSetting(key, settingsData[key]);
            }
        });
        
        applyAllSettings();
        return true;
    } catch (error) {
        console.error('Erro ao importar configurações:', error);
        return false;
    }
}

function addResetButton() {
    const settingsModal = document.getElementById('settings-modal');
    if (!settingsModal) return;
    
    const dataSection = Array.from(settingsModal.querySelectorAll('.settings-section'))
        .find(section => section.querySelector('#reset-data'));
    
    if (dataSection) {
        const resetBtn = dataSection.querySelector('#reset-data');
        if (resetBtn) {
            resetBtn.removeEventListener('click', resetData);
            resetBtn.addEventListener('click', () => {
                const language = localStorage.getItem('language') || 'pt';
                const options = {
                    pt: 'O que deseja resetar?\n\n1 - Apenas configurações\n2 - Todos os dados (tarefas, notas, etc)\n\nDigite 1 ou 2:',
                    en: 'What do you want to reset?\n\n1 - Settings only\n2 - All data (tasks, notes, etc)\n\nType 1 or 2:',
                    es: '¿Qué quieres restablecer?\n\n1 - Solo configuraciones\n2 - Todos los datos (tareas, notas, etc)\n\nEscribe 1 o 2:'
                };
                
                const choice = prompt(options[language] || options.pt);
                
                if (choice === '1') {
                    resetSettings();
                } else if (choice === '2') {
                    resetData();
                }
            });
        }
    }
}

function createAutoBackup() {
    const lastBackup = localStorage.getItem('lastAutoBackup');
    const now = Date.now();
    
    if (!lastBackup || now - parseInt(lastBackup) > 7 * 24 * 60 * 60 * 1000) {
        const backupData = {
            settings: getAllSettings(),
            todos: JSON.parse(localStorage.getItem('todos') || '[]'),
            habits: JSON.parse(localStorage.getItem('habits') || '[]'),
            notes: localStorage.getItem('notes') || '',
            shortcuts: JSON.parse(localStorage.getItem('shortcuts') || '[]'),
            timestamp: now
        };
        
        localStorage.setItem('autoBackup', JSON.stringify(backupData));
        localStorage.setItem('lastAutoBackup', now.toString());
        
        console.log('💾 Backup automático criado');
    }
}

function restoreAutoBackup() {
    const backup = localStorage.getItem('autoBackup');
    
    if (!backup) {
        const language = localStorage.getItem('language') || 'pt';
        const messages = {
            pt: 'Nenhum backup automático encontrado.',
            en: 'No automatic backup found.',
            es: 'No se encontró ninguna copia de seguridad automática.'
        };
        alert(messages[language] || messages.pt);
        return;
    }
    
    const language = localStorage.getItem('language') || 'pt';
    const confirmMessages = {
        pt: 'Restaurar backup automático? Isso substituirá os dados atuais.',
        en: 'Restore automatic backup? This will replace current data.',
        es: '¿Restaurar copia de seguridad automática? Esto reemplazará los datos actuales.'
    };
    
    if (!confirm(confirmMessages[language] || confirmMessages.pt)) {
        return;
    }
    
    try {
        const backupData = JSON.parse(backup);
        
        // Restaurar dados
        if (backupData.settings) {
            importSettings(backupData.settings);
        }
        if (backupData.todos) {
            localStorage.setItem('todos', JSON.stringify(backupData.todos));
        }
        if (backupData.habits) {
            localStorage.setItem('habits', JSON.stringify(backupData.habits));
        }
        if (backupData.notes) {
            localStorage.setItem('notes', backupData.notes);
        }
        if (backupData.shortcuts) {
            localStorage.setItem('shortcuts', JSON.stringify(backupData.shortcuts));
        }
        
        const successMessages = {
            pt: 'Backup restaurado! Recarregando...',
            en: 'Backup restored! Reloading...',
            es: '¡Copia de seguridad restaurada! Recargando...'
        };
        
        alert(successMessages[language] || successMessages.pt);
        location.reload();
    } catch (error) {
        const errorMessages = {
            pt: 'Erro ao restaurar backup.',
            en: 'Error restoring backup.',
            es: 'Error al restaurar la copia de seguridad.'
        };
        alert(errorMessages[language] || errorMessages.pt);
    }
}

// ===== INICIALIZAÇÃO =====
document.addEventListener('DOMContentLoaded', () => {
    initSettings();
    setTimeout(() => {
        addResetButton();
        createAutoBackup();
    }, 1000);
});

// ===== EXPORT =====
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        initSettings,
        saveSetting,
        getAllSettings,
        importSettings,
        resetSettings,
        createAutoBackup,
        restoreAutoBackup
    };
}