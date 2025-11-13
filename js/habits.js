const HabitsManager = {
    habits: [],
};

function initHabits() {
    console.log('📈 Inicializando Rastreador de Hábitos...');
    
    loadHabits();
    
    renderHabits();
    
    setupHabitListeners();
    
    scheduleHabitReset();
    
    console.log('✅ Rastreador de Hábitos inicializado');
}

function loadHabits() {
    const savedHabits = localStorage.getItem('habits');
    
    if (savedHabits) {
        try {
            HabitsManager.habits = JSON.parse(savedHabits);
        } catch (error) {
            console.error('Erro ao carregar hábitos:', error);
            HabitsManager.habits = [];
        }
    }
}

function saveHabits() {
    localStorage.setItem('habits', JSON.stringify(HabitsManager.habits));
}

function renderHabits() {
    const habitsList = document.getElementById('habits-list');
    
    if (!habitsList) return;
    
    habitsList.innerHTML = '';
    
    if (HabitsManager.habits.length === 0) {
        const emptyMessage = document.createElement('div');
        emptyMessage.className = 'empty-message';
        emptyMessage.style.cssText = `
            padding: 30px 20px;
            text-align: center;
            color: var(--text-tertiary);
            font-size: 14px;
        `;
        
        const language = localStorage.getItem('language') || 'pt';
        const messages = {
            pt: 'Nenhum hábito ainda. Crie um!',
            en: 'No habits yet. Create one!',
            es: '¡Ningún hábito aún. Crea uno!'
        };
        
        emptyMessage.textContent = messages[language] || messages.pt;
        habitsList.appendChild(emptyMessage);
        return;
    }
    
    HabitsManager.habits.forEach(habit => {
        const habitElement = createHabitElement(habit);
        habitsList.appendChild(habitElement);
    });
}

function createHabitElement(habit) {
    const div = document.createElement('div');
    div.className = 'habit-item';
    div.dataset.id = habit.id;
    
    const nameDiv = document.createElement('div');
    nameDiv.className = 'habit-header';
    nameDiv.style.cssText = `
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 10px;
    `;
    
    const nameSpan = document.createElement('span');
    nameSpan.className = 'habit-name';
    nameSpan.textContent = habit.name;
    
    const deleteBtn = document.createElement('button');
    deleteBtn.innerHTML = '×';
    deleteBtn.style.cssText = `
        background: none;
        border: none;
        color: var(--danger-color);
        font-size: 20px;
        cursor: pointer;
        padding: 0;
        width: 20px;
        height: 20px;
        line-height: 1;
        opacity: 0.6;
        transition: opacity 0.2s ease;
    `;
    deleteBtn.addEventListener('mouseenter', () => deleteBtn.style.opacity = '1');
    deleteBtn.addEventListener('mouseleave', () => deleteBtn.style.opacity = '0.6');
    deleteBtn.addEventListener('click', () => deleteHabit(habit.id));
    
    nameDiv.appendChild(nameSpan);
    nameDiv.appendChild(deleteBtn);
    
    const streakDiv = document.createElement('div');
    streakDiv.className = 'habit-streak';
    
    const language = localStorage.getItem('language') || 'pt';
    const streakLabels = {
        pt: 'Sequência',
        en: 'Streak',
        es: 'Racha'
    };
    const dayLabels = {
        pt: 'dias',
        en: 'days',
        es: 'días'
    };
    
    const streakLabel = streakLabels[language] || streakLabels.pt;
    const dayLabel = dayLabels[language] || dayLabels.pt;
    
    streakDiv.innerHTML = `🔥 ${streakLabel}: <strong>${habit.streak || 0}</strong> ${dayLabel}`;
    
    const today = new Date().toDateString();
    const checkedToday = habit.lastCheck === today;
    
    const checkBtn = document.createElement('button');
    checkBtn.className = 'habit-check-btn';
    
    if (checkedToday) {
        checkBtn.classList.add('checked');
        const checkLabels = {
            pt: '✓ Feito hoje!',
            en: '✓ Done today!',
            es: '✓ ¡Hecho hoy!'
        };
        checkBtn.textContent = checkLabels[language] || checkLabels.pt;
    } else {
        const markLabels = {
            pt: 'Marcar como feito',
            en: 'Mark as done',
            es: 'Marcar como hecho'
        };
        checkBtn.textContent = markLabels[language] || markLabels.pt;
    }
    
    checkBtn.addEventListener('click', () => checkHabit(habit.id));
    
    const historyDiv = createHabitHistory(habit);
    
    div.appendChild(nameDiv);
    div.appendChild(streakDiv);
    div.appendChild(historyDiv);
    div.appendChild(checkBtn);
    
    return div;
}

