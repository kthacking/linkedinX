document.addEventListener('DOMContentLoaded', () => {
    const editor = document.getElementById('post-editor');
    const wordCountUrl = document.getElementById('word-count');
    const readTimeUrl = document.getElementById('read-time');
    const scoreVal = document.getElementById('score-val');

    // --- 1. Live Stats ---
    editor.addEventListener('input', () => {
        const text = editor.value;
        const words = text.trim().split(/\s+/).filter(w => w.length > 0).length;
        wordCountUrl.textContent = `${words} words`;
        readTimeUrl.textContent = `${Math.ceil(words / 200)} min read`;
        updatePredictor(text);

        // Mock Company Tag Suggestion
        if (text.endsWith('@')) {
            showToast("🏢 Hint: Type company name like @Google");
        }

        saveDraft(); // Auto-save
    });

    // --- 2. Formatting (Unicode) ---
    // LinkedIn doesn't support HTML, so we use Unicode characters for Bold/Italic
    const unicodeMap = {
        bold: {
            a: '𝐚', b: '𝐛', c: '𝐜', d: '𝐝', e: '𝐞', f: '𝐟', g: '𝐠', h: '𝐡', i: '𝐢', j: '𝐣', k: '𝐤', l: '𝐥', m: '𝐦',
            n: '𝐧', o: '𝐨', p: '𝐩', q: '𝐪', r: '𝐫', s: '𝐬', t: '𝐭', u: '𝐮', v: '𝐯', w: '𝐰', x: '𝐱', y: '𝐲', z: '𝐳',
            A: '𝐀', B: '𝐁', C: '𝐂', D: '𝐃', E: '𝐄', F: '𝐅', G: '𝐆', H: '𝐇', I: '𝐈', J: '𝐉', K: '𝐊', L: '𝐋', M: '𝐌',
            N: '𝐍', O: '𝐎', P: '𝐏', Q: '𝐐', R: '𝐑', S: '𝐒', T: '𝐓', U: '𝐔', V: '𝐕', W: '𝐖', X: '𝐗', Y: '𝐘', Z: '𝐙'
        },
        italic: {
            a: '𝑎', b: '𝑏', c: '𝑐', d: '𝑑', e: '𝑒', f: '𝑓', g: '𝑔', h: 'ℎ', i: '𝑖', j: '𝑗', k: '𝑘', l: '𝑙', m: '𝑚',
            n: '𝑛', o: '𝑜', p: '𝑝', q: '𝑞', r: '𝑟', s: '𝑠', t: '𝑡', u: '𝑢', v: '𝑣', w: '𝑤', x: '𝑥', y: '𝑦', z: '𝑧',
            A: '𝐴', B: '𝐵', C: '𝐶', D: '𝐷', E: '𝐸', F: '𝐹', G: '𝐺', H: '𝐻', I: '𝐼', J: '𝐽', K: '𝐾', L: '𝐿', M: '𝑀',
            N: '𝑁', O: '𝑂', P: '𝑃', Q: '𝑄', R: '𝑅', S: '𝑆', T: '𝑇', U: '𝑈', V: '𝑉', W: '𝑊', X: '𝑋', Y: '𝑌', Z: '𝑍'
        }
    };

    function formatSelection(type) {
        const start = editor.selectionStart;
        const end = editor.selectionEnd;
        const selectedText = editor.value.substring(start, end);

        let newText = '';
        if (type === 'list') {
            newText = '• ' + selectedText.split('\n').join('\n• ');
        } else {
            newText = selectedText.split('').map(char => unicodeMap[type][char] || char).join('');
        }

        editor.setRangeText(newText, start, end, 'select');
        saveDraft();
    }

    document.querySelectorAll('[data-format]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            formatSelection(e.currentTarget.dataset.format);
        });
    });

    // --- 3. Magic Beautifier ---
    document.getElementById('magic-format-btn').addEventListener('click', () => {
        let text = editor.value;
        // Ensure proper spacing between paragraphs (double newline)
        text = text.replace(/([^\n])\n([^\n])/g, '$1\n\n$2');
        // Remove excessive newlines
        text = text.replace(/\n{3,}/g, '\n\n');
        editor.value = text;
        showToast("✨ Magic Format Applied!");
        saveDraft();
    });

    // --- 4. Suggestions & Generators ---
    const hooks = [
        "Here’s something I learned today that changed my perspective...",
        "I used to struggle with [Topic], until I realized this...",
        "Unpopular opinion: [Concept] is overrated. Here's why...",
        "5 things I wish I knew before starting my career in [Field]...",
        "Stop making this common mistake in [Industry] 🛑"
    ];

    const ctas = [
        "What’s your take on this? Let me know in the comments! 👇",
        "Found this helpful? Repost to help others! ♻️",
        "Drop a '🚀' if you agree!",
        "Follow for more tips on [Topic]! ➕"
    ];

    document.getElementById('generate-hook-btn').addEventListener('click', () => {
        const randomHook = hooks[Math.floor(Math.random() * hooks.length)];
        editor.value = randomHook + "\n\n" + editor.value;
        showToast("🧲 Hook Added!");
    });

    document.getElementById('generate-cta-btn').addEventListener('click', () => {
        const randomCta = ctas[Math.floor(Math.random() * ctas.length)];
        editor.value = editor.value + "\n\n" + randomCta;
        showToast("📣 CTA Added!");
    });

    // --- 5. AI Hashtags ---
    const tagMap = {
        "python": "#Python #Coding #DataScience",
        "javascript": "#JavaScript #WebDev #Frontend",
        "react": "#ReactJS #WebDevelopment #Tech",
        "job": "#JobSearch #Hiring #Career",
        "design": "#UIUX #Design #Creativity",
        "ai": "#ArtificialIntelligence #MachineLearning #Future"
    };

    document.getElementById('suggest-hashtags-btn').addEventListener('click', () => {
        const text = editor.value.toLowerCase();
        let tags = new Set();
        Object.keys(tagMap).forEach(key => {
            if (text.includes(key)) {
                tagMap[key].split(' ').forEach(t => tags.add(t));
            }
        });

        if (tags.size === 0) tags.add("#Tech #Innovation #Growth");

        const tagString = Array.from(tags).join(' ');
        editor.value += "\n\n" + tagString;
        renderChips(Array.from(tags), 'hashtag-results');
    });

    // --- 6. Analytics & Predictor ---
    function updatePredictor(text) {
        let score = 50;
        if (text.length > 200) score += 10;
        if (text.includes("?")) score += 5; // Question included
        if (text.includes("\n\n")) score += 10; // Good spacing
        if (/[A-Z]/.test(text[0])) score += 5; // Starts with Capital

        score = Math.min(100, score);
        scoreVal.textContent = score + "/100";

        if (score > 80) scoreVal.style.color = "#10b981";
        else if (score > 60) scoreVal.style.color = "#f59e0b";
        else scoreVal.style.color = "#ef4444";
    }

    // --- 7. Emoji Styler & Grammar ---
    const emojiMap = {
        "rocket": "🚀", "fire": "🔥", "check": "✅", "star": "⭐",
        "growth": "📈", "money": "💰", "tech": "💻", "love": "❤️"
    };

    // Templates Logic
    const templates = {
        "Announcement": "📣 BIG ANNOUNCEMENT! 📣\n\nI’m thrilled to share that...\n\n#NewBeginnings #Announcement",
        "Project": "🚀 PROJECT LAUNCH 🚀\n\nJust built [Project Name] using [Tech Stack].\n\nCheck it out here: [Link]\n\n#Coding #Project",
        "Internship": "🎓 INTERNSHIP UPDATE 🎓\n\nI’m excited to join [Company] as a [Role] Intern!\n\n#Internship #Career",
        "Achievement": "🏆 ACHIEVEMENT UNLOCKED 🏆\n\nHonored to receive...\n\n#Grateful #HardWork",
        "Tech Tip": "💡 TECH TIP 💡\n\nDid you know that...?\n\n#TechTips #Learning"
    };

    document.getElementById('templates-btn').addEventListener('click', () => {
        const trendContainer = document.getElementById('trend-results');
        trendContainer.innerHTML = '';
        trendContainer.classList.remove('hidden');

        Object.keys(templates).forEach(key => {
            const chip = document.createElement('span');
            chip.className = 'chip';
            chip.textContent = key;
            chip.style.backgroundColor = 'var(--accent-color)';
            chip.style.color = 'black';
            chip.onclick = () => {
                editor.value = templates[key];
                updatePredictor(editor.value);
                saveDraft();
                showToast("📄 Template Applied!");
                trendContainer.classList.add('hidden');
            };
            trendContainer.appendChild(chip);
        });
        showToast("👇 Select a Template below");
    });

    document.getElementById('emoji-style-btn').addEventListener('click', () => {
        let text = editor.value;
        Object.keys(emojiMap).forEach(key => {
            const regex = new RegExp(`\\b${key}\\b`, 'gi');
            text = text.replace(regex, `${key} ${emojiMap[key]}`);
        });
        editor.value = text;
        showToast("🎨 Emojis stylized!");
    });

    document.getElementById('fix-grammar-btn').addEventListener('click', () => {
        let text = editor.value;
        // Simple mock grammar fixes
        const replacements = {
            "wanna": "want to",
            "gonna": "going to",
            "cant": "cannot",
            "dont": "do not",
            "im": "I'm",
            "i ": "I "
        };
        Object.keys(replacements).forEach(key => {
            const regex = new RegExp(`\\b${key}\\b`, 'gi');
            text = text.replace(regex, replacements[key]);
        });
        editor.value = text;
        showToast("✨ Grammar Polished!");
    });

    // --- 8. Premium Trends & Scheduler ---
    document.getElementById('analyze-trends-btn').addEventListener('click', () => {
        const trends = ["#RemoteWork", "#AI", "#Web3", "#Layoffs", "#Hiring"];
        renderChips(trends, 'trend-results');
        document.getElementById('trend-results').classList.remove('hidden');
        showToast("🔥 Trends Loaded!");
    });

    document.getElementById('schedule-btn').addEventListener('click', () => {
        // Create an alarm for 1 minute later (Demo)
        chrome.alarms.create("post-reminder-" + Date.now(), { delayInMinutes: 1 });
        showToast("⏰ Reminder set for 1 min!");
    });

    // --- 9. System Tools ---
    document.getElementById('copy-btn').addEventListener('click', () => {
        navigator.clipboard.writeText(editor.value).then(() => {
            showToast("📋 Copied to Clipboard!");
        });
    });

    document.getElementById('focus-mode-btn').addEventListener('click', () => {
        document.body.classList.toggle('focus-mode');
        document.getElementById('tools-panel').classList.toggle('hidden');
    });

    // Drafts
    function saveDraft() {
        localStorage.setItem('linkedin_draft', editor.value);
    }

    // Load Draft
    const saved = localStorage.getItem('linkedin_draft');
    if (saved) editor.value = saved;

    function renderChips(items, containerId) {
        const container = document.getElementById(containerId);
        container.innerHTML = '';
        items.forEach(item => {
            const chip = document.createElement('span');
            chip.className = 'chip';
            chip.textContent = item;
            chip.onclick = () => {
                editor.value += ' ' + item;
            };
            container.appendChild(chip);
        });
    }

    function showToast(msg) {
        const toast = document.createElement('div');
        toast.textContent = msg;
        toast.style.position = 'fixed';
        toast.style.bottom = '20px';
        toast.style.left = '50%';
        toast.style.transform = 'translateX(-50%)';
        toast.style.background = 'var(--primary-color)';
        toast.style.color = 'white';
        toast.style.padding = '8px 16px';
        toast.style.borderRadius = '20px';
        toast.style.zIndex = '1000';
        toast.className = 'fade-in';
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 2000);
    }
});
