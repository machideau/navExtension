// Fonction utilitaire pour obtenir le navigateur actuel
function getBrowser() {
    if (typeof browser !== 'undefined') {
        return browser;
    }
    return chrome;
}

const browserAPI = getBrowser();

console.log('Content script charge');

// Fonction pour changer le theme de la page
function toggleTheme() {
    console.log('Fonction toggleTheme appelee');
    const existingStyle = document.getElementById('themeStyle');
    if (existingStyle) {
        console.log('Suppression du theme sombre');
        existingStyle.remove();
        return { success: true, mode: 'light' };
    }

    console.log('Application du theme sombre');
    const style = document.createElement('style');
    style.id = 'themeStyle';
    style.innerHTML = `
        :root {
            --dark-bg: #1a1a1a;
            --dark-text: #e0e0e0;
            --dark-accent: #4CAF50;
            --dark-accent-hover: #45a049;
            --dark-border: #333333;
            --dark-input-bg: #2d2d2d;
            --dark-card-bg: #242424;
            --dark-hover: #2a2a2a;
        }

        body {
            background-color: var(--dark-bg) !important;
            color: var(--dark-text) !important;
            transition: all 0.3s ease;
        }

        /* Texte et liens */
        p, span, div, h1, h2, h3, h4, h5, h6 {
            color: var(--dark-text) !important;
        }

        a {
            color: var(--dark-accent) !important;
            transition: color 0.2s ease;
        }

        a:hover {
            color: var(--dark-accent-hover) !important;
        }

        /* Images et medias */
        img, video, canvas {
            filter: brightness(0.85) contrast(1.1) !important;
            transition: filter 0.3s ease;
        }

        /* Formulaires */
        input, textarea, select {
            background-color: var(--dark-input-bg) !important;
            color: var(--dark-text) !important;
            border: 1px solid var(--dark-border) !important;
            transition: all 0.2s ease;
        }

        input:focus, textarea:focus, select:focus {
            border-color: var(--dark-accent) !important;
            outline: none !important;
            box-shadow: 0 0 0 2px rgba(76, 175, 80, 0.2) !important;
        }

        /* Boutons */
        button {
            background-color: var(--dark-accent) !important;
            color: white !important;
            border: none !important;
            transition: all 0.2s ease;
        }

        button:hover {
            background-color: var(--dark-accent-hover) !important;
            transform: translateY(-1px);
        }

        /* Cartes et conteneurs */
        .card, .container, .box, [class*="card"], [class*="container"], [class*="box"] {
            background-color: var(--dark-card-bg) !important;
            border-color: var(--dark-border) !important;
        }

        /* Tableaux */
        table {
            border-color: var(--dark-border) !important;
        }

        th, td {
            border-color: var(--dark-border) !important;
            color: var(--dark-text) !important;
        }

        tr:nth-child(even) {
            background-color: var(--dark-hover) !important;
        }

        /* Scrollbar */
        ::-webkit-scrollbar {
            width: 12px;
            height: 12px;
        }

        ::-webkit-scrollbar-track {
            background: var(--dark-bg);
        }

        ::-webkit-scrollbar-thumb {
            background: var(--dark-border);
            border-radius: 6px;
        }

        ::-webkit-scrollbar-thumb:hover {
            background: var(--dark-accent);
        }

        /* Selection de texte */
        ::selection {
            background-color: var(--dark-accent) !important;
            color: white !important;
        }

        /* Code et pre */
        pre, code {
            background-color: var(--dark-card-bg) !important;
            color: var(--dark-text) !important;
            border-color: var(--dark-border) !important;
        }

        /* Menus et navigation */
        nav, menu, [role="navigation"] {
            background-color: var(--dark-card-bg) !important;
            border-color: var(--dark-border) !important;
        }

        /* Tooltips et popups */
        [class*="tooltip"], [class*="popup"], [class*="modal"] {
            background-color: var(--dark-card-bg) !important;
            border-color: var(--dark-border) !important;
            color: var(--dark-text) !important;
        }
    `;
    document.head.appendChild(style);
    return { success: true, mode: 'dark' };
}

