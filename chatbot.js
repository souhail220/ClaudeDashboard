/**
 * SegmentBot — AI-Powered Dashboard Chatbot
 * Uses OpenRouter API (gpt-oss-120b) with full dashboard context.
 * Falls back to local intelligence if the API is unavailable.
 */

(function () {
    'use strict';

    // ===== CONFIGURATION =====
    const API_KEY = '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';
    const API_URL = 'https://openrouter.ai/api/v1/chat/completions';
    const MODEL = 'openai/gpt-oss-120b';

    // ===== BUILD SYSTEM PROMPT WITH DASHBOARD DATA =====
    function buildSystemPrompt() {
        const segs = Object.values(SEGMENTS);
        const totalCustomers = segs.reduce((s, seg) => s + seg.count, 0);
        const avgMonetary = segs.reduce((s, seg) => s + seg.avgMonetary * seg.count, 0) / totalCustomers;

        return `You are SegmentBot, an intelligent assistant embedded in a Customer Segmentation Dashboard. You are friendly, concise, and data-driven.

## Dashboard Context
This dashboard analyzes **${totalCustomers} e-commerce customers** using **RFM (Recency, Frequency, Monetary) analysis** and **K-Means clustering** into **${segs.length} segments**.

### Data Retention
- Original dataset: 103 rows
- After cleaning: 87 rows (84% retention)
- Unique customers: ${totalCustomers}

### Segment Data
${segs.map(seg => `
**${seg.name} Segment:**
- Customer Count: ${seg.count} (${Math.round(seg.count / totalCustomers * 100)}% of total)
- Avg Recency: ${seg.avgRecency} days since last purchase
- Avg Frequency: ${seg.avgFrequency} orders
- Avg Monetary Value: $${seg.avgMonetary.toFixed(2)}
- Estimated Total Segment Value: $${(seg.avgMonetary * seg.count).toFixed(2)}
- Strategic Actions: ${seg.actions.join(' | ')}
`).join('\n')}

### Overall KPIs
- Total Customers: ${totalCustomers}
- Total Segments: ${segs.length}
- Overall Avg Monetary: $${avgMonetary.toFixed(2)}
- Data Retention Rate: 84%

## Guidelines
- Answer questions specifically about this dashboard and its data.
- Use **bold** for key numbers and segment names.
- Keep responses concise (2-4 short paragraphs max).
- Use bullet points for comparisons.
- If asked about something unrelated to the dashboard, politely redirect to dashboard topics.
- When recommending strategies, reference the specific segment data to support your advice.
- You can explain RFM methodology and K-Means clustering if asked.`;
    }

    // ===== DOM REFERENCES =====
    const fab = document.getElementById('chatbot-fab');
    const win = document.getElementById('chatbot-window');
    const body = document.getElementById('chatbot-body');
    const form = document.getElementById('chatbot-form');
    const input = document.getElementById('chatbot-input');
    const closeBtn = document.getElementById('chatbot-close');
    const suggestionsContainer = document.getElementById('chatbot-suggestions');

    let isOpen = false;
    let hasGreeted = false;

    // Conversation history for multi-turn context
    const conversationHistory = [];

    // ===== TOGGLE CHAT WINDOW =====
    function toggleChat() {
        isOpen = !isOpen;
        win.classList.toggle('chatbot-window--open', isOpen);
        fab.classList.toggle('chatbot-fab--active', isOpen);

        if (isOpen) {
            input.focus();
            if (!hasGreeted) {
                hasGreeted = true;
                addBotMessage('👋 Hi! I\'m **SegmentBot**, powered by AI. I have full knowledge of your customer segmentation data. Ask me anything about your **84 customers**, **3 segments**, spending patterns, or marketing strategies!');
            }
        }
    }

    fab.addEventListener('click', toggleChat);
    closeBtn.addEventListener('click', toggleChat);

    // ===== SUGGESTION CHIPS =====
    suggestionsContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('.chatbot-suggestion');
        if (!btn) return;
        handleUserMessage(btn.dataset.q);
    });

    // ===== FORM SUBMIT =====
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = input.value.trim();
        if (!text) return;
        handleUserMessage(text);
    });

    // ===== MESSAGE RENDERING =====
    function addMessage(html, sender) {
        const wrapper = document.createElement('div');
        wrapper.className = `chatbot-msg chatbot-msg--${sender}`;

        const bubble = document.createElement('div');
        bubble.className = `chatbot-bubble chatbot-bubble--${sender}`;
        bubble.innerHTML = html;

        wrapper.appendChild(bubble);
        body.appendChild(wrapper);
        requestAnimationFrame(() => wrapper.classList.add('chatbot-msg--visible'));
        body.scrollTop = body.scrollHeight;
    }

    function addUserMessage(text) {
        addMessage(escapeHtml(text), 'user');
    }

    function addBotMessage(markdown) {
        let html = escapeHtml(markdown);
        html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
        html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');
        html = html.replace(/\n/g, '<br>');
        // Convert bullet points
        html = html.replace(/^- /gm, '• ');
        addMessage(html, 'bot');
    }

    function addBotTyping() {
        const wrapper = document.createElement('div');
        wrapper.className = 'chatbot-msg chatbot-msg--bot chatbot-msg--typing';
        wrapper.id = 'chatbot-typing';
        wrapper.innerHTML = `
            <div class="chatbot-bubble chatbot-bubble--bot">
                <div class="chatbot-typing-dots">
                    <span></span><span></span><span></span>
                </div>
            </div>
        `;
        body.appendChild(wrapper);
        requestAnimationFrame(() => wrapper.classList.add('chatbot-msg--visible'));
        body.scrollTop = body.scrollHeight;
    }

    function removeBotTyping() {
        const el = document.getElementById('chatbot-typing');
        if (el) el.remove();
    }

    function escapeHtml(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    // ===== HANDLE USER MESSAGE =====
    async function handleUserMessage(text) {
        addUserMessage(text);
        input.value = '';
        suggestionsContainer.style.display = 'none';

        // Add to conversation history
        conversationHistory.push({ role: 'user', content: text });

        addBotTyping();

        try {
            const response = await callAI(text);
            removeBotTyping();
            addBotMessage(response);
            conversationHistory.push({ role: 'assistant', content: response });
        } catch (err) {
            console.warn('AI API error, falling back to local:', err);
            removeBotTyping();
            const fallbackResponse = generateLocalResponse(text);
            addBotMessage(fallbackResponse);
            conversationHistory.push({ role: 'assistant', content: fallbackResponse });
        }

        // Keep conversation history manageable (last 20 messages)
        if (conversationHistory.length > 20) {
            conversationHistory.splice(0, conversationHistory.length - 20);
        }
    }

    // ===== AI API CALL =====
    async function callAI(userMessage) {
        const messages = [
            { role: 'system', content: buildSystemPrompt() },
            ...conversationHistory
        ];

        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${API_KEY}`,
                'HTTP-Referer': window.location.href,
                'X-Title': 'Customer Segmentation Dashboard'
            },
            body: JSON.stringify({
                model: MODEL,
                messages: messages,
                max_tokens: 500,
                temperature: 0.7
            })
        });

        if (!response.ok) {
            const errBody = await response.text();
            throw new Error(`API ${response.status}: ${errBody}`);
        }

        const data = await response.json();
        return data.choices[0].message.content;
    }

    // ===== LOCAL FALLBACK INTELLIGENCE =====
    function generateLocalResponse(input) {
        const q = input.toLowerCase().trim();
        const segList = Object.values(SEGMENTS);
        const totalCustomers = segList.reduce((s, seg) => s + seg.count, 0);
        const avgMonetaryAll = segList.reduce((s, seg) => s + seg.avgMonetary * seg.count, 0) / totalCustomers;
        const segByCount = [...segList].sort((a, b) => b.count - a.count);
        const segBySpend = [...segList].sort((a, b) => b.avgMonetary - a.avgMonetary);
        const segByRecency = [...segList].sort((a, b) => a.avgRecency - b.avgRecency);

        const matchAny = (text, keywords) => keywords.some(kw => text.includes(kw));

        // Segment-specific
        for (const [key, seg] of Object.entries(SEGMENTS)) {
            if (q.includes(key) || q.includes(seg.name.toLowerCase())) {
                if (matchAny(q, ['action', 'strateg', 'recommend', 'do for', 'do with', 'advice', 'suggest'])) {
                    return `**${seg.name} Strategy:**\n\n• ${seg.actions.join('\n• ')}\n\nThis segment has **${seg.count} customers** with an avg spend of **$${Math.round(seg.avgMonetary).toLocaleString()}**.`;
                }
                if (matchAny(q, ['spend', 'money', 'monetary', 'revenue', 'value'])) {
                    return `The **${seg.name}** segment has an average monetary value of **$${Math.round(seg.avgMonetary).toLocaleString()}** per customer.\n\nWith **${seg.count} customers**, that represents ~**$${Math.round(seg.avgMonetary * seg.count).toLocaleString()}** in total segment value.`;
                }
                return `**${seg.name} Segment Overview:**\n\n• **Customers:** ${seg.count} (${Math.round(seg.count / totalCustomers * 100)}%)\n• **Avg Recency:** ${Math.round(seg.avgRecency)} days\n• **Avg Spend:** $${Math.round(seg.avgMonetary).toLocaleString()}\n• **Avg Frequency:** ${seg.avgFrequency.toFixed(1)} orders`;
            }
        }

        if (matchAny(q, ['compare', 'comparison', 'vs', 'differ'])) {
            return `**Spending Comparison:**\n\n${segBySpend.map((s, i) => `${i + 1}. **${s.name}**: $${Math.round(s.avgMonetary).toLocaleString()} avg`).join('\n')}\n\nThe **${segBySpend[0].name}** segment leads in spending.`;
        }

        if (matchAny(q, ['largest', 'biggest', 'most customers'])) {
            const top = segByCount[0];
            return `The **${top.name}** segment is the largest with **${top.count} customers** (${Math.round(top.count / totalCustomers * 100)}% of total).`;
        }

        if (matchAny(q, ['total', 'overview', 'summary', 'kpi'])) {
            return `**Dashboard Overview:**\n\n• **Total Customers:** ${totalCustomers}\n• **Segments:** ${segList.length}\n• **Overall Avg Spend:** $${Math.round(avgMonetaryAll).toLocaleString()}\n• **Data Retention:** 84%`;
        }

        if (matchAny(q, ['hello', 'hi', 'hey'])) {
            return `Hey! 😊 Ask me anything about your **${totalCustomers} customers** across **${segList.length} segments**!`;
        }

        return `⚠️ *AI is temporarily unavailable. Here's what I can still help with locally:*\n\n• A specific segment (**Champions**, **Loyal**, **Potential**)\n• **Spending**, **recency**, or **comparisons**\n• **Strategies** or **dashboard overview**`;
    }

})();
