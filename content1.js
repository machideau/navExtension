// Changer le thème de la page
function toggleTheme() {
    const isDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const newTheme = isDark ? 'light' : 'dark';
  
    const style = document.createElement('style');
    if (newTheme === 'dark') {
      style.innerHTML = `
        body {
          background-color: black;
          color: white;
        }
      `;
    } else {
      style.innerHTML = `
        body {
          background-color: white;
          color: black;
        }
      `;
    }
    document.head.appendChild(style);
  }
  
  // Résumer une page web (utilise Hugging Face API)
  async function summarizePage() {
    const text = document.body.innerText;
  
    const response = await fetch('https://api-inference.huggingface.co/models/facebook/bart-large-cnn', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer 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'
      },
      body: JSON.stringify({ inputs: text })
    });
  
    const result = await response.json();
    alert("Résumé : " + result[0].summary_text);
  }
  
  // Extraire les informations de contact
  function extractContacts() {
    const emails = document.body.innerText.match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/g);
    const phones = document.body.innerText.match(/(\+?\d{1,4}?[-.\s]?\(?\d{1,3}?\)?[-.\s]?\d{1,4}[-.\s]?\d{1,4}[-.\s]?\d{1,9})/g);
  
    let contacts = '';
    if (emails) contacts += "Emails : " + emails.join(", ") + "\n";
    if (phones) contacts += "Téléphones : " + phones.join(", ") + "\n";
  
    alert("Informations de contact :\n" + contacts);
  }
  
  // Chat avec la page (utilise Qwen API)
  async function chatWithPage(question) {
    const text = document.body.innerText;
  
    const response = await fetch('https://api-inference.huggingface.co/models/deepset/roberta-base-squad', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ context: text, question: question })
    });
  
    const result = await response.json();
    alert("Réponse : " + result.answer);
  }
  
  // Écouter les messages depuis le popup
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === "toggleTheme") {
      toggleTheme();
    } else if (message.action === "summarize") {
      summarizePage();
    } else if (message.action === "extractContacts") {
      extractContacts();
    } else if (message.action === "chat") {
      chatWithPage(message.question);
    }
  });