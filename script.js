/**
 * Customer Segmentation Dashboard — Rendering Logic
 * Depends on: data.js (SEGMENTS global), Chart.js (CDN)
 */

(function () {
    'use strict';

    // ===== UTILITY: Synthetic scatter data based on cluster characteristics =====
    function generateScatterData(segment, count) {
        const points = [];
        const rng = (seed) => {
            let s = seed;
            return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
        };
        const r = rng(segment.avgRecency * 100 + count);
        for (let i = 0; i < count; i++) {
            const recency = Math.max(1, segment.avgRecency + (r() - 0.5) * segment.avgRecency * 1.2);
            const monetary = Math.max(50, segment.avgMonetary + (r() - 0.5) * segment.avgMonetary * 1.4);
            points.push({ x: Math.round(recency), y: Math.round(monetary) });
        }
        return points;
    }

    // ===== UTILITY: Normalise RFM values (0–1 range across all segments) =====
    function normaliseRFM() {
        const segs = Object.values(SEGMENTS);
        const allR = segs.map(s => s.avgRecency);
        const allF = segs.map(s => s.avgFrequency);
        const allM = segs.map(s => s.avgMonetary);

        const norm = (val, arr) => {
            const min = Math.min(...arr);
            const max = Math.max(...arr);
            if (max === min) return 0.50;
            return (val - min) / (max - min);
        };

        return segs.map(s => ({
            name: s.name,
            badgeClass: s.badgeClass,
            dotClass: s.dotClass,
            R: norm(s.avgRecency, allR),
            F: norm(s.avgFrequency, allF),
            M: norm(s.avgMonetary, allM)
        }));
    }

    // ===== UTILITY: Heat color based on normalised value =====
    function heatColor(val) {
        if (val <= 0.15) return 'heat-cool';
        if (val <= 0.35) return 'heat-cool-med';
        if (val <= 0.65) return 'heat-neutral';
        if (val <= 0.85) return 'heat-warm-med';
        return 'heat-warm';
    }

    // ===== RENDER DATE =====
    function renderDate() {
        const dateEl = document.getElementById('report-date');
        const now = new Date();
        dateEl.textContent = now.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    }

    // ===== RENDER BAR CHART =====
    function renderBarChart() {
        const barCtx = document.getElementById('barChart').getContext('2d');
        new Chart(barCtx, {
            type: 'bar',
            data: {
                labels: ['Champions', 'Loyal', 'Potential'],
                datasets: [{
                    label: 'Customer Count',
                    data: [SEGMENTS.champions.count, SEGMENTS.loyal.count, SEGMENTS.potential.count],
                    backgroundColor: [
                        SEGMENTS.champions.color,
                        SEGMENTS.loyal.color,
                        SEGMENTS.potential.color
                    ],
                    borderRadius: 6,
                    borderSkipped: false,
                    maxBarThickness: 80
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: '#0f172a',
                        titleFont: { family: 'Inter', size: 13, weight: '600' },
                        bodyFont: { family: 'Inter', size: 12 },
                        padding: 12,
                        cornerRadius: 8
                    }
                },
                scales: {
                    x: {
                        grid: { display: false },
                        ticks: { font: { family: 'Inter', size: 12, weight: '600' }, color: '#475569' },
                        border: { display: false }
                    },
                    y: {
                        beginAtZero: true,
                        grid: { color: '#f1f5f9' },
                        ticks: { font: { family: 'Inter', size: 11 }, color: '#94a3b8', stepSize: 10 },
                        border: { display: false },
                        title: {
                            display: true,
                            text: 'Customer Count',
                            font: { family: 'Inter', size: 11, weight: '500' },
                            color: '#94a3b8'
                        }
                    }
                },
                animation: {
                    onComplete: function () {
                        const ctx = this.ctx;
                        ctx.font = '700 14px Inter';
                        ctx.fillStyle = '#0f172a';
                        ctx.textAlign = 'center';
                        ctx.textBaseline = 'bottom';
                        this.data.datasets.forEach(function (dataset, i) {
                            const meta = this.getDatasetMeta(i);
                            meta.data.forEach(function (bar, index) {
                                const data = dataset.data[index];
                                ctx.fillText(data, bar.x, bar.y - 6);
                            });
                        }.bind(this));
                    }
                }
            }
        });
    }

    // ===== RENDER SCATTER CHART =====
    function renderScatterChart() {
        const scatterCtx = document.getElementById('scatterChart').getContext('2d');
        new Chart(scatterCtx, {
            type: 'scatter',
            data: {
                datasets: [
                    {
                        label: 'Champions',
                        data: generateScatterData(SEGMENTS.champions, SEGMENTS.champions.count),
                        backgroundColor: SEGMENTS.champions.color + 'CC',
                        borderColor: SEGMENTS.champions.color,
                        borderWidth: 1,
                        pointRadius: 6,
                        pointHoverRadius: 8
                    },
                    {
                        label: 'Loyal',
                        data: generateScatterData(SEGMENTS.loyal, SEGMENTS.loyal.count),
                        backgroundColor: SEGMENTS.loyal.color + 'CC',
                        borderColor: SEGMENTS.loyal.color,
                        borderWidth: 1,
                        pointRadius: 6,
                        pointHoverRadius: 8
                    },
                    {
                        label: 'Potential',
                        data: generateScatterData(SEGMENTS.potential, SEGMENTS.potential.count),
                        backgroundColor: SEGMENTS.potential.color + 'CC',
                        borderColor: SEGMENTS.potential.color,
                        borderWidth: 1,
                        pointRadius: 6,
                        pointHoverRadius: 8
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            font: { family: 'Inter', size: 12, weight: '500' },
                            color: '#475569',
                            usePointStyle: true,
                            pointStyle: 'circle',
                            padding: 16
                        }
                    },
                    tooltip: {
                        backgroundColor: '#0f172a',
                        titleFont: { family: 'Inter', size: 13, weight: '600' },
                        bodyFont: { family: 'Inter', size: 12 },
                        padding: 12,
                        cornerRadius: 8,
                        callbacks: {
                            label: function (context) {
                                return `${context.dataset.label}: Recency ${context.parsed.x}d, Spend $${context.parsed.y}`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        grid: { color: '#f1f5f9' },
                        ticks: { font: { family: 'Inter', size: 11 }, color: '#94a3b8' },
                        border: { display: false },
                        title: {
                            display: true,
                            text: 'Recency (days since last order)',
                            font: { family: 'Inter', size: 11, weight: '500' },
                            color: '#94a3b8'
                        }
                    },
                    y: {
                        grid: { color: '#f1f5f9' },
                        ticks: {
                            font: { family: 'Inter', size: 11 },
                            color: '#94a3b8',
                            callback: function (value) { return '$' + value.toLocaleString(); }
                        },
                        border: { display: false },
                        title: {
                            display: true,
                            text: 'Total Spend ($)',
                            font: { family: 'Inter', size: 11, weight: '500' },
                            color: '#94a3b8'
                        }
                    }
                }
            }
        });
    }

    // ===== RENDER HEATMAP =====
    function renderHeatmap() {
        const heatmapBody = document.getElementById('heatmap-body');
        const normData = normaliseRFM();
        normData.forEach(seg => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>
                    <span class="segment-badge ${seg.badgeClass}">
                        <span class="segment-dot ${seg.dotClass}"></span>
                        ${seg.name}
                    </span>
                </td>
                <td class="${heatColor(seg.R)}">${seg.R.toFixed(2)}</td>
                <td class="${heatColor(seg.F)}">${seg.F.toFixed(2)}</td>
                <td class="${heatColor(seg.M)}">${seg.M.toFixed(2)}</td>
            `;
            heatmapBody.appendChild(row);
        });
    }

    // ===== RENDER RECOMMENDATION CARDS =====
    function renderRecommendations() {
        const recContainer = document.getElementById('rec-cards');
        ['champions', 'loyal', 'potential'].forEach(key => {
            const seg = SEGMENTS[key];
            const card = document.createElement('div');
            card.className = `rec-card ${seg.cardClass}`;
            card.innerHTML = `
                <div class="rec-card__header">
                    <span class="segment-badge ${seg.badgeClass}">
                        <span class="segment-dot ${seg.dotClass}"></span>
                        ${seg.name}
                    </span>
                </div>
                <div class="rec-card__stats">
                    <div class="rec-stat">
                        <div class="rec-stat__label">Customers</div>
                        <div class="rec-stat__value">${seg.count}</div>
                    </div>
                    <div class="rec-stat">
                        <div class="rec-stat__label">Avg Recency</div>
                        <div class="rec-stat__value">${Math.round(seg.avgRecency)}d</div>
                    </div>
                    <div class="rec-stat">
                        <div class="rec-stat__label">Avg Spend</div>
                        <div class="rec-stat__value">$${Math.round(seg.avgMonetary).toLocaleString()}</div>
                    </div>
                </div>
                <ul class="rec-card__actions">
                    ${seg.actions.map(a => `<li>${a}</li>`).join('')}
                </ul>
            `;
            recContainer.appendChild(card);
        });
    }

    // ===== INIT: Render all dashboard components =====
    renderDate();
    renderBarChart();
    renderScatterChart();
    renderHeatmap();
    renderRecommendations();

})();
