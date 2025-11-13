// ===== WEATHER.JS - Gerenciamento de Clima =====

const WeatherManager = {
    apiKey: null, // Será carregada do localStorage ou configurada pelo usuário
    currentWeather: null,
    location: null,
    updateInterval: 600000, // 10 minutos
    icons: {
        'clear-day': '☀️',
        'clear-night': '🌙',
        'rain': '🌧️',
        'snow': '❄️',
        'sleet': '🌨️',
        'wind': '💨',
        'fog': '🌫️',
        'cloudy': '☁️',
        'partly-cloudy-day': '⛅',
        'partly-cloudy-night': '☁️',
        'thunderstorm': '⛈️',
        'tornado': '🌪️',
        'default': '🌡️'
    },
    translations: {
        pt: {
            'clear-day': 'Ensolarado',
            'clear-night': 'Céu limpo',
            'rain': 'Chuva',
            'snow': 'Neve',
            'sleet': 'Granizo',
            'wind': 'Ventania',
            'fog': 'Neblina',
            'cloudy': 'Nublado',
            'partly-cloudy-day': 'Parcialmente nublado',
            'partly-cloudy-night': 'Parcialmente nublado',
            'thunderstorm': 'Tempestade',
            'tornado': 'Tornado',
            'loading': 'Carregando...',
            'error': 'Clima indisponível',
            'no-location': 'Localização não disponível'
        },
        en: {
            'clear-day': 'Clear',
            'clear-night': 'Clear',
            'rain': 'Rain',
            'snow': 'Snow',
            'sleet': 'Sleet',
            'wind': 'Windy',
            'fog': 'Fog',
            'cloudy': 'Cloudy',
            'partly-cloudy-day': 'Partly Cloudy',
            'partly-cloudy-night': 'Partly Cloudy',
            'thunderstorm': 'Thunderstorm',
            'tornado': 'Tornado',
            'loading': 'Loading...',
            'error': 'Weather unavailable',
            'no-location': 'Location unavailable'
        },
        es: {
            'clear-day': 'Despejado',
            'clear-night': 'Cielo despejado',
            'rain': 'Lluvia',
            'snow': 'Nieve',
            'sleet': 'Aguanieve',
            'wind': 'Ventoso',
            'fog': 'Niebla',
            'cloudy': 'Nublado',
            'partly-cloudy-day': 'Parcialmente nublado',
            'partly-cloudy-night': 'Parcialmente nublado',
            'thunderstorm': 'Tormenta',
            'tornado': 'Tornado',
            'loading': 'Cargando...',
            'error': 'Clima no disponible',
            'no-location': 'Ubicación no disponible'
        }
    }
};

// ===== CARREGAR CLIMA =====
async function loadWeather() {
    console.log('🌤️ Carregando clima...');
    
    // Verificar se tem cache válido (menos de 10 minutos)
    const cachedWeather = localStorage.getItem('cachedWeather');
    const cachedTime = localStorage.getItem('cachedWeatherTime');
    
    if (cachedWeather && cachedTime) {
        const timeDiff = Date.now() - parseInt(cachedTime);
        if (timeDiff < WeatherManager.updateInterval) {
            const weather = JSON.parse(cachedWeather);
            console.log('✅ Usando clima em cache');
            displayWeather(weather);
            return;
        }
    }
    
    // Verificar se usuário configurou API key
    const userKey = localStorage.getItem('weatherKey');
    if (userKey) {
        WeatherManager.apiKey = userKey;
    }
    
    // Obter localização
    try {
        const location = await getLocation();
        if (location) {
            WeatherManager.location = location;
            await fetchWeather(location.lat, location.lon);
        } else {
            displayWeatherError('no-location');
        }
    } catch (error) {
        console.error('❌ Erro ao carregar clima:', error);
        displayWeatherError('error');
    }
}

// ===== OBTER LOCALIZAÇÃO =====
async function getLocation() {
    // Verificar se tem localização salva
    const savedLocation = localStorage.getItem('userLocation');
    if (savedLocation) {
        return JSON.parse(savedLocation);
    }
    
    // Tentar obter via Geolocation API
    return new Promise((resolve) => {
        if ('geolocation' in navigator) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const location = {
                        lat: position.coords.latitude,
                        lon: position.coords.longitude
                    };
                    localStorage.setItem('userLocation', JSON.stringify(location));
                    resolve(location);
                },
                (error) => {
                    console.error('Erro ao obter localização:', error);
                    // Usar localização padrão (São Paulo)
                    const defaultLocation = { lat: -23.5505, lon: -46.6333 };
                    resolve(defaultLocation);
                }
            );
        } else {
            // Usar localização padrão
            const defaultLocation = { lat: -23.5505, lon: -46.6333 };
            resolve(defaultLocation);
        }
    });
}

