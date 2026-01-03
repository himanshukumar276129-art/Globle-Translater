/**
 * LingoGlide - Premium Language Translator
 * Logic for UI interactions and API integration
 */

// Configuration - Replace with your API key if not using .env
const CONFIG = {
    BASE_URL: window.location.origin // Use relative path on Vercel
};

// UI Elements
const sourceText = document.getElementById('source-text');
const translatedText = document.getElementById('translated-text');
const fromLang = document.getElementById('from-lang');
const toLang = document.getElementById('to-lang');
const translateBtn = document.getElementById('translate-btn');
const swapBtn = document.getElementById('swap-languages');
const clearBtn = document.getElementById('clear-text');
const copyBtn = document.getElementById('copy-text');
const speakBtn = document.getElementById('speak-text');
const charCount = document.getElementById('char-count');
const loader = document.getElementById('loader');
const themeToggle = document.getElementById('theme-toggle');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // Attempt to load API key from a safe place or prompt user
    console.log('Glolbe Translater Initialized');

    // Check for saved theme
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.body.className = savedTheme + '-theme';
    updateThemeIcon(savedTheme);
});

// Event Listeners
sourceText.addEventListener('input', () => {
    const count = sourceText.value.length;
    charCount.textContent = `${count} / 5000`;

    // Auto-translate if text is short (optional debounced behavior)
    // For now, only manual translate to save API tokens
});

translateBtn.addEventListener('click', () => {
    handleTranslation();
});

swapBtn.addEventListener('click', () => {
    const tempVal = fromLang.value;
    const fromText = sourceText.value;
    const toText = translatedText.textContent;

    // Swap select values
    if (tempVal !== 'auto') {
        fromLang.value = toLang.value;
        toLang.value = tempVal;
    }

    // Swap text content
    sourceText.value = toText;
    translatedText.textContent = fromText;

    updateCharCount();
});

clearBtn.addEventListener('click', () => {
    sourceText.value = '';
    translatedText.textContent = '';
    updateCharCount();
});

copyBtn.addEventListener('click', () => {
    if (!translatedText.textContent) return;
    navigator.clipboard.writeText(translatedText.textContent);

    // Visual feedback
    const originalIcon = copyBtn.innerHTML;
    copyBtn.innerHTML = '<i class="fas fa-check"></i>';
    setTimeout(() => copyBtn.innerHTML = originalIcon, 2000);
});

speakBtn.addEventListener('click', () => {
    if (!translatedText.textContent) return;
    const utterance = new SpeechSynthesisUtterance(translatedText.textContent);
    utterance.lang = toLang.value;
    window.speechSynthesis.speak(utterance);
});

themeToggle.addEventListener('click', () => {
    const currentTheme = document.body.classList.contains('dark-theme') ? 'dark' : 'light';
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.body.className = newTheme + '-theme';
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
});

// Helper Functions
function updateCharCount() {
    charCount.textContent = `${sourceText.value.length} / 5000`;
}

function updateThemeIcon(theme) {
    const icon = themeToggle.querySelector('i');
    if (theme === 'dark') {
        icon.className = 'fas fa-sun';
    } else {
        icon.className = 'fas fa-moon';
    }
}

/**
 * Handle Translation Logic
 */
async function handleTranslation() {
    const text = sourceText.value.trim();
    if (!text) {
        translatedText.textContent = 'Please enter some text to translate.';
        return;
    }

    const sourceL = fromLang.value;
    const targetL = toLang.value;

    // Show loading state
    loader.style.display = 'block';
    translatedText.textContent = '';
    translateBtn.disabled = true;

    try {
        // In a real app, you would fetch from .env or a secure backend
        // For this demo, we check if API key is set
        const apiKey = await getApiKey();

        if (!apiKey) {
            throw new Error('API Key missing. Please set your OpenRouter API key in the .env file or script.js');
        }

        const response = await fetch(`${CONFIG.BASE_URL}/translate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                text: text,
                from: sourceL,
                to: targetL
            })
        });

        const data = await response.json();

        if (data.error) {
            throw new Error(data.details?.error?.message || data.error || 'Translation failed');
        }

        translatedText.textContent = data.translation;

    } catch (error) {
        console.error('Translation Error:', error);
        translatedText.innerHTML = `<span style="color: #ef4444;">Error: ${error.message}</span>`;
    } finally {
        loader.style.display = 'none';
        translateBtn.disabled = false;
    }
}

/**
 * Mock .env handler for browser
 * Since we don't have a backend to serve process.env, 
 * we'll provide a clear way for the user to input it once or use a fixed placeholder.
 */
async function getApiKey() {
    // 1. Check local storage
    let key = localStorage.getItem('TRANSLATOR_API_KEY');

    // 2. Check CONFIG object
    if (!key && CONFIG.API_KEY) key = CONFIG.API_KEY;

    // 3. If still no key, prompt user
    if (!key) {
        key = prompt('Please enter your OpenRouter API Key to enable translation (It will be saved locally):');
        if (key) localStorage.setItem('TRANSLATOR_API_KEY', key);
    }

    return key;
}
