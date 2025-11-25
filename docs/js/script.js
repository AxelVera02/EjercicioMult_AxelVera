// ===== MENÚ RESPONSIVE =====
const menuToggle = document.getElementById('menuToggle');
const navMenu = document.getElementById('navMenu');

if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        
        const spans = menuToggle.querySelectorAll('span');
        spans[0].style.transform = navMenu.classList.contains('active') 
            ? 'rotate(45deg) translate(5px, 5px)' 
            : 'none';
        spans[1].style.opacity = navMenu.classList.contains('active') ? '0' : '1';
        spans[2].style.transform = navMenu.classList.contains('active') 
            ? 'rotate(-45deg) translate(7px, -6px)' 
            : 'none';
    });

    const navLinks = navMenu.querySelectorAll('a');
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            const spans = menuToggle.querySelectorAll('span');
            spans[0].style.transform = 'none';
            spans[1].style.opacity = '1';
            spans[2].style.transform = 'none';
        });
    });
}

// ===== PROXY CORS (Para descargar desde servidores externos) =====
// Opciones de proxies gratuitos:
const CORS_PROXIES = [
    'https://corsproxy.io/?',
    'https://api.allorigins.win/raw?url=',
    'https://cors-anywhere.herokuapp.com/'
];

// Usar el primer proxy disponible
const PROXY = CORS_PROXIES[0];

// ===== FUNCIÓN PARA DESCARGAR IMÁGENES =====
function downloadImage(url, filename) {
    showNotification('Descargando imagen...', 'info');
    
    fetch(url)
        .then(response => {
            if (!response.ok) throw new Error('Error en la descarga');
            return response.blob();
        })
        .then(blob => {
            const link = document.createElement('a');
            const objectUrl = URL.createObjectURL(blob);
            link.href = objectUrl;
            link.download = filename + '.jpg';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(objectUrl);
            
            showNotification('¡Imagen descargada exitosamente!');
        })
        .catch(error => {
            console.error('Error:', error);
            showNotification('Error al descargar la imagen', 'error');
        });
}

// ===== FUNCIÓN PARA DESCARGAR AUDIO CON PROXY =====
function downloadAudio(url, filename) {
    showNotification('Iniciando descarga de audio...', 'info');
    
    // Usar proxy CORS para evitar restricciones
    const proxiedUrl = PROXY + encodeURIComponent(url);
    
    fetch(proxiedUrl, {
        method: 'GET'
    })
        .then(response => {
            if (!response.ok) throw new Error('Error en la descarga');
            return response.blob();
        })
        .then(blob => {
            const link = document.createElement('a');
            const objectUrl = URL.createObjectURL(blob);
            link.href = objectUrl;
            link.download = filename + '.mp3';
            link.style.display = 'none';
            document.body.appendChild(link);
            link.click();
            
            setTimeout(() => {
                document.body.removeChild(link);
                URL.revokeObjectURL(objectUrl);
            }, 100);
            
            showNotification('¡Audio descargado exitosamente!');
        })
        .catch(error => {
            console.error('Error al descargar:', error);
            // Método alternativo: abrir en nueva pestaña
            showNotification('Abriendo audio en nueva pestaña...', 'info');
            window.open(url, '_blank');
        });
}

// ===== FUNCIÓN PARA DESCARGAR VIDEO CON PROXY =====
function downloadVideo(url, filename) {
    showNotification('Iniciando descarga de video...', 'info');
    
    // Usar proxy CORS para evitar restricciones
    const proxiedUrl = PROXY + encodeURIComponent(url);
    
    fetch(proxiedUrl, {
        method: 'GET'
    })
        .then(response => {
            if (!response.ok) throw new Error('Error en la descarga');
            return response.blob();
        })
        .then(blob => {
            const link = document.createElement('a');
            const objectUrl = URL.createObjectURL(blob);
            link.href = objectUrl;
            link.download = filename + '.mp4';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(objectUrl);
            
            showNotification('¡Video descargado exitosamente!');
        })
        .catch(error => {
            console.error('Error:', error);
            // Método alternativo: abrir en nueva pestaña
            showNotification('Abriendo video en nueva pestaña...', 'info');
            window.open(url, '_blank');
        });
}

// ===== MÉTODO ALTERNATIVO: Descargar con fetch directo + manejo de errores =====
async function downloadMediaAlternative(url, filename, type = 'audio') {
    showNotification(`Descargando ${type}...`, 'info');
    
    try {
        // Intentar descarga directa primero
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error('Descarga directa fallida, intentando con proxy...');
        }
        
        const blob = await response.blob();
        const extension = type === 'audio' ? '.mp3' : '.mp4';
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = filename + extension;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(link.href);
        
        showNotification(`¡${type.charAt(0).toUpperCase() + type.slice(1)} descargado!`);
        
    } catch (error) {
        console.log('Intento directo falló, usando proxy...');
        
        try {
            // Intentar con proxy
            const proxiedUrl = PROXY + encodeURIComponent(url);
            const response = await fetch(proxiedUrl);
            
            if (!response.ok) throw new Error('Proxy falló');
            
            const blob = await response.blob();
            const extension = type === 'audio' ? '.mp3' : '.mp4';
            
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = filename + extension;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(link.href);
            
            showNotification(`¡${type.charAt(0).toUpperCase() + type.slice(1)} descargado!`);
            
        } catch (proxyError) {
            console.error('Todos los métodos fallaron:', proxyError);
            showNotification('Abriendo en nueva pestaña...', 'info');
            window.open(url, '_blank');
        }
    }
}