function createHabitHistory(habit) {
    const historyDiv = document.createElement('div');
    historyDiv.className = 'habit-history';
    historyDiv.style.cssText = `
        display: flex;
        gap: 4px;
        margin: 10px 0;
    `;
    
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateString = date.toDateString();
        
        const dayDiv = document.createElement('div');
        dayDiv.style.cssText = `
            width: 20px;
            height: 20px;
            border-radius: 4px;
            background: var(--input-bg);
            transition: all 0.2s ease;
        `;
        
        if (habit.history && habit.history.includes(dateString)) {
            dayDiv.style.background = 'var(--success-color)';
        }
        
        const dayName = date.toLocaleDateString(localStorage.getItem('language') || 'pt', { weekday: 'short' });
        dayDiv.title = dayName;
        
        historyDiv.appendChild(dayDiv);
    }
    
    return historyDiv;
}

function setupHabitListeners() {
    const habitInput = document.getElementById('habit-input');
    const addHabitBtn = document.getElementById('add-habit-btn');
    
    if (!habitInput || !addHabitBtn) return;
    
    addHabitBtn.addEventListener('click', addHabit);
    
    habitInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addHabit();
        }
    });
}

function addHabit() {
    const habitInput = document.getElementById('habit-input');
    
    if (!habitInput) return;
    
    const name = habitInput.value.trim();
    
    if (!name) {
        habitInput.style.animation = 'shake 0.3s';
        setTimeout(() => {
            habitInput.style.animation = '';
        }, 300);
        return;
    }
    
    const newHabit = {
        id: Date.now().toString(),
        name: name,
        streak: 0,
        lastCheck: null,
        history: [],
        createdAt: new Date().toISOString()
    };
    
    HabitsManager.habits.push(newHabit);
    
    saveHabits();
    
    renderHabits();
    
    habitInput.value = '';
    
    const addBtn = document.getElementById('add-habit-btn');
    addBtn.style.transform = 'scale(1.2)';
    setTimeout(() => {
        addBtn.style.transform = 'scale(1)';
    }, 200);
}

function checkHabit(id) {
    const habit = HabitsManager.habits.find(h => h.id === id);
    
    if (!habit) return;
    
    const today = new Date().toDateString();
    
    if (habit.lastCheck === today) {
        const language = localStorage.getItem('language') || 'pt';
        const confirmMessages = {
            pt: 'Desmarcar este hábito de hoje?',
            en: 'Uncheck this habit for today?',
            es: '¿Desmarcar este hábito para hoy?'
        };
        
        if (confirm(confirmMessages[language] || confirmMessages.pt)) {
            habit.lastCheck = null;
            habit.streak = Math.max(0, habit.streak - 1);
            habit.history = habit.history.filter(date => date !== today);
            
            saveHabits();
            renderHabits();
        }
        return;
    }
    
    habit.lastCheck = today;
    
    if (!habit.history) {
        habit.history = [];
    }
    habit.history.push(today);
    
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayString = yesterday.toDateString();
    
    if (habit.history.includes(yesterdayString) || habit.streak === 0) {
        habit.streak = (habit.streak || 0) + 1;
    } else {
        habit.streak = 1;
    }
    
    saveHabits();
    
    renderHabits();
    
    const habitElement = document.querySelector(`[data-id="${id}"]`);
    if (habitElement) {
        habitElement.style.animation = 'pulse 0.5s';
        setTimeout(() => {
            habitElement.style.animation = '';
        }, 500);
    }
    
    if (habit.streak % 7 === 0 && habit.streak > 0) {
        showCelebration(habit.streak);
    }
}