// Fonction pour nettoyer le texte
function cleanText(text) {
    return text
        .replace(/\s+/g, ' ')           // Remplacer les espaces multiples par un seul espace
        .replace(/\n+/g, ' ')           // Remplacer les retours à la ligne par un espace
        .replace(/[^\w\s.,!?-]/g, '')   // Garder uniquement les caractères alphanumériques et la ponctuation basique
        .trim();                        // Supprimer les espaces au début et à la fin
}

// Fonction pour extraire le texte principal de la page
function extractMainContent() {
    // Supprimer les éléments non pertinents
    const elementsToRemove = document.querySelectorAll('script, style, nav, footer, header, aside, .ad, .advertisement, .banner, .menu, .sidebar, .comment, .comments, .social-share, .related-posts');
    elementsToRemove.forEach(el => el.remove());

    // Obtenir le texte du body
    let text = document.body.innerText;
    
    // Nettoyer le texte
    text = cleanText(text);
    
    // Limiter à 5000 caractères pour l'API
    return text.substring(0, 5000);
}

// Fonction pour resumer une page web
async function summarizePage() {
    console.log('Fonction summarizePage appelee');
    try {
        const text = extractMainContent();
        console.log('Contenu extrait:', text ? text.substring(0, 100) + '...' : 'vide');
        
        if (!text || text.length < 50) {
            console.log('Contenu insuffisant pour generer un resume');
            alert("Pas assez de contenu pour generer un resume.");
            return;
        }

        // Afficher un message de chargement
        const loadingDiv = document.createElement('div');
        loadingDiv.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 20px;
            border-radius: 10px;
            z-index: 10000;
        `;
        loadingDiv.textContent = "Generation du resume en cours...";
        document.body.appendChild(loadingDiv);
        console.log('Message de chargement affiche');

        try {
            console.log('Envoi de la requete a OpenRouter...');
            const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer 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',
                    'HTTP-Referer': window.location.origin,
                    'X-Title': 'Web Assistant Extension'
                },
                body: JSON.stringify({
                    model: 'deepseek/deepseek-chat-v3-0324',
                    messages: [
                        {
                            role: 'system',
                            content: 'Tu es un assistant qui resume des pages web de maniere concise et informative. Resume le texte suivant en 3-4 phrases maximum.'
                        },
                        {
                            role: 'user',
                            content: text
                        }
                    ],
                    temperature: 0.7,
                    max_tokens: 200
                })
            });

            console.log('Reponse recue:', response.status);
            if (!response.ok) {
                const errorData = await response.json().catch(() => null);
                console.error('Donnees d\'erreur:', errorData);
                let errorMessage = `Erreur API (${response.status}): `;
                
                if (errorData && errorData.error) {
                    errorMessage += errorData.error.message || errorData.error;
                } else {
                    switch (response.status) {
                        case 401:
                            errorMessage += "Cle API invalide ou expiree";
                            break;
                        case 403:
                            errorMessage += "Acces refuse au modele";
                            break;
                        case 429:
                            errorMessage += "Limite de requetes depassee";
                            break;
                        case 500:
                            errorMessage += "Erreur serveur OpenRouter";
                            break;
                        default:
                            errorMessage += "Erreur inconnue";
                    }
                }
                throw new Error(errorMessage);
            }

            const result = await response.json();
            console.log('Resultat recu:', result);
            
            if (!result.choices || !result.choices[0] || !result.choices[0].message) {
                console.error('Format de reponse invalide:', result);
                throw new Error("Format de reponse invalide de l'API");
            }

            // Supprimer le message de chargement
            loadingDiv.remove();

            // Creer une fenetre modale pour afficher le resume
            const modal = document.createElement('div');
            modal.style.cssText = `
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: white;
                padding: 20px;
                border-radius: 10px;
                box-shadow: 0 0 20px rgba(0, 0, 0, 0.3);
                z-index: 10000;
                max-width: 80%;
                max-height: 80vh;
                overflow-y: auto;
            `;

            const title = document.createElement('h2');
            title.textContent = "Resume de la page";
            title.style.cssText = `
                margin-top: 0;
                color: #333;
                border-bottom: 2px solid #4CAF50;
                padding-bottom: 10px;
            `;

            const content = document.createElement('p');
            content.textContent = result.choices[0].message.content.replace(/\*\*/g, '');
            content.style.cssText = `
                line-height: 1.6;
                color: #444;
                margin: 15px 0;
            `;

            const closeButton = document.createElement('button');
            closeButton.textContent = "Fermer";
            closeButton.style.cssText = `
                background: #4CAF50;
                color: white;
                border: none;
                padding: 10px 20px;
                border-radius: 5px;
                cursor: pointer;
                float: right;
                margin-left: 10px;
            `;
            closeButton.onclick = () => {
                modal.remove();
                overlay.remove();
            };

            const copyButton = document.createElement('button');
            copyButton.textContent = "Copier";
            copyButton.style.cssText = `
                background: #2196F3;
                color: white;
                border: none;
                padding: 10px 20px;
                border-radius: 5px;
                cursor: pointer;
                float: right;
            `;
            copyButton.onclick = async () => {
                try {
                    await navigator.clipboard.writeText(result.choices[0].message.content);
                    const originalText = copyButton.textContent;
                    copyButton.textContent = "Copié !";
                    copyButton.style.background = "#4CAF50";
                    setTimeout(() => {
                        copyButton.textContent = originalText;
                        copyButton.style.background = "#2196F3";
                    }, 2000);
                } catch (err) {
                    console.error('Erreur lors de la copie:', err);
                    alert("Erreur lors de la copie du texte");
                }
            };

            const buttonContainer = document.createElement('div');
            buttonContainer.style.cssText = `
                display: flex;
                justify-content: flex-end;
                gap: 10px;
                margin-top: 20px;
                clear: both;
            `;
            buttonContainer.appendChild(copyButton);
            buttonContainer.appendChild(closeButton);

            const overlay = document.createElement('div');
            overlay.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0, 0, 0, 0.5);
                z-index: 9999;
            `;
            overlay.onclick = () => {
                modal.remove();
                overlay.remove();
            };

            modal.appendChild(title);
            modal.appendChild(content);
            modal.appendChild(buttonContainer);
            document.body.appendChild(overlay);
            document.body.appendChild(modal);

        } catch (apiError) {
            loadingDiv.remove();
            console.error('Erreur API:', apiError);
            alert(`Erreur lors de la generation du resume : ${apiError.message}`);
        }

    } catch (error) {
        console.error('Erreur generale:', error);
        alert(`Erreur : ${error.message}`);
    }
}

