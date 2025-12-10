// Fonction utilitaire pour obtenir le navigateur actuel
function getBrowser() {
    if (typeof browser !== 'undefined') {
        return browser;
    }
    return chrome;
}

const browserAPI = getBrowser();

// Fonction pour mettre a jour le texte du bouton de theme
function updateThemeButtonText(mode) {
    const button = document.getElementById('toggleTheme');
    if (button) {
        button.textContent = mode === 'dark' ? 'Mode Clair' : 'Mode Sombre';
    }
}

// Fonction pour verifier si le content script peut etre injecte
function canInjectContentScript(tab) {
    // Verifier si l'URL est accessible
    return tab.url.startsWith('http://') || 
           tab.url.startsWith('https://') || 
           tab.url.startsWith('file://');
}

// Fonction pour injecter le content script
async function injectContentScript(tabId) {
    if (browserAPI.scripting) {
        // Firefox
        return browserAPI.scripting.executeScript({
            target: { tabId: tabId },
            files: ['content.js']
        });
    } else {
        // Chrome
        return new Promise((resolve, reject) => {
            browserAPI.tabs.executeScript(tabId, { file: 'content.js' }, () => {
                if (browserAPI.runtime.lastError) {
                    reject(browserAPI.runtime.lastError);
                } else {
                    resolve();
                }
            });
        });
    }
}

document.getElementById('capture').addEventListener('click', () => {
    browserAPI.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        browserAPI.runtime.sendMessage({ 
          action: "capture",
          tabId: tabs[0].id,
          windowId: tabs[0].windowId
        });
      }
    });
});

document.getElementById('toggleTheme').addEventListener('click', () => {
    console.log('Bouton de theme clique');
    browserAPI.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
      if (tabs[0]) {
        if (!canInjectContentScript(tabs[0])) {
          alert("Le changement de theme n'est pas disponible sur cette page.");
          return;
        }

        console.log('Envoi du message a l\'onglet:', tabs[0].id);
        browserAPI.tabs.sendMessage(tabs[0].id, { action: "toggleTheme" }, async (response) => {
          if (browserAPI.runtime.lastError) {
            console.error('Erreur de communication:', browserAPI.runtime.lastError);
            // Essayer d'injecter le content script
            try {
                await injectContentScript(tabs[0].id);
                // Reessayer apres l'injection
                browserAPI.tabs.sendMessage(tabs[0].id, { action: "toggleTheme" }, (response) => {
                    console.log('Reponse recue apres injection:', response);
                    if (response && response.success) {
                        updateThemeButtonText(response.mode);
                    } else {
                        console.error('Erreur lors du changement de theme:', response);
                    }
                });
            } catch (error) {
                console.error('Erreur d\'injection:', error);
                alert("Impossible d'appliquer le theme sur cette page.");
            }
          } else {
            console.log('Reponse recue:', response);
            if (response && response.success) {
                updateThemeButtonText(response.mode);
            } else {
                console.error('Erreur lors du changement de theme:', response);
            }
          }
        });
      } else {
        console.error('Aucun onglet actif trouve');
      }
    });
});

document.getElementById('summarize').addEventListener('click', () => {
    console.log('Bouton summarize clique');
    browserAPI.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
        try {
            console.log('Onglet actif trouve:', tabs[0]);
            
            if (!tabs[0]) {
                console.error('Aucun onglet actif trouve');
                alert("Impossible de trouver l'onglet actif");
                return;
            }

            if (!canInjectContentScript(tabs[0])) {
                console.error('Impossible d\'injecter le content script dans cet onglet');
                alert("Le resume n'est pas disponible sur cette page");
                return;
            }

            // Injecter le content script d'abord
            await injectContentScript(tabs[0].id);

            // Attendre un court instant pour s'assurer que le script est chargé
            await new Promise(resolve => setTimeout(resolve, 100));

            console.log('Envoi du message summarize au content script');
            const response = await new Promise((resolve, reject) => {
                browserAPI.tabs.sendMessage(tabs[0].id, { action: "summarize" }, (response) => {
                    if (browserAPI.runtime.lastError) {
                        reject(browserAPI.runtime.lastError);
                    } else {
                        resolve(response);
                    }
                });
            });
            
            console.log('Reponse recue du content script:', response);
            
            if (!response || !response.success) {
                console.error('Erreur lors du resume:', response?.error || 'Erreur inconnue');
                alert("Erreur lors de la generation du resume");
            }
        } catch (error) {
            console.error('Erreur lors du resume:', error);
            alert("Erreur lors de la generation du resume : " + error.message);
        }
    });
});

