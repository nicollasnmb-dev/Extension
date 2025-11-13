const SoundsManager = {
    currentSound: null,
    audio: null,
    volume: 0.5,
    sounds: {
        rain: {
            name: { pt: 'Chuva', en: 'Rain', es: 'Lluvia' },
            icon: '🌧️',
            url: 'https://freesound.org/people/Philip_Goddard/sounds/706010/',
            loop: true
        },
        nature: {
            name: { pt: 'Natureza', en: 'Nature', es: 'Naturaleza' },
            icon: '🌲',
            url: 'https://cdn.freesound.org/previews/416/416329_5121236-lq.mp3', 
            loop: true
        },
        cafe: {
            name: { pt: 'Café', en: 'Cafe', es: 'Café' },
            icon: '☕',
            url: 'https://cdn.freesound.org/previews/353/353639_5121236-lq.mp3', 
            loop: true
        },
        ocean: {
            name: { pt: 'Oceano', en: 'Ocean', es: 'Océano' },
            icon: '🌊',
            url: 'https://cdn.freesound.org/previews/322/322605_5121236-lq.mp3', 
            loop: true
        },
        fireplace: {
            name: { pt: 'Lareira', en: 'Fireplace', es: 'Chimenea' },
            icon: '🔥',
            url: 'https://cdn.freesound.org/previews/431/431117_3797507-lq.mp3', 
            loop: true
        }
    }
};

function initSounds() {
    console.log('🎵 Inicializando Sons Ambiente...');
    
    SoundsManager.audio = new Audio();
    SoundsManager.audio.loop = true;
    SoundsManager.audio.volume = SoundsManager.volume;
    
    loadSavedSound();
    
    setupSoundListeners();
    
    console.log('✅ Sons Ambiente inicializados');
}

function loadSavedSound() {
    const savedSound = localStorage.getItem('ambientSound');
    const savedVolume = localStorage.getItem('ambientVolume');
    
    if (savedVolume) {
        SoundsManager.volume = parseFloat(savedVolume);
        if (SoundsManager.audio) {
            SoundsManager.audio.volume = SoundsManager.volume;
        }
    }
    
    if (savedSound && savedSound !== 'off') {
        SoundsManager.currentSound = savedSound;
        updateSoundIndicator();
    }
}

function setupSoundListeners() {
    const soundOptions = document.querySelectorAll('.sound-option');
    
    soundOptions.forEach(option => {
        option.addEventListener('click', () => {
            const soundKey = option.dataset.sound;
            
            if (soundKey === 'off') {
                stopSound();
            } else {
                playSound(soundKey);
            }
            
            const soundModal = document.getElementById('sound-modal');
            if (soundModal) {
                soundModal.classList.add('hidden');
            }
        });
    });
    
    addVolumeControl();
}

function playSound(soundKey) {
    const sound = SoundsManager.sounds[soundKey];
    
    if (!sound) return;
    
    if (SoundsManager.currentSound === soundKey && !SoundsManager.audio.paused) {
        return;
    }
    
    if (SoundsManager.audio) {
        SoundsManager.audio.pause();
        SoundsManager.audio.currentTime = 0;
    }
    
    SoundsManager.audio.src = sound.url;
    SoundsManager.audio.loop = sound.loop;
    SoundsManager.currentSound = soundKey;
    
    const playPromise = SoundsManager.audio.play();
    
    if (playPromise !== undefined) {
        playPromise
            .then(() => {
                console.log(`🎵 Reproduzindo: ${soundKey}`);
                updateSoundIndicator();
                localStorage.setItem('ambientSound', soundKey);
            })
            .catch(error => {
                console.error('Erro ao reproduzir som:', error);
                showSoundError();
            });
    }
}

function stopSound() {
    if (SoundsManager.audio) {
        SoundsManager.audio.pause();
        SoundsManager.audio.currentTime = 0;
    }
    
    SoundsManager.currentSound = null;
    localStorage.setItem('ambientSound', 'off');
    updateSoundIndicator();
    console.log('🔇 Som desligado');
}

function toggleSound() {
    if (SoundsManager.currentSound && !SoundsManager.audio.paused) {
        stopSound();
    } else if (SoundsManager.currentSound) {
        playSound(SoundsManager.currentSound);
    } else {
        const soundModal = document.getElementById('sound-modal');
        if (soundModal) {
            soundModal.classList.remove('hidden');
        }
    }
}

function setVolume(volume) {
    SoundsManager.volume = Math.max(0, Math.min(1, volume));
    
    if (SoundsManager.audio) {
        SoundsManager.audio.volume = SoundsManager.volume;
    }
    
    localStorage.setItem('ambientVolume', SoundsManager.volume.toString());
}