// Fonction pour analyser le contexte autour d'un contact
function analyzeContext(text, index, windowSize = 50) {
    const start = Math.max(0, index - windowSize);
    const end = Math.min(text.length, index + windowSize);
    return text.substring(start, end).trim();
}

// Fonction pour nettoyer et formater un numéro de téléphone
function formatPhoneNumber(phone) {
    // Supprimer tous les caractères non numériques sauf +
    phone = phone.replace(/[^\d+]/g, '');
    
    // Si le numéro commence par 33, le convertir en format français
    if (phone.startsWith('33')) {
        phone = '0' + phone.substring(2);
    }
    
    // Formater le numéro français
    if (phone.startsWith('0')) {
        return phone.replace(/(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/, '$1 $2 $3 $4 $5');
    }
    
    return phone;
}

// Fonction pour extraire les informations de contact
function extractContacts() {
    console.log('Debut de l\'extraction des contacts');
    
    // Patterns de detection plus robustes
    const patterns = {
        email: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
        phone: /(?:(?:\+|00)33|0)\s*[1-9](?:[\s.-]*\d{2}){4}/g,
        linkedin: /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/(?:in|company|profile)\/[a-zA-Z0-9-]+/g,
        twitter: /(?:https?:\/\/)?(?:www\.)?twitter\.com\/[a-zA-Z0-9_]+/g,
        facebook: /(?:https?:\/\/)?(?:www\.)?facebook\.com\/[a-zA-Z0-9.]+/g,
        instagram: /(?:https?:\/\/)?(?:www\.)?instagram\.com\/[a-zA-Z0-9._]+/g,
        youtube: /(?:https?:\/\/)?(?:www\.)?youtube\.com\/(?:channel|user|c)\/[a-zA-Z0-9_-]+/g,
        website: /(?:https?:\/\/)?(?:www\.)?[a-zA-Z0-9][a-zA-Z0-9-]{1,61}[a-zA-Z0-9]\.[a-zA-Z]{2,}(?:\.[a-zA-Z]{2,})?/g
    };

    // Obtenir le texte de la page
    const pageText = document.body.innerText;
    console.log('Texte de la page extrait, longueur:', pageText.length);

    // Extraire les contacts avec plus de details
    const contacts = {};
    for (const [type, pattern] of Object.entries(patterns)) {
        const matches = pageText.match(pattern) || [];
        contacts[type] = [...new Set(matches)].map(match => ({
            value: match,
            context: analyzeContext(pageText, pageText.indexOf(match))
        }));
        console.log(`${type} trouves:`, contacts[type].length);
    }

    // Vérifier aussi les attributs href des liens
    const links = document.getElementsByTagName('a');
    console.log('Nombre de liens trouves:', links.length);

    // Analyser les liens avec plus de contexte
    for (const link of links) {
        const href = link.href;
        if (!href) continue;

        // Obtenir le contexte du lien
        const linkContext = {
            text: link.textContent.trim(),
            title: link.title,
            parentText: link.parentElement?.textContent.trim(),
            ariaLabel: link.getAttribute('aria-label')
        };

        // Vérifier les emails dans les liens mailto:
        if (href.startsWith('mailto:')) {
            const email = href.replace('mailto:', '').split('?')[0];
            if (email && !contacts.email.some(e => e.value === email)) {
                contacts.email.push({
                    value: email,
                    context: `Email trouvé dans un lien: ${linkContext.text || 'Sans texte'}`
                });
            }
        }

        // Vérifier les numéros de téléphone dans les liens tel:
        if (href.startsWith('tel:')) {
            const phone = formatPhoneNumber(href.replace('tel:', ''));
            if (phone && !contacts.phone.some(p => p.value === phone)) {
                contacts.phone.push({
                    value: phone,
                    context: `Téléphone trouvé dans un lien: ${linkContext.text || 'Sans texte'}`
                });
            }
        }

        // Vérifier les liens sociaux avec contexte
        const socialPatterns = {
            linkedin: 'linkedin.com',
            twitter: 'twitter.com',
            facebook: 'facebook.com',
            instagram: 'instagram.com',
            youtube: 'youtube.com'
        };

        for (const [type, pattern] of Object.entries(socialPatterns)) {
            if (href.includes(pattern) && !contacts[type].some(c => c.value === href)) {
                contacts[type].push({
                    value: href,
                    context: `Profil ${type} trouvé: ${linkContext.text || 'Sans texte'}`
                });
            }
        }
    }

    // Analyser les éléments avec des classes ou IDs suggérant des contacts
    const contactElements = document.querySelectorAll('[class*="contact"], [id*="contact"], [class*="email"], [id*="email"], [class*="phone"], [id*="phone"]');
    for (const element of contactElements) {
        const text = element.textContent;
        
        // Chercher des emails
        const emails = text.match(patterns.email) || [];
        for (const email of emails) {
            if (!contacts.email.some(e => e.value === email)) {
                contacts.email.push({
                    value: email,
                    context: `Email trouvé dans un élément de contact: ${element.className || element.id}`
                });
            }
        }

        // Chercher des numéros de téléphone
        const phones = text.match(patterns.phone) || [];
        for (const phone of phones) {
            const formattedPhone = formatPhoneNumber(phone);
            if (!contacts.phone.some(p => p.value === formattedPhone)) {
                contacts.phone.push({
                    value: formattedPhone,
                    context: `Téléphone trouvé dans un élément de contact: ${element.className || element.id}`
                });
            }
        }
    }

    // Nettoyer et formater les contacts
    for (const [type, items] of Object.entries(contacts)) {
        contacts[type] = items
            .filter(item => item.value && item.value.length > 0)
            .filter((item, index, self) => 
                self.findIndex(t => t.value === item.value) === index
            )
            .sort((a, b) => a.value.localeCompare(b.value));
    }

    console.log('Contacts extraits avec contexte:', contacts);

    // Creer la fenetre modale
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: white;
        padding: 20px;
        border-radius: 10px;
        box-shadow: 0 0 20px rgba(0, 0, 0, 0.3);
        z-index: 10000;
        max-width: 80%;
        max-height: 80vh;
        overflow-y: auto;
    `;

    const title = document.createElement('h2');
    title.textContent = "Contacts trouves";
    title.style.cssText = `
        margin-top: 0;
        color: #333;
        border-bottom: 2px solid #4CAF50;
        padding-bottom: 10px;
    `;

    const content = document.createElement('div');
    content.style.cssText = `
        margin: 15px 0;
    `;

    // Fonction pour creer une section de contacts
    const createContactSection = (title, items, icon) => {
        if (items.length === 0) return null;

        const section = document.createElement('div');
        section.style.cssText = `
            margin-bottom: 15px;
            padding: 10px;
            background: #f5f5f5;
            border-radius: 5px;
        `;

        const sectionTitle = document.createElement('h3');
        sectionTitle.textContent = `${icon} ${title} (${items.length})`;
        sectionTitle.style.cssText = `
            margin: 0 0 10px 0;
            color: #333;
            font-size: 1.1em;
        `;

        const list = document.createElement('div');
        items.forEach(item => {
            const itemDiv = document.createElement('div');
            itemDiv.style.cssText = `
                display: flex;
                flex-direction: column;
                padding: 10px;
                margin-bottom: 10px;
                background: white;
                border-radius: 5px;
                box-shadow: 0 1px 3px rgba(0,0,0,0.1);
            `;

            const valueDiv = document.createElement('div');
            valueDiv.style.cssText = `
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 5px;
            `;

            const link = document.createElement('a');
            link.href = item.value.startsWith('http') ? item.value : `https://${item.value}`;
            link.textContent = item.value;
            link.target = '_blank';
            link.style.cssText = `
                color: #2196F3;
                text-decoration: none;
                flex-grow: 1;
                margin-right: 10px;
                word-break: break-all;
            `;

            const copyButton = document.createElement('button');
            copyButton.textContent = "Copier";
            copyButton.style.cssText = `
                background: #2196F3;
                color: white;
                border: none;
                padding: 5px 10px;
                border-radius: 3px;
                cursor: pointer;
                font-size: 0.9em;
                white-space: nowrap;
            `;
            copyButton.onclick = async () => {
                try {
                    await navigator.clipboard.writeText(item.value);
                    const originalText = copyButton.textContent;
                    copyButton.textContent = "Copié !";
                    copyButton.style.background = "#4CAF50";
                    setTimeout(() => {
                        copyButton.textContent = originalText;
                        copyButton.style.background = "#2196F3";
                    }, 2000);
                } catch (err) {
                    console.error('Erreur lors de la copie:', err);
                    alert("Erreur lors de la copie du texte");
                }
            };

            const contextDiv = document.createElement('div');
            contextDiv.textContent = item.context;
            contextDiv.style.cssText = `
                font-size: 0.9em;
                color: #666;
                margin-top: 5px;
                font-style: italic;
            `;

            valueDiv.appendChild(link);
            valueDiv.appendChild(copyButton);
            itemDiv.appendChild(valueDiv);
            itemDiv.appendChild(contextDiv);
            list.appendChild(itemDiv);
        });

        section.appendChild(sectionTitle);
        section.appendChild(list);
        return section;
    };

    // Ajouter les sections de contacts
    const sections = [
        { title: 'Emails', items: contacts.email, icon: '📧' },
        { title: 'Téléphones', items: contacts.phone, icon: '📞' },
        { title: 'LinkedIn', items: contacts.linkedin, icon: '💼' },
        { title: 'Twitter', items: contacts.twitter, icon: '🐦' },
        { title: 'Facebook', items: contacts.facebook, icon: '👥' },
        { title: 'Instagram', items: contacts.instagram, icon: '📸' },
        { title: 'YouTube', items: contacts.youtube, icon: '🎥' },
        { title: 'Sites Web', items: contacts.website, icon: '🌐' }
    ];

    sections.forEach(section => {
        const sectionElement = createContactSection(section.title, section.items, section.icon);
        if (sectionElement) {
            content.appendChild(sectionElement);
        }
    });

    // Si aucun contact n'est trouvé
    if (Object.values(contacts).every(arr => arr.length === 0)) {
        const noContacts = document.createElement('p');
        noContacts.textContent = "Aucun contact trouvé sur cette page.";
        noContacts.style.cssText = `
            color: #666;
            text-align: center;
            padding: 20px;
        `;
        content.appendChild(noContacts);
    }

    const closeButton = document.createElement('button');
    closeButton.textContent = "Fermer";
    closeButton.style.cssText = `
        background: #4CAF50;
        color: white;
        border: none;
        padding: 10px 20px;
        border-radius: 5px;
        cursor: pointer;
        float: right;
        margin-top: 20px;
    `;
    closeButton.onclick = () => {
        modal.remove();
        overlay.remove();
    };

    const refreshButton = document.createElement('button');
    refreshButton.textContent = "Rafraîchir";
    refreshButton.style.cssText = `
        background: #FF9800;
        color: white;
        border: none;
        padding: 10px 20px;
        border-radius: 5px;
        cursor: pointer;
        float: right;
        margin-right: 10px;
        margin-top: 20px;
    `;
    refreshButton.onclick = () => {
        modal.remove();
        overlay.remove();
        extractContacts();
    };

    const overlay = document.createElement('div');
    overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.5);
        z-index: 9999;
    `;
    overlay.onclick = () => {
        modal.remove();
        overlay.remove();
    };

    modal.appendChild(title);
    modal.appendChild(content);
    modal.appendChild(refreshButton);
    modal.appendChild(closeButton);
    document.body.appendChild(overlay);
    document.body.appendChild(modal);

    return { success: true, contacts };
}

// Fonction pour extraire le contenu pertinent de la page
function extractRelevantContent() {
    // Supprimer les éléments non pertinents
    const elementsToRemove = document.querySelectorAll('script, style, nav, footer, header, aside, .ad, .advertisement, .banner, .menu, .sidebar, .comment, .comments, .social-share, .related-posts');
    elementsToRemove.forEach(el => el.remove());

    // Obtenir le texte du body
    let text = document.body.innerText;
    
    // Nettoyer le texte
    text = cleanText(text);
    
    // Limiter à 4000 caractères pour l'API
    return text.substring(0, 4000);
}

// Fonction pour poser des questions sur la page
async function chatWithPage(question) {
    console.log('Fonction chatWithPage appelee');
    
    // Si aucune question n'est fournie, afficher l'interface de chat
    if (!question) {
        console.log('Creation de l\'interface de chat');
        createChatInterface();
        return;
    }

    try {
        const context = extractRelevantContent();
        console.log('Contexte extrait, longueur:', context.length);
        
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer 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',
                'HTTP-Referer': window.location.origin,
                'X-Title': 'Web Assistant Extension'
            },
            body: JSON.stringify({
                model: 'deepseek/deepseek-chat-v3-0324',
                messages: [
                    {
                        role: 'system',
                        content: 'Tu es un assistant qui aide à comprendre le contenu d\'une page web. Réponds de manière concise et informative en te basant sur le contexte fourni.'
                    },
                    {
                        role: 'user',
                        content: `Contexte de la page : ${context}\n\nQuestion : ${question}`
                    }
                ],
                temperature: 0.7,
                max_tokens: 300
            })
        });

        if (!response.ok) {
            throw new Error(`Erreur API : ${response.status}`);
        }

        const result = await response.json();
        return result.choices[0].message.content;

    } catch (error) {
        console.error('Erreur lors du chat :', error);
        throw error;
    }
}

// Fonction pour créer l'interface de chat
function createChatInterface() {
    console.log('Creation de l\'interface de chat');
    
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: white;
        padding: 20px;
        border-radius: 10px;
        box-shadow: 0 0 20px rgba(0, 0, 0, 0.3);
        z-index: 10000;
        width: 80%;
        max-width: 600px;
        max-height: 80vh;
        display: flex;
        flex-direction: column;
    `;

    const title = document.createElement('h2');
    title.textContent = "Chat avec la page";
    title.style.cssText = `
        margin-top: 0;
        color: #333;
        border-bottom: 2px solid #4CAF50;
        padding-bottom: 10px;
    `;

    const chatContainer = document.createElement('div');
    chatContainer.style.cssText = `
        flex-grow: 1;
        overflow-y: auto;
        margin: 15px 0;
        padding: 10px;
        background: #f5f5f5;
        border-radius: 5px;
        max-height: 400px;
    `;

    const inputContainer = document.createElement('div');
    inputContainer.style.cssText = `
        display: flex;
        gap: 10px;
        margin-top: 10px;
    `;

    const input = document.createElement('input');
    input.type = 'text';
    input.placeholder = 'Posez votre question sur le contenu de la page...';
    input.style.cssText = `
        flex-grow: 1;
        padding: 10px;
        border: 1px solid #ddd;
        border-radius: 5px;
        font-size: 14px;
    `;

    const sendButton = document.createElement('button');
    sendButton.textContent = 'Envoyer';
    sendButton.style.cssText = `
        background: #4CAF50;
        color: white;
        border: none;
        padding: 10px 20px;
        border-radius: 5px;
        cursor: pointer;
    `;

    const closeButton = document.createElement('button');
    closeButton.textContent = 'Fermer';
    closeButton.style.cssText = `
        background: #f44336;
        color: white;
        border: none;
        padding: 10px 20px;
        border-radius: 5px;
        cursor: pointer;
        margin-top: 10px;
    `;

    const overlay = document.createElement('div');
    overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.5);
        z-index: 9999;
    `;

    // Fonction pour ajouter un message au chat
    function addMessage(text, isUser = false) {
        const messageDiv = document.createElement('div');
        messageDiv.style.cssText = `
            margin: 10px 0;
            padding: 10px;
            border-radius: 5px;
            max-width: 80%;
            ${isUser ? 'margin-left: auto; background: #4CAF50; color: white;' : 'background: white; color: #333;'}
        `;
        messageDiv.textContent = text;
        chatContainer.appendChild(messageDiv);
        chatContainer.scrollTop = chatContainer.scrollHeight;
    }

    // Fonction pour gérer l'envoi de la question
    async function handleQuestion() {
        const question = input.value.trim();
        if (!question) return;

        // Afficher la question de l'utilisateur
        addMessage(question, true);
        input.value = '';

        // Afficher un indicateur de chargement
        const loadingDiv = document.createElement('div');
        loadingDiv.textContent = 'Réflexion en cours...';
        loadingDiv.style.cssText = `
            margin: 10px 0;
            padding: 10px;
            border-radius: 5px;
            background: #f0f0f0;
            color: #666;
            font-style: italic;
        `;
        chatContainer.appendChild(loadingDiv);

        try {
            const response = await chatWithPage(question);
            loadingDiv.remove();
            addMessage(response);
        } catch (error) {
            loadingDiv.remove();
            addMessage(`Désolé, une erreur s'est produite : ${error.message}`);
        }
    }

    // Gestionnaires d'événements
    sendButton.onclick = handleQuestion;
    input.onkeypress = (e) => {
        if (e.key === 'Enter') {
            handleQuestion();
        }
    };
    closeButton.onclick = () => {
        modal.remove();
        overlay.remove();
    };
    overlay.onclick = () => {
        modal.remove();
        overlay.remove();
    };

    // Assemblage de l'interface
    inputContainer.appendChild(input);
    inputContainer.appendChild(sendButton);
    modal.appendChild(title);
    modal.appendChild(chatContainer);
    modal.appendChild(inputContainer);
    modal.appendChild(closeButton);
    document.body.appendChild(overlay);
    document.body.appendChild(modal);

    // Focus sur l'input
    input.focus();
}