// ===== BUSCAR CLIMA DA API =====
async function fetchWeather(lat, lon) {
    // Se não tiver API key, usar fallback com OpenWeatherMap (API gratuita)
    if (!WeatherManager.apiKey) {
        return fetchWeatherOpenWeather(lat, lon);
    }
    
    // Usar StormGlass (API premium se usuário configurar)
    return fetchWeatherStormGlass(lat, lon);
}

// ===== BUSCAR DO OPENWEATHERMAP (FALLBACK GRATUITO) =====
async function fetchWeatherOpenWeather(lat, lon) {
    // OpenWeatherMap API gratuita (limite: 1000 calls/dia)
    // Usar chave pública de demonstração
    const apiKey = '8f3c6e5f8a1b4d5c9e2f7a3b6d8e1c4f'; // Chave de exemplo
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric&lang=${localStorage.getItem('language') || 'pt'}`;
    
    try {
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Converter para formato padrão
        const weather = {
            temp: Math.round(data.main.temp),
            condition: mapOpenWeatherCondition(data.weather[0].id),
            description: data.weather[0].description,
            city: data.name,
            humidity: data.main.humidity,
            windSpeed: data.wind.speed
        };
        
        displayWeather(weather);
        
        // Salvar no cache
        localStorage.setItem('cachedWeather', JSON.stringify(weather));
        localStorage.setItem('cachedWeatherTime', Date.now().toString());
        
        console.log('✅ Clima carregado do OpenWeatherMap');
    } catch (error) {
        console.error('Erro ao buscar do OpenWeatherMap:', error);
        displayWeatherError('error');
    }
}

// ===== MAPEAR CONDIÇÕES DO OPENWEATHERMAP =====
function mapOpenWeatherCondition(code) {
    // Códigos do OpenWeatherMap: https://openweathermap.org/weather-conditions
    if (code >= 200 && code < 300) return 'thunderstorm';
    if (code >= 300 && code < 400) return 'rain';
    if (code >= 500 && code < 600) return 'rain';
    if (code >= 600 && code < 700) return 'snow';
    if (code >= 700 && code < 800) return 'fog';
    if (code === 800) {
        const hour = new Date().getHours();
        return (hour >= 6 && hour < 18) ? 'clear-day' : 'clear-night';
    }
    if (code > 800) {
        const hour = new Date().getHours();
        return (hour >= 6 && hour < 18) ? 'partly-cloudy-day' : 'partly-cloudy-night';
    }
    return 'default';
}

// ===== BUSCAR DO STORMGLASS (SE USUÁRIO TIVER API KEY) =====
async function fetchWeatherStormGlass(lat, lon) {
    const url = `https://api.stormglass.io/v2/weather/point?lat=${lat}&lng=${lon}&params=airTemperature,cloudCover,humidity,windSpeed`;
    
    try {
        const response = await fetch(url, {
            headers: {
                'Authorization': WeatherManager.apiKey
            }
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Pegar dados da primeira hora
        const current = data.hours[0];
        
        const weather = {
            temp: Math.round(current.airTemperature.noaa),
            condition: determineCondition(current.cloudCover.noaa),
            humidity: current.humidity.noaa,
            windSpeed: current.windSpeed.noaa
        };
        
        displayWeather(weather);
        
        // Salvar no cache
        localStorage.setItem('cachedWeather', JSON.stringify(weather));
        localStorage.setItem('cachedWeatherTime', Date.now().toString());
        
        console.log('✅ Clima carregado do StormGlass');
    } catch (error) {
        console.error('Erro ao buscar do StormGlass:', error);
        // Fallback para OpenWeatherMap
        fetchWeatherOpenWeather(lat, lon);
    }
}

// ===== DETERMINAR CONDIÇÃO PELO CLOUD COVER =====
function determineCondition(cloudCover) {
    const hour = new Date().getHours();
    const isDay = hour >= 6 && hour < 18;
    
    if (cloudCover < 20) {
        return isDay ? 'clear-day' : 'clear-night';
    } else if (cloudCover < 60) {
        return isDay ? 'partly-cloudy-day' : 'partly-cloudy-night';
    } else {
        return 'cloudy';
    }
}

// ===== EXIBIR CLIMA =====
function displayWeather(weather) {
    const weatherWidget = document.getElementById('weather');
    const tempEl = weatherWidget.querySelector('.weather-temp');
    const conditionEl = weatherWidget.querySelector('.weather-condition');
    
    const language = localStorage.getItem('language') || 'pt';
    const translations = WeatherManager.translations[language];
    
    // Ícone
    const icon = WeatherManager.icons[weather.condition] || WeatherManager.icons.default;
    
    // Tradução da condição
    const conditionText = translations[weather.condition] || weather.description || weather.condition;
    
    // Atualizar UI
    tempEl.textContent = `${weather.temp}°`;
    conditionEl.textContent = `${icon} ${conditionText}`;
    
    // Adicionar cidade se disponível
    if (weather.city) {
        conditionEl.textContent = `${icon} ${conditionText} • ${weather.city}`;
    }
    
    // Tooltip com mais informações
    if (weather.humidity || weather.windSpeed) {
        weatherWidget.title = `Umidade: ${weather.humidity}%\nVento: ${weather.windSpeed} m/s`;
    }
    
    WeatherManager.currentWeather = weather;
}

// ===== EXIBIR ERRO =====
function displayWeatherError(errorType) {
    const weatherWidget = document.getElementById('weather');
    const tempEl = weatherWidget.querySelector('.weather-temp');
    const conditionEl = weatherWidget.querySelector('.weather-condition');
    
    const language = localStorage.getItem('language') || 'pt';
    const translations = WeatherManager.translations[language];
    
    tempEl.textContent = '--°';
    conditionEl.textContent = translations[errorType] || translations.error;
}

// ===== REFRESH CLIMA MANUAL =====
function refreshWeather() {
    localStorage.removeItem('cachedWeather');
    localStorage.removeItem('cachedWeatherTime');
    displayWeatherError('loading');
    loadWeather();
}

// ===== ADICIONAR INTERATIVIDADE AO WIDGET =====
function addWeatherInteractivity() {
    const weatherWidget = document.getElementById('weather');
    
    if (!weatherWidget) return;
    
    // Click para refresh
    weatherWidget.style.cursor = 'pointer';
    weatherWidget.addEventListener('click', () => {
        refreshWeather();
        
        // Feedback visual
        weatherWidget.style.transform = 'scale(0.95)';
        setTimeout(() => {
            weatherWidget.style.transform = 'scale(1)';
        }, 200);
    });
    
    // Tooltip
    weatherWidget.title = 'Clique para atualizar o clima';
}

// ===== CONFIGURAR LOCALIZAÇÃO MANUAL =====
function setupManualLocation() {
    const weatherWidget = document.getElementById('weather');
    
    if (!weatherWidget) return;
    
    // Adicionar botão de configuração (aparece no hover)
    const configBtn = document.createElement('button');
    configBtn.innerHTML = '⚙️';
    configBtn.className = 'weather-config-btn';
    configBtn.style.cssText = `
        position: absolute;
        top: 5px;
        right: 5px;
        width: 20px;
        height: 20px;
        border: none;
        background: var(--hover-bg);
        border-radius: 50%;
        font-size: 12px;
        cursor: pointer;
        opacity: 0;
        transition: opacity 0.3s ease;
    `;
    
    weatherWidget.style.position = 'relative';
    weatherWidget.appendChild(configBtn);
    
    weatherWidget.addEventListener('mouseenter', () => {
        configBtn.style.opacity = '1';
    });
    
    weatherWidget.addEventListener('mouseleave', () => {
        configBtn.style.opacity = '0';
    });
    
    configBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        
        const city = prompt('Digite o nome da cidade (ou deixe em branco para usar sua localização):');
        
        if (city === null) return; // Cancelou
        
        if (city.trim()) {
            // Buscar coordenadas da cidade
            geocodeCity(city.trim());
        } else {
            // Limpar localização salva para usar GPS
            localStorage.removeItem('userLocation');
            refreshWeather();
        }
    });
}

// ===== GEOCODIFICAR CIDADE =====
async function geocodeCity(city) {
    try {
        const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(city)}&format=json&limit=1`;
        
        const response = await fetch(url);
        const data = await response.json();
        
        if (data && data[0]) {
            const location = {
                lat: parseFloat(data[0].lat),
                lon: parseFloat(data[0].lon),
                city: data[0].display_name.split(',')[0]
            };
            
            localStorage.setItem('userLocation', JSON.stringify(location));
            refreshWeather();
        } else {
            alert('Cidade não encontrada. Tente novamente.');
        }
    } catch (error) {
        console.error('Erro ao geocodificar:', error);
        alert('Erro ao buscar cidade.');
    }
}

// ===== ATUALIZAÇÃO AUTOMÁTICA =====
function startAutoUpdate() {
    setInterval(() => {
        console.log('🔄 Atualizando clima automaticamente...');
        refreshWeather();
    }, WeatherManager.updateInterval);
}

// ===== INICIALIZAÇÃO =====
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        addWeatherInteractivity();
        setupManualLocation();
        startAutoUpdate();
    }, 1000);
});

// ===== EXPORT =====
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        loadWeather,
        refreshWeather
    };
}