function addVolumeControl() {
    const soundModal = document.getElementById('sound-modal');
    
    if (!soundModal) return;
    
    const modalContent = soundModal.querySelector('.modal-content');
    
    const volumeContainer = document.createElement('div');
    volumeContainer.style.cssText = `
        margin-top: 20px;
        padding-top: 20px;
        border-top: 1px solid var(--input-border);
    `;
    
    const label = document.createElement('div');
    label.style.cssText = `
        font-size: 14px;
        color: var(--text-secondary);
        margin-bottom: 10px;
        display: flex;
        justify-content: space-between;
        align-items: center;
    `;
    
    const language = localStorage.getItem('language') || 'pt';
    const volumeLabels = {
        pt: 'Volume',
        en: 'Volume',
        es: 'Volumen'
    };
    
    const labelText = document.createElement('span');
    labelText.textContent = volumeLabels[language] || volumeLabels.pt;
    
    const volumeValue = document.createElement('span');
    volumeValue.id = 'volume-value';
    volumeValue.textContent = `${Math.round(SoundsManager.volume * 100)}%`;
    
    label.appendChild(labelText);
    label.appendChild(volumeValue);
    
    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = '0';
    slider.max = '100';
    slider.value = Math.round(SoundsManager.volume * 100).toString();
    slider.style.cssText = `
        width: 100%;
        height: 6px;
        border-radius: 3px;
        background: var(--input-bg);
        outline: none;
        -webkit-appearance: none;
    `;
    
    const style = document.createElement('style');
    style.textContent = `
        input[type="range"]::-webkit-slider-thumb {
            -webkit-appearance: none;
            appearance: none;
            width: 16px;
            height: 16px;
            border-radius: 50%;
            background: var(--accent-color);
            cursor: pointer;
        }
        
        input[type="range"]::-moz-range-thumb {
            width: 16px;
            height: 16px;
            border-radius: 50%;
            background: var(--accent-color);
            cursor: pointer;
            border: none;
        }
    `;
    document.head.appendChild(style);
    
    slider.addEventListener('input', (e) => {
        const volume = parseInt(e.target.value) / 100;
        setVolume(volume);
        volumeValue.textContent = `${e.target.value}%`;
    });
    
    volumeContainer.appendChild(label);
    volumeContainer.appendChild(slider);
    
    modalContent.appendChild(volumeContainer);
}

function updateSoundIndicator() {
    const soundToggle = document.getElementById('sound-toggle');
    
    if (!soundToggle) return;
    
    const svg = soundToggle.querySelector('svg');
    
    if (SoundsManager.currentSound && !SoundsManager.audio.paused) {
        svg.innerHTML = `
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
        `;
        soundToggle.style.color = 'var(--success-color)';
    } else {
        svg.innerHTML = `
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
            <line x1="23" y1="9" x2="17" y2="15"></line>
            <line x1="17" y1="9" x2="23" y2="15"></line>
        `;
        soundToggle.style.color = 'var(--text-primary)';
    }
    
    const soundOptions = document.querySelectorAll('.sound-option');
    soundOptions.forEach(option => {
        option.classList.remove('active');
        
        if (option.dataset.sound === SoundsManager.currentSound) {
            option.classList.add('active');
        } else if (option.dataset.sound === 'off' && !SoundsManager.currentSound) {
            option.classList.add('active');
        }
    });
}

function showSoundError() {
    const language = localStorage.getItem('language') || 'pt';
    const errorMessages = {
        pt: 'Erro ao reproduzir som. Clique na página e tente novamente.',
        en: 'Error playing sound. Click on the page and try again.',
        es: 'Error al reproducir sonido. Haz clic en la página e inténtalo de nuevo.'
    };
    
    alert(errorMessages[language] || errorMessages.pt);
}

function addMiniPlayer() {
    const miniPlayer = document.createElement('div');
    miniPlayer.id = 'mini-player';
    miniPlayer.style.cssText = `
        position: fixed;
        bottom: 80px;
        left: 20px;
        background: var(--card-bg);
        backdrop-filter: blur(20px);
        padding: 12px 16px;
        border-radius: 20px;
        display: flex;
        align-items: center;
        gap: 12px;
        box-shadow: 0 4px 20px var(--shadow);
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.3s ease;
        z-index: 1000;
    `;
    
    const icon = document.createElement('span');
    icon.id = 'mini-player-icon';
    icon.style.fontSize = '20px';
    
    const name = document.createElement('span');
    name.id = 'mini-player-name';
    name.style.cssText = `
        font-size: 13px;
        color: var(--text-primary);
        font-weight: 500;
    `;
    
    const playPauseBtn = document.createElement('button');
    playPauseBtn.innerHTML = '⏸️';
    playPauseBtn.style.cssText = `
        background: none;
        border: none;
        font-size: 16px;
        cursor: pointer;
        padding: 0;
        opacity: 0.8;
        transition: opacity 0.2s ease;
    `;
    
    playPauseBtn.addEventListener('mouseenter', () => {
        playPauseBtn.style.opacity = '1';
    });
    
    playPauseBtn.addEventListener('mouseleave', () => {
        playPauseBtn.style.opacity = '0.8';
    });
    
    playPauseBtn.addEventListener('click', toggleSound);
    
    miniPlayer.appendChild(icon);
    miniPlayer.appendChild(name);
    miniPlayer.appendChild(playPauseBtn);
    
    document.body.appendChild(miniPlayer);
    
    updateMiniPlayer();
}

