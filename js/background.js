const BackgroundManager = {
    unsplashAccessKey: 'pFqrYbhIAXs', 
    currentBackground: null,
    fallbackImages: [
        'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80',
        'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=1920&q=80',
        'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1920&q=80',
        'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1920&q=80',
        'https://images.unsplash.com/photo-1426604966848-d7adac402bff?w=1920&q=80',
        'https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=1920&q=80',
        'https://images.unsplash.com/photo-1501594907352-04cda38ebc29?w=1920&q=80',
        'https://images.unsplash.com/photo-1505142468610-359e7d316be0?w=1920&q=80',
        'https://images.unsplash.com/photo-1519904981063-b0cf448d479e?w=1920&q=80',
        'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1920&q=80'
    ]
};

async function loadBackground() {
    console.log('🖼️ Carregando background...');
    
    const today = new Date().toDateString();
    const cachedBg = localStorage.getItem('cachedBackground');
    const cachedDate = localStorage.getItem('cachedBackgroundDate');
    
    if (cachedBg && cachedDate === today) {
        console.log('✅ Usando background em cache');
        setBackground(cachedBg);
        return;
    }
    
    const userKey = localStorage.getItem('unsplashKey');
    if (userKey) {
        BackgroundManager.unsplashAccessKey = userKey;
    }
    
    try {
        const background = await fetchUnsplashImage();
        if (background) {
            setBackground(background);
            localStorage.setItem('cachedBackground', background);
            localStorage.setItem('cachedBackgroundDate', today);
            console.log('✅ Background carregado da Unsplash');
        } else {
            useFallbackBackground();
        }
    } catch (error) {
        console.error('❌ Erro ao carregar background:', error);
        useFallbackBackground();
    }
}