function deleteHabit(id) {
    const language = localStorage.getItem('language') || 'pt';
    const confirmMessages = {
        pt: 'Tem certeza que deseja deletar este hábito?',
        en: 'Are you sure you want to delete this habit?',
        es: '¿Estás seguro de que quieres eliminar este hábito?'
    };
    
    if (!confirm(confirmMessages[language] || confirmMessages.pt)) {
        return;
    }
    
    const habitElement = document.querySelector(`[data-id="${id}"]`);
    
    if (habitElement) {
        habitElement.style.animation = 'slideOut 0.3s ease';
        
        setTimeout(() => {
            HabitsManager.habits = HabitsManager.habits.filter(h => h.id !== id);
            saveHabits();
            renderHabits();
        }, 300);
    }
}

function showCelebration(streak) {
    const celebration = document.createElement('div');
    celebration.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: var(--card-bg);
        backdrop-filter: blur(20px);
        padding: 40px;
        border-radius: 20px;
        box-shadow: 0 10px 40px var(--shadow);
        text-align: center;
        z-index: 10000;
        animation: scaleIn 0.5s ease;
    `;
    
    const language = localStorage.getItem('language') || 'pt';
    const messages = {
        pt: `🎉 Parabéns! ${streak} dias de sequência! 🔥`,
        en: `🎉 Congratulations! ${streak} day streak! 🔥`,
        es: `🎉 ¡Felicitaciones! ¡${streak} días de racha! 🔥`
    };
    
    celebration.innerHTML = `
        <div style="font-size: 60px; margin-bottom: 20px;">🎊</div>
        <div style="font-size: 24px; font-weight: 600; color: var(--text-primary);">
            ${messages[language] || messages.pt}
        </div>
    `;
    
    document.body.appendChild(celebration);
    
    setTimeout(() => {
        celebration.style.animation = 'scaleOut 0.5s ease';
        setTimeout(() => {
            celebration.remove();
        }, 500);
    }, 3000);
}

function scheduleHabitReset() {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    
    const timeUntilMidnight = tomorrow - now;
    
    setTimeout(() => {
        resetDailyHabits();
        setInterval(resetDailyHabits, 24 * 60 * 60 * 1000);
    }, timeUntilMidnight);
}

function resetDailyHabits() {
    const today = new Date().toDateString();
    
    HabitsManager.habits.forEach(habit => {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayString = yesterday.toDateString();
        
        if (habit.lastCheck !== yesterdayString && habit.lastCheck !== today) {
            habit.streak = 0;
        }
    });
    
    saveHabits();
    renderHabits();
}

function getHabitStats() {
    const total = HabitsManager.habits.length;
    const today = new Date().toDateString();
    const completedToday = HabitsManager.habits.filter(h => h.lastCheck === today).length;
    const avgStreak = total > 0 
        ? Math.round(HabitsManager.habits.reduce((sum, h) => sum + (h.streak || 0), 0) / total)
        : 0;
    
    return {
        total,
        completedToday,
        avgStreak,
        completionRate: total > 0 ? Math.round((completedToday / total) * 100) : 0
    };
}

function addHabitAnimations() {
    const style = document.createElement('style');
    style.textContent = `
        @keyframes scaleIn {
            from {
                opacity: 0;
                transform: translate(-50%, -50%) scale(0.5);
            }
            to {
                opacity: 1;
                transform: translate(-50%, -50%) scale(1);
            }
        }
        
        @keyframes scaleOut {
            from {
                opacity: 1;
                transform: translate(-50%, -50%) scale(1);
            }
            to {
                opacity: 0;
                transform: translate(-50%, -50%) scale(0.5);
            }
        }
    `;
    document.head.appendChild(style);
}

function exportHabits() {
    const data = JSON.stringify(HabitsManager.habits, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `habits-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

function importHabits() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    
    input.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const importedHabits = JSON.parse(e.target.result);
                
                if (Array.isArray(importedHabits)) {
                    HabitsManager.habits = importedHabits;
                    saveHabits();
                    renderHabits();
                    alert('Hábitos importados com sucesso!');
                } else {
                    alert('Arquivo inválido.');
                }
            } catch (error) {
                alert('Erro ao importar hábitos.');
            }
        };
        reader.readAsText(file);
    });
    
    input.click();
}

document.addEventListener('DOMContentLoaded', () => {
    initHabits();
    addHabitAnimations();
});

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        initHabits,
        addHabit,
        checkHabit,
        deleteHabit,
        getHabitStats,
        exportHabits,
        importHabits
    };
}