// ===== NOTIFICACIONES =====
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.textContent = message;
    
    let backgroundColor;
    switch(type) {
        case 'success':
            backgroundColor = '#10b981';
            break;
        case 'error':
            backgroundColor = '#ef4444';
            break;
        case 'info':
            backgroundColor = '#3b82f6';
            break;
        default:
            backgroundColor = '#10b981';
    }
    
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${backgroundColor};
        color: white;
        padding: 15px 25px;
        border-radius: 10px;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        z-index: 10000;
        animation: slideIn 0.3s ease-out;
        font-weight: 600;
        max-width: 300px;
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => {
            if (document.body.contains(notification)) {
                document.body.removeChild(notification);
            }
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

// ===== CANVAS INTERACTIVO =====
if (document.getElementById('drawingCanvas')) {
    const canvas = document.getElementById('drawingCanvas');
    const ctx = canvas.getContext('2d');
    const colorPicker = document.getElementById('colorPicker');
    const sizePicker = document.getElementById('sizePicker');
    const sizeValue = document.getElementById('sizeValue');
    const clearBtn = document.getElementById('clearCanvas');
    const saveBtn = document.getElementById('saveCanvas');

    let isDrawing = false;
    let currentColor = colorPicker.value;
    let currentSize = sizePicker.value;

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    colorPicker.addEventListener('change', (e) => {
        currentColor = e.target.value;
    });

    sizePicker.addEventListener('input', (e) => {
        currentSize = e.target.value;
        sizeValue.textContent = currentSize;
    });

    function getMousePos(canvas, e) {
        const rect = canvas.getBoundingClientRect();
        return {
            x: (e.clientX - rect.left) * (canvas.width / rect.width),
            y: (e.clientY - rect.top) * (canvas.height / rect.height)
        };
    }

    canvas.addEventListener('mousedown', (e) => {
        isDrawing = true;
        const pos = getMousePos(canvas, e);
        ctx.beginPath();
        ctx.moveTo(pos.x, pos.y);
    });

    canvas.addEventListener('mousemove', (e) => {
        if (!isDrawing) return;
        
        const pos = getMousePos(canvas, e);
        ctx.strokeStyle = currentColor;
        ctx.lineWidth = currentSize;
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
    });

    canvas.addEventListener('mouseup', () => {
        isDrawing = false;
    });

    canvas.addEventListener('mouseleave', () => {
        isDrawing = false;
    });

    canvas.addEventListener('touchstart', (e) => {
        e.preventDefault();
        isDrawing = true;
        const touch = e.touches[0];
        const pos = getMousePos(canvas, touch);
        ctx.beginPath();
        ctx.moveTo(pos.x, pos.y);
    });

    canvas.addEventListener('touchmove', (e) => {
        e.preventDefault();
        if (!isDrawing) return;
        
        const touch = e.touches[0];
        const pos = getMousePos(canvas, touch);
        ctx.strokeStyle = currentColor;
        ctx.lineWidth = currentSize;
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
    });

    canvas.addEventListener('touchend', () => {
        isDrawing = false;
    });

    clearBtn.addEventListener('click', () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        showNotification('Canvas limpiado');
    });

    saveBtn.addEventListener('click', () => {
        canvas.toBlob((blob) => {
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = 'mi-dibujo-' + Date.now() + '.png';
            link.click();
            URL.revokeObjectURL(link.href);
            showNotification('¡Imagen guardada exitosamente!');
        });
    });
}

// ===== ANIMACIONES AL SCROLL =====
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.animation = 'fadeIn 0.6s ease-out';
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

document.addEventListener('DOMContentLoaded', () => {
    const elements = document.querySelectorAll('.card, .gallery-item, .audio-item, .video-item, .embed-item, .social-item');
    elements.forEach(el => observer.observe(el));
});

document.querySelectorAll('audio, video').forEach(media => {
    media.addEventListener('play', () => {
        media.parentElement.style.boxShadow = '0 0 20px rgba(124, 58, 237, 0.3)';
    });
    
    media.addEventListener('pause', () => {
        media.parentElement.style.boxShadow = '';
    });
});

if (document.querySelector('.hero')) {
    window.addEventListener('scroll', () => {
        const hero = document.querySelector('.hero');
        const scrolled = window.pageYOffset;
        hero.style.transform = `translateY(${scrolled * 0.3}px)`;
        hero.style.opacity = 1 - (scrolled * 0.002);
    });
}

document.querySelectorAll('img').forEach(img => {
    img.addEventListener('dragstart', (e) => e.preventDefault());
});

console.log('🎨 Multimedia Pro - Scripts cargados correctamente con soporte CORS Proxy');