async function fetchUnsplashImage() {
    if (!BackgroundManager.unsplashAccessKey || BackgroundManager.unsplashAccessKey === 'YOUR_UNSPLASH_ACCESS_KEY') {
        console.log('⚠️ Chave Unsplash não configurada, usando imagens fallback');
        return null;
    }
    
    const collections = ['nature', 'landscape', 'mountain', 'ocean', 'forest', 'sky'];
    const randomQuery = collections[Math.floor(Math.random() * collections.length)];
    
    const url = `https://api.unsplash.com/photos/random?query=${randomQuery}&orientation=landscape&content_filter=high`;
    
    try {
        const response = await fetch(url, {
            headers: {
                'Authorization': `Client-ID ${BackgroundManager.unsplashAccessKey}`
            }
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.user) {
            localStorage.setItem('backgroundAuthor', data.user.name);
            localStorage.setItem('backgroundAuthorLink', data.user.links.html);
        }
        
        return data.urls.full || data.urls.regular;
    } catch (error) {
        console.error('Erro ao buscar da Unsplash:', error);
        return null;
    }
}

function useFallbackBackground() {
    console.log('🔄 Usando imagem fallback');
    const randomIndex = Math.floor(Math.random() * BackgroundManager.fallbackImages.length);
    const fallbackUrl = BackgroundManager.fallbackImages[randomIndex];
    setBackground(fallbackUrl);
}

function setBackground(imageUrl) {
    const bgContainer = document.getElementById('background-container');
    
    const img = new Image();
    
    img.onload = () => {
        bgContainer.style.opacity = '0';
        
        setTimeout(() => {
            bgContainer.style.backgroundImage = `url(${imageUrl})`;
            bgContainer.style.opacity = '1';
        }, 300);
        
        BackgroundManager.currentBackground = imageUrl;
    };
    
    img.onerror = () => {
        console.error('Erro ao carregar imagem, tentando fallback');
        if (imageUrl !== BackgroundManager.fallbackImages[0]) {
            useFallbackBackground();
        }
    };
    
    img.src = imageUrl;
}

function refreshBackground() {
    localStorage.removeItem('cachedBackground');
    localStorage.removeItem('cachedBackgroundDate');
    loadBackground();
}

function addBackgroundRefreshButton() {
    const refreshBtn = document.createElement('button');
    refreshBtn.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="23 4 23 10 17 10"></polyline>
            <polyline points="1 20 1 14 7 14"></polyline>
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
        </svg>
    `;
    refreshBtn.className = 'background-refresh-btn';
    refreshBtn.title = 'Nova imagem de fundo';
    refreshBtn.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        width: 40px;
        height: 40px;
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
        z-index: 100;
    `;
    
    document.body.addEventListener('mousemove', () => {
        refreshBtn.style.opacity = '0.5';
        setTimeout(() => {
            refreshBtn.style.opacity = '0';
        }, 2000);
    });
    
    refreshBtn.addEventListener('mouseenter', () => {
        refreshBtn.style.opacity = '1';
        refreshBtn.style.transform = 'scale(1.1)';
    });
    
    refreshBtn.addEventListener('mouseleave', () => {
        refreshBtn.style.opacity = '0.5';
        refreshBtn.style.transform = 'scale(1)';
    });
    
    refreshBtn.addEventListener('click', () => {
        refreshBtn.style.transform = 'rotate(360deg) scale(1.1)';
        setTimeout(() => {
            refreshBtn.style.transform = 'rotate(0deg) scale(1)';
        }, 500);
        refreshBackground();
    });
    
    document.body.appendChild(refreshBtn);
}

async function downloadBackground() {
    if (!BackgroundManager.currentBackground) return;
    
    try {
        const response = await fetch(BackgroundManager.currentBackground);
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `momentum-background-${Date.now()}.jpg`;
        a.click();
        
        URL.revokeObjectURL(url);
    } catch (error) {
        console.error('Erro ao baixar background:', error);
    }
}

function showBackgroundCredits() {
    const author = localStorage.getItem('backgroundAuthor');
    const authorLink = localStorage.getItem('backgroundAuthorLink');
    
    if (author && authorLink) {
        const creditsDiv = document.createElement('div');
        creditsDiv.style.cssText = `
            position: fixed;
            bottom: 10px;
            left: 10px;
            font-size: 11px;
            color: var(--text-tertiary);
            background: var(--card-bg);
            backdrop-filter: blur(10px);
            padding: 5px 10px;
            border-radius: 15px;
            opacity: 0;
            transition: opacity 0.3s ease;
            z-index: 100;
        `;
        creditsDiv.innerHTML = `
            📷 Foto por <a href="${authorLink}?utm_source=momentum&utm_medium=referral" 
            target="_blank" 
            style="color: var(--text-primary); text-decoration: none; font-weight: 500;">
            ${author}
            </a> no 
            <a href="https://unsplash.com?utm_source=momentum&utm_medium=referral" 
            target="_blank" 
            style="color: var(--text-primary); text-decoration: none; font-weight: 500;">
            Unsplash
            </a>
        `;
        
        document.body.appendChild(creditsDiv);
        
        document.addEventListener('mousemove', (e) => {
            if (e.clientX < 300 && e.clientY > window.innerHeight - 100) {
                creditsDiv.style.opacity = '1';
            } else {
                creditsDiv.style.opacity = '0';
            }
        });
    }
}

function enableCustomBackground() {
    const customBgBtn = document.createElement('button');
    customBgBtn.textContent = '📁 Usar meu background';
    customBgBtn.className = 'custom-bg-btn';
    customBgBtn.style.cssText = `
        position: fixed;
        bottom: 70px;
        right: 20px;
        padding: 10px 15px;
        border-radius: 20px;
        border: none;
        background: var(--card-bg);
        backdrop-filter: blur(10px);
        color: var(--text-primary);
        font-size: 12px;
        cursor: pointer;
        opacity: 0;
        transition: all 0.3s ease;
        z-index: 100;
    `;
    
    document.body.addEventListener('mousemove', () => {
        customBgBtn.style.opacity = '0.5';
        setTimeout(() => {
            customBgBtn.style.opacity = '0';
        }, 2000);
    });
    
    customBgBtn.addEventListener('mouseenter', () => {
        customBgBtn.style.opacity = '1';
    });
    
    customBgBtn.addEventListener('mouseleave', () => {
        customBgBtn.style.opacity = '0.5';
    });
    
    customBgBtn.addEventListener('click', () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        
        input.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            
            const reader = new FileReader();
            reader.onload = (e) => {
                const imageUrl = e.target.result;
                setBackground(imageUrl);
                localStorage.setItem('customBackground', imageUrl);
                localStorage.setItem('cachedBackground', imageUrl);
                localStorage.setItem('cachedBackgroundDate', new Date().toDateString());
            };
            reader.readAsDataURL(file);
        });
        
        input.click();
    });
    
    document.body.appendChild(customBgBtn);
}

document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        addBackgroundRefreshButton();
        enableCustomBackground();
        showBackgroundCredits();
    }, 1000);
    
    const customBg = localStorage.getItem('customBackground');
    if (customBg) {
        console.log('🎨 Usando background personalizado');
    }
});

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        loadBackground,
        refreshBackground,
        downloadBackground
    };
}