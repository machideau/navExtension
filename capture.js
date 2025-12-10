// Fonction utilitaire pour obtenir le navigateur actuel
function getBrowser() {
    if (typeof browser !== 'undefined') {
        return browser;
    }
    return chrome;
}

const browserAPI = getBrowser();

// Fonction pour capturer l'écran
async function captureScreen() {
    try {
        if (browserAPI.tabs) {
            // Pour Firefox
            const tabs = await browserAPI.tabs.query({ active: true, currentWindow: true });
            const tab = tabs[0];
            
            if (browserAPI.tabs.captureVisibleTab) {
                const dataUrl = await browserAPI.tabs.captureVisibleTab();
                return dataUrl;
            }
        } else if (chrome.tabs) {
            // Pour Chrome
            return new Promise((resolve) => {
                chrome.tabs.captureVisibleTab(null, (dataUrl) => {
                    resolve(dataUrl);
                });
            });
        }
    } catch (error) {
        console.error('Erreur lors de la capture:', error);
    }
    return null;
}

// Fonction pour sauvegarder l'image
function saveImage() {
    const img = document.getElementById('screenshot');
    const link = document.createElement('a');
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    
    link.download = `screenshot-${timestamp}.png`;
    link.href = img.src;
    link.click();
}

// Initialisation
document.addEventListener('DOMContentLoaded', async () => {
    // Récupérer l'URL de l'image depuis l'URL de la page
    const urlParams = new URLSearchParams(window.location.search);
    const imageUrl = urlParams.get('image');
    
    if (imageUrl) {
        document.getElementById('screenshot').src = imageUrl;
    } else {
        // Si aucune image n'est fournie, tenter de capturer l'écran
        const screenshot = await captureScreen();
        if (screenshot) {
            document.getElementById('screenshot').src = screenshot;
        }
    }
    
    // Ajouter l'événement de clic sur le bouton de sauvegarde
    document.getElementById('saveButton').addEventListener('click', saveImage);
}); 