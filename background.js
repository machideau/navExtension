// Fonction utilitaire pour obtenir le navigateur actuel
function getBrowser() {
    if (typeof browser !== 'undefined') {
        return browser;
    }
    return chrome;
}

const browserAPI = getBrowser();

// Fonction pour capturer l'écran
function captureScreen(windowId) {
    try {
        browserAPI.tabs.captureVisibleTab(
            windowId,
            { format: 'png' },
            (screenshot) => {
                if (browserAPI.runtime.lastError) {
                    throw new Error(browserAPI.runtime.lastError.message);
                }
                if (screenshot) {
                    // Créer l'URL de la page de capture avec l'image en paramètre
                    const captureUrl = browserAPI.runtime.getURL('capture.html') + 
                        '?image=' + encodeURIComponent(screenshot);
                    
                    browserAPI.windows.create({
                        url: captureUrl,
                        type: 'popup',
                        width: 800,
                        height: 600
                    });
                } else {
                    throw new Error("La capture d'écran a échoué");
                }
            }
        );
    } catch (error) {
        console.error("Erreur lors de la capture :", error);
        alert("Erreur lors de la capture : " + error.message);
    }
}

// Écouter les messages depuis le popup
browserAPI.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === "capture" && message.windowId) {
        captureScreen(message.windowId);
    }
});