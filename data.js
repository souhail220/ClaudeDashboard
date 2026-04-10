/**
 * Customer Segmentation Dashboard — Data Layer
 * RFM & K-Means Clustering Analysis
 *
 * This file contains all dashboard data extracted from the
 * RFM segmentation notebook analysis of 84 e-commerce customers.
 */

const SEGMENTS = {
    champions: {
        name: 'Champions',
        count: 14,
        color: '#059669',
        colorLight: '#d1fae5',
        colorDark: '#065f46',
        avgRecency: 25.57,
        avgFrequency: 1.0,
        avgMonetary: 1668.48,
        badgeClass: 'segment-badge--champions',
        dotClass: 'segment-dot--champions',
        cardClass: 'rec-card--champions',
        actions: [
            'Offer VIP perks, early access to new products, and exclusive loyalty points to maximize retention.',
            'Implement personalized cross-sell and upsell campaigns based on recent purchase behavior.'
        ]
    },
    loyal: {
        name: 'Loyal',
        count: 18,
        color: '#2563eb',
        colorLight: '#dbeafe',
        colorDark: '#1e40af',
        avgRecency: 210.67,
        avgFrequency: 1.0,
        avgMonetary: 343.91,
        badgeClass: 'segment-badge--loyal',
        dotClass: 'segment-dot--loyal',
        cardClass: 'rec-card--loyal',
        actions: [
            'Launch targeted re-engagement email sequences with personalized product recommendations.',
            'Offer time-limited discount codes to encourage repeat purchases and increase order frequency.'
        ]
    },
    potential: {
        name: 'Potential',
        count: 52,
        color: '#d97706',
        colorLight: '#fef3c7',
        colorDark: '#92400e',
        avgRecency: 260.54,
        avgFrequency: 1.0,
        avgMonetary: 2060.26,
        badgeClass: 'segment-badge--potential',
        dotClass: 'segment-dot--potential',
        cardClass: 'rec-card--potential',
        actions: [
            'Design win-back campaigns with high-value incentives — this is the largest segment with strong monetary potential.',
            'Investigate churn drivers through surveys and A/B test different reactivation strategies.'
        ]
    }
};