document.getElementById('extractContacts').addEventListener('click', () => {
    console.log('Bouton extractContacts clique');
    browserAPI.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
        try {
            console.log('Onglet actif trouve:', tabs[0]);
            
            if (!tabs[0]) {
                console.error('Aucun onglet actif trouve');
                alert("Impossible de trouver l'onglet actif");
                return;
            }

            if (!canInjectContentScript(tabs[0])) {
                console.error('Impossible d\'injecter le content script dans cet onglet');
                alert("L'extraction des contacts n'est pas disponible sur cette page");
                return;
            }

            // Injecter le content script d'abord
            await injectContentScript(tabs[0].id);

            // Attendre un court instant pour s'assurer que le script est chargé
            await new Promise(resolve => setTimeout(resolve, 100));

            console.log('Envoi du message extractContacts au content script');
            const response = await new Promise((resolve, reject) => {
                browserAPI.tabs.sendMessage(tabs[0].id, { action: "extractContacts" }, (response) => {
                    if (browserAPI.runtime.lastError) {
                        reject(browserAPI.runtime.lastError);
                    } else {
                        resolve(response);
                    }
                });
            });
            
            console.log('Reponse recue du content script:', response);
            
            if (!response || !response.success) {
                console.error('Erreur lors de l\'extraction:', response?.error || 'Erreur inconnue');
                alert("Erreur lors de l'extraction des contacts");
            }
        } catch (error) {
            console.error('Erreur lors de l\'extraction:', error);
            alert("Erreur lors de l'extraction des contacts : " + error.message);
        }
    });
});

// Gestionnaire pour le bouton de chat
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM chargé, initialisation des gestionnaires d\'événements');
    
    const chatButton = document.getElementById('chatWithPage');
    console.log('Bouton de chat trouvé:', chatButton);

    if (chatButton) {
        chatButton.addEventListener('click', async () => {
            console.log('Bouton de chat clique');
            try {
                const [tab] = await browserAPI.tabs.query({ active: true, currentWindow: true });
                console.log('Onglet actif trouve:', tab);

                if (!tab) {
                    console.error('Aucun onglet actif trouve');
                    alert('Impossible de trouver l\'onglet actif');
                    return;
                }

                // Verifier si on peut injecter le content script
                if (!canInjectContentScript(tab)) {
                    console.error('Impossible d\'injecter le content script sur cette page');
                    alert('Le chat n\'est pas disponible sur cette page');
                    return;
                }

                // Injecter le content script
                try {
                    console.log('Tentative d\'injection du content script...');
                    await browserAPI.scripting.executeScript({
                        target: { tabId: tab.id },
                        files: ['content.js']
                    });
                    console.log('Content script injecte avec succes');

                    // Attendre un court instant pour s'assurer que le script est chargé
                    await new Promise(resolve => setTimeout(resolve, 100));

                    // Envoyer le message pour demarrer le chat
                    console.log('Envoi du message chat...');
                    const response = await browserAPI.tabs.sendMessage(tab.id, { action: "chat" });
                    console.log('Reponse du content script:', response);
                } catch (error) {
                    console.error('Erreur lors de l\'injection ou de la communication:', error);
                    alert('Erreur lors de l\'initialisation du chat: ' + error.message);
                }
            } catch (error) {
                console.error('Erreur generale:', error);
                alert('Une erreur est survenue: ' + error.message);
            }
        });
        console.log('Gestionnaire d\'événements ajouté au bouton de chat');
    } else {
        console.error('Bouton de chat non trouvé dans le DOM');
    }
});