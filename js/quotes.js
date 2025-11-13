const QuotesManager = {
    currentQuote: null,
    fallbackQuotes: {
        pt: [
            { text: "A única maneira de fazer um excelente trabalho é amar o que você faz.", author: "Steve Jobs" },
            { text: "O sucesso é a soma de pequenos esforços repetidos dia após dia.", author: "Robert Collier" },
            { text: "Acredite em si mesmo e tudo será possível.", author: "Anônimo" },
            { text: "A persistência é o caminho do êxito.", author: "Charles Chaplin" },
            { text: "O futuro pertence àqueles que acreditam na beleza de seus sonhos.", author: "Eleanor Roosevelt" },
            { text: "Você é mais forte do que pensa.", author: "Anônimo" },
            { text: "Grandes coisas nunca vêm de zonas de conforto.", author: "Anônimo" },
            { text: "A motivação é o que te faz começar. O hábito é o que te mantém.", author: "Jim Ryun" },
            { text: "Não espere. O momento perfeito nunca chegará.", author: "Napoleon Hill" },
            { text: "Seja a mudança que você quer ver no mundo.", author: "Mahatma Gandhi" },
            { text: "O único lugar onde o sucesso vem antes do trabalho é no dicionário.", author: "Vidal Sassoon" },
            { text: "Sonhe grande, comece pequeno, mas principalmente, comece.", author: "Simon Sinek" },
            { text: "A vida é 10% o que acontece e 90% como você reage.", author: "Charles R. Swindoll" },
            { text: "Faça o que você pode, com o que você tem, onde você está.", author: "Theodore Roosevelt" },
            { text: "O pessimista vê dificuldade em cada oportunidade. O otimista vê oportunidade em cada dificuldade.", author: "Winston Churchill" },
            { text: "Você não precisa ser ótimo para começar, mas precisa começar para ser ótimo.", author: "Zig Ziglar" },
            { text: "A mente é tudo. O que você pensa, você se torna.", author: "Buda" },
            { text: "Sua limitação é apenas a sua imaginação.", author: "Anônimo" },
            { text: "Seja fiel aos seus sonhos e não às suas expectativas.", author: "Anônimo" },
            { text: "O único impossível é aquilo que você não tenta.", author: "Anônimo" }
        ],
        en: [
            { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
            { text: "Success is the sum of small efforts repeated day in and day out.", author: "Robert Collier" },
            { text: "Believe in yourself and all that you are.", author: "Anonymous" },
            { text: "Persistence is the path to success.", author: "Charles Chaplin" },
            { text: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt" },
            { text: "You are stronger than you think.", author: "Anonymous" },
            { text: "Great things never come from comfort zones.", author: "Anonymous" },
            { text: "Motivation gets you started. Habit keeps you going.", author: "Jim Ryun" },
            { text: "Don't wait. The perfect moment will never come.", author: "Napoleon Hill" },
            { text: "Be the change you wish to see in the world.", author: "Mahatma Gandhi" },
            { text: "The only place where success comes before work is in the dictionary.", author: "Vidal Sassoon" },
            { text: "Dream big, start small, but most importantly, start.", author: "Simon Sinek" },
            { text: "Life is 10% what happens to you and 90% how you react to it.", author: "Charles R. Swindoll" },
            { text: "Do what you can, with what you have, where you are.", author: "Theodore Roosevelt" },
            { text: "A pessimist sees difficulty in every opportunity. An optimist sees opportunity in every difficulty.", author: "Winston Churchill" },
            { text: "You don't have to be great to start, but you have to start to be great.", author: "Zig Ziglar" },
            { text: "The mind is everything. What you think you become.", author: "Buddha" },
            { text: "Your limitation is only your imagination.", author: "Anonymous" },
            { text: "Be true to your dreams, not to your expectations.", author: "Anonymous" },
            { text: "The only impossible is what you don't try.", author: "Anonymous" }
        ],
        es: [
            { text: "La única manera de hacer un gran trabajo es amar lo que haces.", author: "Steve Jobs" },
            { text: "El éxito es la suma de pequeños esfuerzos repetidos día tras día.", author: "Robert Collier" },
            { text: "Cree en ti mismo y todo será posible.", author: "Anónimo" },
            { text: "La persistencia es el camino del éxito.", author: "Charles Chaplin" },
            { text: "El futuro pertenece a quienes creen en la belleza de sus sueños.", author: "Eleanor Roosevelt" },
            { text: "Eres más fuerte de lo que piensas.", author: "Anónimo" },
            { text: "Las grandes cosas nunca vienen de las zonas de confort.", author: "Anónimo" },
            { text: "La motivación te hace empezar. El hábito te mantiene.", author: "Jim Ryun" },
            { text: "No esperes. El momento perfecto nunca llegará.", author: "Napoleon Hill" },
            { text: "Sé el cambio que quieres ver en el mundo.", author: "Mahatma Gandhi" },
            { text: "El único lugar donde el éxito viene antes que el trabajo es en el diccionario.", author: "Vidal Sassoon" },
            { text: "Sueña en grande, empieza en pequeño, pero sobre todo, empieza.", author: "Simon Sinek" },
            { text: "La vida es 10% lo que te pasa y 90% cómo reaccionas.", author: "Charles R. Swindoll" },
            { text: "Haz lo que puedas, con lo que tienes, donde estás.", author: "Theodore Roosevelt" },
            { text: "Un pesimista ve dificultad en cada oportunidad. Un optimista ve oportunidad en cada dificultad.", author: "Winston Churchill" },
            { text: "No necesitas ser genial para empezar, pero necesitas empezar para ser genial.", author: "Zig Ziglar" },
            { text: "La mente es todo. Lo que piensas, te conviertes.", author: "Buda" },
            { text: "Tu limitación es solo tu imaginación.", author: "Anónimo" },
            { text: "Sé fiel a tus sueños, no a tus expectativas.", author: "Anónimo" },
            { text: "Lo único imposible es aquello que no intentas.", author: "Anónimo" }
        ]
    }
};

async function loadQuote() {
    console.log('💬 Carregando citação...');
    
    const today = new Date().toDateString();
    const cachedQuote = localStorage.getItem('cachedQuote');
    const cachedQuoteDate = localStorage.getItem('cachedQuoteDate');
    
    if (cachedQuote && cachedQuoteDate === today) {
        const quote = JSON.parse(cachedQuote);
        console.log('✅ Usando citação em cache');
        displayQuote(quote.text, quote.author);
        return;
    }
    
    try {
        const quote = await fetchQuoteFromAPI();
        if (quote) {
            displayQuote(quote.text, quote.author);
            localStorage.setItem('cachedQuote', JSON.stringify(quote));
            localStorage.setItem('cachedQuoteDate', today);
            console.log('✅ Citação carregada da API');
        } else {
            useFallbackQuote();
        }
    } catch (error) {
        console.error('❌ Erro ao carregar citação:', error);
        useFallbackQuote();
    }
}

async function fetchQuoteFromAPI() {
    try {
        const response = await fetch('https://zenquotes.io/api/today', {
            method: 'GET'
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data && data[0]) {
            return {
                text: data[0].q,
                author: data[0].a
            };
        }
        
        return null;
    } catch (error) {
        console.error('Erro ao buscar da ZenQuotes:', error);
        
        try {
            const response = await fetch('https://api.quotable.io/random?tags=inspirational');
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            
            return {
                text: data.content,
                author: data.author
            };
        } catch (altError) {
            console.error('Erro ao buscar da Quotable:', altError);
            return null;
        }
    }
}

function useFallbackQuote() {
    console.log('🔄 Usando citação fallback');
    
    const language = localStorage.getItem('language') || 'pt';
    const quotes = QuotesManager.fallbackQuotes[language] || QuotesManager.fallbackQuotes.pt;
    
    const dayOfYear = Math.floor((new Date() - new Date(new Date().getFullYear(), 0, 0)) / 1000 / 60 / 60 / 24);
    const index = dayOfYear % quotes.length;
    
    const quote = quotes[index];
    displayQuote(quote.text, quote.author);
    
    localStorage.setItem('cachedQuote', JSON.stringify(quote));
    localStorage.setItem('cachedQuoteDate', new Date().toDateString());
}

function displayQuote(text, author) {
    const quoteTextEl = document.getElementById('quote-text');
    const quoteAuthorEl = document.getElementById('quote-author');
    
    if (quoteTextEl && quoteAuthorEl) {
        quoteTextEl.style.opacity = '0';
        quoteAuthorEl.style.opacity = '0';
        
        setTimeout(() => {
            quoteTextEl.textContent = `"${text}"`;
            quoteAuthorEl.textContent = `— ${author}`;
            
            quoteTextEl.style.transition = 'opacity 0.5s ease';
            quoteAuthorEl.style.transition = 'opacity 0.5s ease';
            
            quoteTextEl.style.opacity = '1';
            quoteAuthorEl.style.opacity = '1';
        }, 100);
    }
    
    QuotesManager.currentQuote = { text, author };
}

function refreshQuote() {
    localStorage.removeItem('cachedQuote');
    localStorage.removeItem('cachedQuoteDate');
    loadQuote();
}

function addQuoteRefreshButton() {
    const quoteContainer = document.querySelector('.quote-container');
    if (!quoteContainer) return;
    
    const refreshBtn = document.createElement('button');
    refreshBtn.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="23 4 23 10 17 10"></polyline>
            <polyline points="1 20 1 14 7 14"></polyline>
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
        </svg>
    `;
    refreshBtn.className = 'quote-refresh-btn';
    refreshBtn.title = 'Nova citação';
    refreshBtn.style.cssText = `
        margin-top: 10px;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        border: none;
        background: var(--card-bg);
        backdrop-filter: blur(10px);
        color: var(--text-primary);
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        opacity: 0;
        transition: all 0.3s ease;
    `;
    
    quoteContainer.addEventListener('mouseenter', () => {
        refreshBtn.style.opacity = '0.6';
    });
    
    quoteContainer.addEventListener('mouseleave', () => {
        refreshBtn.style.opacity = '0';
    });
    
    refreshBtn.addEventListener('mouseenter', () => {
        refreshBtn.style.opacity = '1';
        refreshBtn.style.transform = 'scale(1.1)';
    });
    
    refreshBtn.addEventListener('mouseleave', () => {
        refreshBtn.style.opacity = '0.6';
        refreshBtn.style.transform = 'scale(1)';
    });
    
    refreshBtn.addEventListener('click', () => {
        refreshBtn.style.transform = 'rotate(360deg) scale(1.1)';
        setTimeout(() => {
            refreshBtn.style.transform = 'rotate(0deg) scale(1)';
        }, 500);
        refreshQuote();
    });
    
    quoteContainer.appendChild(refreshBtn);
}

function shareQuote() {
    if (!QuotesManager.currentQuote) return;
    
    const text = `"${QuotesManager.currentQuote.text}" — ${QuotesManager.currentQuote.author}`;
    
    if (navigator.share) {
        navigator.share({
            title: 'Citação Inspiradora',
            text: text
        }).catch(err => console.log('Erro ao compartilhar:', err));
    } else {
        navigator.clipboard.writeText(text).then(() => {
            showNotification('Citação copiada! 📋');
        });
    }
}

function addShareQuoteButton() {
    const quoteContainer = document.querySelector('.quote-container');
    if (!quoteContainer) return;
    
    const shareBtn = document.createElement('button');
    shareBtn.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="18" cy="5" r="3"></circle>
            <circle cx="6" cy="12" r="3"></circle>
            <circle cx="18" cy="19" r="3"></circle>
            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
            <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
        </svg>
    `;
    shareBtn.className = 'quote-share-btn';
    shareBtn.title = 'Compartilhar citação';
    shareBtn.style.cssText = `
        margin-top: 10px;
        margin-left: 10px;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        border: none;
        background: var(--card-bg);
        backdrop-filter: blur(10px);
        color: var(--text-primary);
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        opacity: 0;
        transition: all 0.3s ease;
    `;
    
    quoteContainer.addEventListener('mouseenter', () => {
        shareBtn.style.opacity = '0.6';
    });
    
    quoteContainer.addEventListener('mouseleave', () => {
        shareBtn.style.opacity = '0';
    });
    
    shareBtn.addEventListener('mouseenter', () => {
        shareBtn.style.opacity = '1';
        shareBtn.style.transform = 'scale(1.1)';
    });
    
    shareBtn.addEventListener('mouseleave', () => {
        shareBtn.style.opacity = '0.6';
        shareBtn.style.transform = 'scale(1)';
    });
    
    shareBtn.addEventListener('click', shareQuote);
    
    quoteContainer.appendChild(shareBtn);
}

function showNotification(message) {
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--card-bg);
        backdrop-filter: blur(20px);
        color: var(--text-primary);
        padding: 15px 25px;
        border-radius: 10px;
        box-shadow: 0 4px 20px var(--shadow);
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

function saveQuoteAsFavorite() {
    if (!QuotesManager.currentQuote) return;
    
    const favorites = JSON.parse(localStorage.getItem('favoriteQuotes') || '[]');
    
    const alreadySaved = favorites.some(q => q.text === QuotesManager.currentQuote.text);
    
    if (!alreadySaved) {
        favorites.push(QuotesManager.currentQuote);
        localStorage.setItem('favoriteQuotes', JSON.stringify(favorites));
        showNotification('Citação salva nos favoritos! ⭐');
    } else {
        showNotification('Citação já está nos favoritos!');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        addQuoteRefreshButton();
        addShareQuoteButton();
    }, 1000);
});

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        loadQuote,
        refreshQuote,
        shareQuote,
        saveQuoteAsFavorite
    };
}