function updateMiniPlayer() {
    const miniPlayer = document.getElementById('mini-player');
    
    if (!miniPlayer) return;
    
    const icon = document.getElementById('mini-player-icon');
    const name = document.getElementById('mini-player-name');
    
    if (SoundsManager.currentSound && !SoundsManager.audio.paused) {
        const sound = SoundsManager.sounds[SoundsManager.currentSound];
        const language = localStorage.getItem('language') || 'pt';
        
        icon.textContent = sound.icon;
        name.textContent = sound.name[language] || sound.name.pt;
        
        miniPlayer.style.opacity = '1';
        miniPlayer.style.pointerEvents = 'all';
    } else {
        miniPlayer.style.opacity = '0';
        miniPlayer.style.pointerEvents = 'none';
    }
}

function setupSoundKeyboardShortcut() {
    document.addEventListener('keydown', (e) => {
        if (e.altKey && e.key === 's') {
            e.preventDefault();
            toggleSound();
        }
        
        if (e.altKey && e.key === 'm') {
            e.preventDefault();
            const soundModal = document.getElementById('sound-modal');
            if (soundModal) {
                soundModal.classList.toggle('hidden');
            }
        }
    });
}

function playRandomSound() {
    const soundKeys = Object.keys(SoundsManager.sounds);
    const randomKey = soundKeys[Math.floor(Math.random() * soundKeys.length)];
    playSound(randomKey);
}

function setSleepTimer(minutes) {
    setTimeout(() => {
        stopSound();
        
        const language = localStorage.getItem('language') || 'pt';
        const messages = {
            pt: 'Som desligado automaticamente.',
            en: 'Sound turned off automatically.',
            es: 'Sonido apagado automáticamente.'
        };
        
        console.log(messages[language] || messages.pt);
    }, minutes * 60 * 1000);
}

function addSleepTimer() {
    const soundModal = document.getElementById('sound-modal');
    
    if (!soundModal) return;
    
    const modalContent = soundModal.querySelector('.modal-content');
    
    const timerContainer = document.createElement('div');
    timerContainer.style.cssText = `
        margin-top: 20px;
        padding-top: 20px;
        border-top: 1px solid var(--input-border);
    `;
    
    const language = localStorage.getItem('language') || 'pt';
    const timerLabels = {
        pt: 'Desligar em:',
        en: 'Turn off in:',
        es: 'Apagar en:'
    };
    
    const label = document.createElement('div');
    label.textContent = timerLabels[language] || timerLabels.pt;
    label.style.cssText = `
        font-size: 14px;
        color: var(--text-secondary);
        margin-bottom: 10px;
    `;
    
    const buttonsDiv = document.createElement('div');
    buttonsDiv.style.cssText = `
        display: flex;
        gap: 10px;
        flex-wrap: wrap;
    `;
    
    const timers = [15, 30, 60, 120];
    
    timers.forEach(minutes => {
        const btn = document.createElement('button');
        btn.textContent = `${minutes}min`;
        btn.style.cssText = `
            padding: 8px 16px;
            background: var(--input-bg);
            border: 1px solid var(--input-border);
            border-radius: 8px;
            color: var(--text-primary);
            font-size: 12px;
            cursor: pointer;
            transition: all 0.2s ease;
        `;
        
        btn.addEventListener('mouseenter', () => {
            btn.style.background = 'var(--hover-bg)';
            btn.style.borderColor = 'var(--accent-color)';
        });
        
        btn.addEventListener('mouseleave', () => {
            btn.style.background = 'var(--input-bg)';
            btn.style.borderColor = 'var(--input-border)';
        });
        
        btn.addEventListener('click', () => {
            setSleepTimer(minutes);
            const messages = {
                pt: `Som será desligado em ${minutes} minutos.`,
                en: `Sound will turn off in ${minutes} minutes.`,
                es: `El sonido se apagará en ${minutes} minutos.`
            };
            alert(messages[language] || messages.pt);
        });
        
        buttonsDiv.appendChild(btn);
    });
    
    timerContainer.appendChild(label);
    timerContainer.appendChild(buttonsDiv);
    
    modalContent.appendChild(timerContainer);
}

document.addEventListener('DOMContentLoaded', () => {
    initSounds();
    setTimeout(() => {
        addMiniPlayer();
        addSleepTimer();
        setupSoundKeyboardShortcut();
    }, 1000);
    
    if (SoundsManager.audio) {
        SoundsManager.audio.addEventListener('play', updateMiniPlayer);
        SoundsManager.audio.addEventListener('pause', updateMiniPlayer);
    }
});

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        initSounds,
        playSound,
        stopSound,
        toggleSound,
        setVolume,
        setSleepTimer,
        playRandomSound
    };
}