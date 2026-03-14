// Setup App Root and Gamification
const appRoot = document.getElementById('app-root');
let userXP = localStorage.getItem('ne_xp') ? parseInt(localStorage.getItem('ne_xp')) : 0;

// Render the Destinations Grid
function renderDestinations() {
    let html = `<div class="mb-8 mt-4"><h1 class="text-4xl font-extrabold mb-4">Uncover the Northeast</h1>
    <p class="text-slate-600 dark:text-slate-400">Discover hidden gems, earn XP, and support local guides.</p>
    <div class="mt-4 inline-block bg-primary text-white px-5 py-2 rounded-full font-bold shadow-md">Your XP: <span id="xp-counter">${userXP}</span></div></div>
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">`;
    
    destinations.forEach(dest => {
        html += `
        <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm hover:shadow-xl transition-all overflow-hidden border border-slate-200 dark:border-slate-700 cursor-pointer" onclick="openDiscovery(${dest.id})">
            <img src="${dest.image}" class="w-full h-48 object-cover" alt="${dest.title}">
            <div class="p-5">
                <span class="text-xs font-bold text-primary bg-primary/10 px-2 py-1 rounded uppercase">${dest.state}</span>
                <h3 class="text-xl font-bold mt-2 mb-1">${dest.title}</h3>
                <p class="text-sm text-slate-500 dark:text-slate-400 line-clamp-2">${dest.description}</p>
            </div>
        </div>`;
    });
    html += `</div>`;
    appRoot.innerHTML = html;
}

// Open Discovery Modal & Gamification
function openDiscovery(id) {
    const dest = destinations.find(d => d.id === id);
    document.getElementById('disc-img').src = dest.image;
    document.getElementById('disc-loc').innerText = dest.state;
    document.getElementById('disc-title').innerText = dest.title;
    document.getElementById('disc-desc').innerText = dest.description;
    document.getElementById('disc-rating').innerText = dest.rating;
    document.getElementById('disc-author').innerText = "Local Explorer";
    document.getElementById('disc-avatar').innerText = "NE";
    
    const modal = document.getElementById('discovery-modal');
    modal.classList.remove('hidden'); modal.classList.add('flex');
    setTimeout(() => modal.classList.remove('opacity-0'), 10);
    
    // Gamification: Give XP for exploring
    userXP += 50;
    localStorage.setItem('ne_xp', userXP);
    document.getElementById('xp-counter').innerText = userXP;
    showToast("+50 XP for exploring!");
}

// UI Toggles & Close Buttons
document.getElementById('close-discovery').addEventListener('click', () => {
    document.getElementById('discovery-modal').classList.add('opacity-0');
    setTimeout(() => { document.getElementById('discovery-modal').classList.add('hidden'); document.getElementById('discovery-modal').classList.remove('flex'); }, 300);
});

document.getElementById('theme-toggle').addEventListener('click', () => document.documentElement.classList.toggle('dark'));

document.getElementById('login-btn').addEventListener('click', () => {
    document.getElementById('login-modal').classList.remove('hidden'); document.getElementById('login-modal').classList.add('flex');
    setTimeout(() => document.getElementById('login-modal').classList.remove('opacity-0'), 10);
});

document.getElementById('close-login').addEventListener('click', () => {
    document.getElementById('login-modal').classList.add('opacity-0');
    setTimeout(() => { document.getElementById('login-modal').classList.add('hidden'); document.getElementById('login-modal').classList.remove('flex'); }, 300);
});

function showToast(message) {
    const toast = document.getElementById('toast-container');
    document.getElementById('toast-message').innerText = message;
    toast.classList.remove('-translate-y-24', 'opacity-0');
    setTimeout(() => toast.classList.add('-translate-y-24', 'opacity-0'), 3000);
}

// --- AI CHATBOT LOGIC ---
const chatBtn = document.getElementById('ai-guide-btn');
const chatModal = document.getElementById('chat-modal');
const closeChat = document.getElementById('close-chat');
const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');
const chatHistory = document.getElementById('chat-history');

chatBtn.addEventListener('click', () => {
    chatModal.classList.remove('hidden'); chatModal.classList.add('flex');
    setTimeout(() => chatModal.classList.remove('opacity-0'), 10);
});

closeChat.addEventListener('click', () => {
    chatModal.classList.add('opacity-0');
    setTimeout(() => { chatModal.classList.add('hidden'); chatModal.classList.remove('flex'); }, 300);
});

chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const prompt = chatInput.value;
    if(!prompt.trim()) return;
    
    // Show User Message
    chatHistory.innerHTML += `<div class="flex items-start gap-2 justify-end"><div class="bg-primary p-3 rounded-2xl rounded-tr-none shadow-sm text-sm text-white">${prompt}</div></div>`;
    chatInput.value = '';
    chatHistory.scrollTop = chatHistory.scrollHeight;

    // Show Loading
    const typingId = 'typing-' + Date.now();
    chatHistory.innerHTML += `<div id="${typingId}" class="flex items-start gap-2"><div class="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center flex-shrink-0 mt-1"><span class="material-symbols-outlined text-sm">smart_toy</span></div><div class="bg-white dark:bg-slate-800 p-3 rounded-2xl rounded-tl-none shadow-sm border border-slate-100 dark:border-slate-700 text-sm text-slate-500 italic">Thinking...</div></div>`;
    chatHistory.scrollTop = chatHistory.scrollHeight;

    // Fetch Response
    const responseText = await getGeminiResponse(prompt);
    
    // Remove loading, show AI response
    document.getElementById(typingId).remove();
    chatHistory.innerHTML += `<div class="flex items-start gap-2"><div class="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center flex-shrink-0 mt-1"><span class="material-symbols-outlined text-sm">smart_toy</span></div><div class="bg-white dark:bg-slate-800 p-3 rounded-2xl rounded-tl-none shadow-sm border border-slate-100 dark:border-slate-700 text-sm text-slate-700 dark:text-slate-300">${responseText.replace(/\n/g, '<br>')}</div></div>`;
    chatHistory.scrollTop = chatHistory.scrollHeight;
});

async function getGeminiResponse(prompt) {
    // ⚠️ PASTE YOUR REAL API KEY HERE ⚠️
    const GEMINI_API_KEY = 'YOUR_API_KEY_HERE'; 
    
    if (GEMINI_API_KEY === 'YOUR_API_KEY_HERE' || GEMINI_API_KEY.trim() === '') return "Developer Error: Please paste your real Gemini API Key into the app.js file!";
    
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;
    const combinedPrompt = "You are NE Explorer AI, a travel guide for Northeast India. Keep answers brief and friendly.\n\nUser Question: " + prompt;

    try {
        const response = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents: [{ parts: [{ text: combinedPrompt }] }] }) });
        if (!response.ok) return "API Error: Invalid Key or Google rejected the request.";
        const data = await response.json();
        return data.candidates[0].content.parts[0].text;
    } catch (error) {
        return "Network Error. Please check your internet connection.";
    }
}

// Start the app!
renderDestinations();