// Écouter les messages depuis le popup
browserAPI.runtime.onMessage.addListener((message, sender, sendResponse) => {
    console.log('Message recu dans le content script:', message);
    try {
        switch (message.action) {
            case "toggleTheme":
                console.log('Action toggleTheme detectee');
                const result = toggleTheme();
                console.log('Resultat du toggleTheme:', result);
                sendResponse(result);
                break;
            case "summarize":
                console.log('Action summarize detectee');
                summarizePage().then(() => {
                    console.log('Resume termine avec succes');
                    sendResponse({ success: true });
                }).catch(error => {
                    console.error('Erreur lors du resume:', error);
                    sendResponse({ success: false, error: error.message });
                });
                break;
            case "extractContacts":
                console.log('Action extractContacts detectee');
                extractContacts();
                sendResponse({ success: true });
                break;
            case "chat":
                console.log('Action chat detectee');
                try {
                    chatWithPage();
                    sendResponse({ success: true });
                } catch (error) {
                    console.error('Erreur lors du chat:', error);
                    sendResponse({ success: false, error: error.message });
                }
                break;
            default:
                console.log('Action non reconnue:', message.action);
                sendResponse({ success: false, error: 'Action non reconnue' });
        }
    } catch (error) {
        console.error('Erreur dans le content script:', error);
        sendResponse({ success: false, error: error.message });
    }
    return true; // Indique que la reponse sera envoyee de maniere asynchrone
});

// Vérifier si le listener est bien en place
console.log('Listener de messages configuré');