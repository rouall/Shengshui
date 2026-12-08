/* ============================================
 * 既有文章元数据（手写页面）
 * 目前提供中文 / English；西、法、德、日版本按批次回填。
 * 这里只存文章中心与相关推荐需要的字段。
 * ============================================ */

module.exports = [
    {
        slug: 'mineral-natural-purified',
        date: '2026-01-14',
        hero: '/resource/images/water/photo-1497436072909-60f360e1d4b1.avif',
        available: ['zh', 'en'],
        category: {
            zh: '国家标准',
            en: 'Standards'
        },
        reading: {
            zh: '10 分钟',
            en: '10 min'
        },
        title: {
            zh: '矿泉水、天然水、纯净水有什么区别？看国家标准就够了',
            en: 'Mineral Water, Natural Water, Purified Water: What the Standards Actually Say'
        },
        description: {
            zh: '同样是一瓶水，价格可以差十倍。差别不在广告词，而在水源、执行标准与允许的处理方式。',
            en: 'Two bottles can look identical and differ tenfold in price. The difference is the water source, the standard and the treatments allowed.'
        }
    },
    {
        slug: 'water-label-guide',
        date: '2026-02-25',
        hero: '/resource/images/dew/photo-1591095595140-5d351fde3f1a.avif',
        available: ['zh', 'en'],
        category: {
            zh: '标签解读',
            en: 'Label guide'
        },
        reading: {
            zh: '9 分钟',
            en: '9 min'
        },
        title: {
            zh: '读懂一瓶水的水质标签：TDS、总硬度、pH 与矿物组成',
            en: 'TDS, Total Hardness, pH and Mineral Composition: How to Read a Water Label'
        },
        description: {
            zh: '标签上的数字不是装饰，它们决定了水的口感、烧水壶里的水垢，以及你用它泡茶、冲咖啡时的表现。',
            en: 'The numbers on the back are not decoration; they shape taste, scale and brewing performance.'
        }
    },
    {
        slug: 'sparkling-water',
        date: '2026-04-16',
        hero: '/resource/images/ice/photo-1494564605686-2e931f77a8e2.avif',
        available: ['zh', 'en'],
        category: {
            zh: '气泡水',
            en: 'Sparkling water'
        },
        reading: {
            zh: '9 分钟',
            en: '9 min'
        },
        title: {
            zh: '气泡水的科学：天然含气、人工充气与口感从何而来',
            en: 'The Science of Sparkling Water: Natural Carbonation, Added CO2 and Texture'
        },
        description: {
            zh: '天然气泡水、苏打水、汤力水、无糖风味气泡水，到底差在哪。',
            en: 'Natural sparkling water, soda water, tonic and flavored sparkling water are not the same thing.'
        }
    }
];
