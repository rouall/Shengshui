/* ============================================
 * SHENGSHUI · 选水器 / Water Finder
 * 纯前端、无商品链接、无后端依赖
 * ============================================ */
(function () {
    'use strict';

    var LINKS = {
        label: {
            href: { zh: '/journal/water-label-guide.html', en: '/en/journal/water-label-guide.html' },
            label: { zh: '读懂水质标签', en: 'How to read a water label' }
        },
        categories: {
            href: { zh: '/journal/mineral-natural-purified.html', en: '/en/journal/mineral-natural-purified.html' },
            label: { zh: '矿泉水、天然水、纯净水的区别', en: 'Mineral, natural and purified water' }
        },
        sparkling: {
            href: { zh: '/journal/sparkling-water.html', en: '/en/journal/sparkling-water.html' },
            label: { zh: '气泡水的科学', en: 'The science of sparkling water' }
        },
        minerals: {
            href: { zh: '/journal/mineral-bioavailability.html', en: '/en/journal/mineral-bioavailability.html' },
            label: { zh: '矿泉水里的矿物质能吸收吗', en: 'Can you absorb the minerals in water?' }
        },
        source: {
            href: { zh: '/journal/water-source-geology.html', en: '/en/journal/water-source-geology.html' },
            label: { zh: '水源地的地质学', en: 'The geology of a water source' }
        },
        process: {
            href: { zh: '/journal/source-to-bottle.html', en: '/en/journal/source-to-bottle.html' },
            label: { zh: '从水源到瓶装', en: 'From source to bottle' }
        }
    };

    var RESULTS = {
        zh: {
            'daily|still|light': {
                title: '低矿化软水',
                text: 'TDS 约 30–150 mg/L，硬度低，入口轻盈干净。适合日常直饮，也适合泡茶和冲咖啡。',
                bullets: [
                    '看标签：TDS 50–150 mg/L，总硬度低于 80 mg/L。',
                    '优先选择水源地明确、标注矿物质含量的产品。',
                    '如果只是日常补水，合格自来水烧开也很经济。'
                ],
                links: ['label', 'categories']
            },
            'daily|still|balanced': {
                title: '中等矿化钙镁水',
                text: 'TDS 约 150–500 mg/L，钙镁带来圆润感和轻微厚度，是大多数人最容易接受的口感。',
                bullets: [
                    '看标签：TDS 150–500 mg/L，总硬度 60–180 mg/L。',
                    '适合家庭常备，直饮和佐餐都不容易出错。',
                    '喜欢更轻盈的口感，可以选 TDS 更低的水。'
                ],
                links: ['label', 'minerals']
            },
            'daily|still|full': {
                title: '高矿化水',
                text: 'TDS 约 500–1000+ mg/L，矿物感强、口感厚重。适合小口品饮或搭配重口味菜肴，不一定适合所有人日常大量饮用。',
                bullets: [
                    '看标签：TDS 500 mg/L 以上，总硬度通常也较高。',
                    '先少量尝试，确认自己喜欢这种矿物感。',
                    '高血压或需要控钠的人，留意钠含量。'
                ],
                links: ['label', 'minerals']
            },
            'daily|sparkling': {
                title: '无糖气泡水',
                text: '如果你喜欢气泡感，日常可以选择配料表只有水和二氧化碳的无糖气泡水；它比含糖汽水更简单，但要注意钠和酸味剂。',
                bullets: [
                    '看配料表：只有水和二氧化碳，是纯气泡水。',
                    '含碳酸氢钠的是苏打水，钠含量通常更高。',
                    '含柠檬酸、甜味剂的风味气泡水，注意牙齿酸蚀和钠。'
                ],
                links: ['sparkling', 'label']
            },
            'table|still|light': {
                title: '低矿化无气水',
                text: '轻盈、干净，不会抢走海鲜、清蒸和白肉的味道，适合作为佐餐水。',
                bullets: [
                    '看标签：TDS 50–250 mg/L，硬度偏低。',
                    '适合清淡菜系和需要突出食材本味的场景。',
                    '如果餐厅只有高矿化水，可以少量饮用。'
                ],
                links: ['label', 'categories']
            },
            'table|still|full': {
                title: '中等至高矿化无气水',
                text: '矿物感更明显，能撑住奶酪、油炸和重口味菜肴，但可能压住清淡海鲜。',
                bullets: [
                    '看标签：TDS 300 mg/L 以上，硬度中高。',
                    '适合红肉、奶酪、油炸和酱汁较重的菜。',
                    '搭配清淡菜时，优先选低矿化水。'
                ],
                links: ['label', 'minerals']
            },
            'table|sparkling|light': {
                title: '低矿化天然气泡水',
                text: '细气泡、轻盈，适合海鲜、清蒸、白肉和开胃场景；气泡能清口，但不会压住食材。',
                bullets: [
                    '看标签：配料只有水和二氧化碳，钠含量低。',
                    '天然气泡和人工充气都可以，关键看气泡细腻度和矿物组成。',
                    '佐餐建议 8–12℃ 饮用。'
                ],
                links: ['sparkling', 'label']
            },
            'table|sparkling|full': {
                title: '高矿化气泡水',
                text: '气泡强、矿物感明显，适合奶酪、油炸、腌制和重口味菜肴；也能作为含糖汽水的替代。',
                bullets: [
                    '看标签：TDS 500 mg/L 以上，注意钠含量。',
                    '天然气泡水通常矿物感更明显，但价格更高。',
                    '控钠人群优先选低钠产品。'
                ],
                links: ['sparkling', 'minerals']
            },
            'tea': {
                title: '低硬度、低碱度软水',
                text: 'TDS 约 50–150 mg/L、硬度低的水，通常能更好地呈现茶香和汤色；高硬度水容易让茶汤发暗、香气发闷。',
                bullets: [
                    '看标签：TDS 50–150 mg/L，总硬度低于 80 mg/L。',
                    '尽量避免高矿化、高碱度的水。',
                    '同一个茶样，用不同水盲测，找到自己的偏好。'
                ],
                links: ['label', 'categories']
            },
            'coffee': {
                title: 'SCA 冲煮区间水',
                text: '参考 SCA：TDS 75–250 mg/L、总硬度 50–175 mg/L（以 CaCO₃ 计）、碱度 40–70 mg/L、pH 6.5–7.5。',
                bullets: [
                    '碱度过高会中和咖啡酸质，让风味变平。',
                    '纯净水容易让萃取“发空”，香气和余韵都短。',
                    '高硬度水容易压住细腻风味。'
                ],
                links: ['label', 'categories']
            },
            'sport': {
                title: '普通饮用水 + 正常饮食',
                text: '大多数日常运动，白水加正常饮食就足够；长时间、高强度运动（通常超过一小时并大量出汗）才需要考虑含电解质的饮料。',
                bullets: [
                    '运动前、中、后少量多次补水。',
                    '不要用含糖饮料替代日常饮水。',
                    '需要控钠的人，运动饮料要看钠含量。'
                ],
                links: ['label', 'minerals']
            },
            'infant': {
                title: '清洁、煮沸后放凉的水',
                text: '婴儿冲调不需要刻意选择高矿化矿泉水；用清洁水煮沸后放凉，按配方说明冲调即可。',
                bullets: [
                    '留意钠含量，婴儿不适合高钠水。',
                    '氟含量按当地情况和儿科建议判断。',
                    '不推荐用气泡水或苏打水冲调。'
                ],
                links: ['label', 'categories']
            }
        },
        en: {
            'daily|still|light': {
                title: 'Low-mineral soft water',
                text: 'TDS around 30–150 mg/L with low hardness. Light and clean on the palate, good for everyday drinking, tea and coffee.',
                bullets: [
                    'Label check: TDS 50–150 mg/L, total hardness below 80 mg/L.',
                    'Prefer products with a specific source and declared mineral content.',
                    'For everyday hydration, boiled tap water that meets the standard is also economical.'
                ],
                links: ['label', 'categories']
            },
            'daily|still|balanced': {
                title: 'Medium-mineral calcium-magnesium water',
                text: 'TDS around 150–500 mg/L. Calcium and magnesium add roundness and a little body—the easiest profile for most people.',
                bullets: [
                    'Label check: TDS 150–500 mg/L, total hardness 60–180 mg/L.',
                    'A reliable household staple for drinking and meals.',
                    'For a lighter mouthfeel, choose a lower-TDS water.'
                ],
                links: ['label', 'minerals']
            },
            'daily|still|full': {
                title: 'High-mineral water',
                text: 'TDS around 500–1000+ mg/L with a strong mineral presence and heavy body. Better for sipping or rich food than for heavy daily drinking.',
                bullets: [
                    'Label check: TDS above 500 mg/L, usually with higher hardness.',
                    'Try a small amount first to see whether you enjoy the minerality.',
                    'If you have hypertension or limit sodium, check the sodium content.'
                ],
                links: ['label', 'minerals']
            },
            'daily|sparkling': {
                title: 'Sugar-free sparkling water',
                text: 'If you like bubbles, choose a sugar-free sparkling water whose ingredients are only water and CO₂. It is simpler than sugary soda, but watch sodium and acidulants.',
                bullets: [
                    'Ingredients: water and CO₂ only means plain sparkling water.',
                    'Sodium bicarbonate means club soda, usually with more sodium.',
                    'Citric acid and sweeteners mean flavored sparkling water—watch erosion and sodium.'
                ],
                links: ['sparkling', 'label']
            },
            'table|still|light': {
                title: 'Low-mineral still water',
                text: 'Light and clean, it will not overpower seafood, steamed dishes or white meat. A good table water.',
                bullets: [
                    'Label check: TDS 50–250 mg/L, lower hardness.',
                    'Best for delicate dishes where the ingredient should lead.',
                    'If only high-mineral water is available, drink a smaller amount.'
                ],
                links: ['label', 'categories']
            },
            'table|still|full': {
                title: 'Medium- to high-mineral still water',
                text: 'A stronger mineral presence that stands up to cheese, fried food and rich dishes, but may overpower delicate seafood.',
                bullets: [
                    'Label check: TDS above 300 mg/L, medium-high hardness.',
                    'Good with red meat, cheese, fried food and sauces.',
                    'For delicate dishes, choose a lower-mineral water.'
                ],
                links: ['label', 'minerals']
            },
            'table|sparkling|light': {
                title: 'Low-mineral natural sparkling water',
                text: 'Fine bubbles and a light body, suited to seafood, steamed dishes, white meat and aperitif moments. It cleanses the palate without dominating.',
                bullets: [
                    'Label check: water and CO₂ only, low sodium.',
                    'Natural and added carbonation both work; bubble texture and mineral composition matter more.',
                    'Serve at 8–12°C with food.'
                ],
                links: ['sparkling', 'label']
            },
            'table|sparkling|full': {
                title: 'High-mineral sparkling water',
                text: 'Strong bubbles and a clear mineral presence, suited to cheese, fried food, cured meats and rich dishes. It also works as a replacement for sugary soda.',
                bullets: [
                    'Label check: TDS above 500 mg/L; watch sodium.',
                    'Natural sparkling water often has a stronger mineral character, at a higher price.',
                    'If limiting sodium, choose a low-sodium product.'
                ],
                links: ['sparkling', 'minerals']
            },
            'tea': {
                title: 'Low-hardness, low-alkalinity soft water',
                text: 'Water with TDS around 50–150 mg/L and low hardness usually brings out tea aroma and liquor color. Hard water can darken the liquor and mute the aroma.',
                bullets: [
                    'Label check: TDS 50–150 mg/L, total hardness below 80 mg/L.',
                    'Avoid highly mineralized or high-alkalinity water.',
                    'Blind-taste the same tea with different waters to find your preference.'
                ],
                links: ['label', 'categories']
            },
            'coffee': {
                title: 'SCA brewing-range water',
                text: 'Refer to SCA: TDS 75–250 mg/L, total hardness 50–175 mg/L as CaCO₃, alkalinity 40–70 mg/L, pH 6.5–7.5.',
                bullets: [
                    'Too much alkalinity neutralizes coffee acidity and flattens flavor.',
                    'Purified water can make extraction taste hollow, with a short finish.',
                    'Very hard water can mask delicate flavors.'
                ],
                links: ['label', 'categories']
            },
            'sport': {
                title: 'Plain water plus a normal diet',
                text: 'For most everyday exercise, plain water and a normal diet are enough. Electrolyte drinks matter mainly for prolonged, intense exercise—typically over an hour with heavy sweating.',
                bullets: [
                    'Drink small amounts before, during and after exercise.',
                    'Do not replace everyday water with sugary drinks.',
                    'If you limit sodium, check the sodium content of sports drinks.'
                ],
                links: ['label', 'minerals']
            },
            'infant': {
                title: 'Clean water, boiled and cooled',
                text: 'Infant formula does not require highly mineralized water. Use clean water, boil it, let it cool, and follow the formula instructions.',
                bullets: [
                    'Check sodium; high-sodium water is not suitable for infants.',
                    'Fluoride depends on local conditions and pediatric advice.',
                    'Do not use sparkling water or club soda for formula.'
                ],
                links: ['label', 'categories']
            }
        }
    };

    var TITLES = {
        zh: '选水指南：按场景找到适合你的水 | SHENGSHUI',
        en: 'Water Guide: Find the Water That Fits Your Occasion | SHENGSHUI'
    };

    function currentLang() {
        return document.documentElement.lang === 'en' ? 'en' : 'zh';
    }

    function esc(value) {
        return String(value == null ? '' : value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function resolveKey(occasion, carbonation, mouthfeel) {
        if (occasion === 'tea' || occasion === 'coffee' || occasion === 'sport' || occasion === 'infant') {
            return occasion;
        }
        if (occasion === 'daily') {
            if (carbonation === 'sparkling') return 'daily|sparkling';
            if (carbonation === 'either' && mouthfeel === 'full') return 'daily|sparkling';
            return 'daily|still|' + mouthfeel;
        }
        if (occasion === 'table') {
            var sparkling = carbonation === 'sparkling' || (carbonation === 'either' && mouthfeel === 'full');
            if (sparkling) return 'table|sparkling|' + (mouthfeel === 'full' ? 'full' : 'light');
            return 'table|still|' + (mouthfeel === 'full' ? 'full' : 'light');
        }
        return 'daily|still|balanced';
    }

    function noteFor(occasion, carbonation, lang) {
        if (['tea', 'coffee'].indexOf(occasion) !== -1 && carbonation === 'sparkling') {
            return lang === 'en'
                ? 'Still water is recommended here; carbonation affects aroma and extraction.'
                : '这个场景建议无气水；气泡会影响香气和萃取。';
        }
        if (occasion === 'infant' && carbonation === 'sparkling') {
            return lang === 'en'
                ? 'Use still, clean, boiled and cooled water for infant formula.'
                : '婴儿冲调请使用无气、清洁并煮沸后放凉的水。';
        }
        if (occasion === 'sport' && carbonation === 'sparkling') {
            return lang === 'en'
                ? 'Sparkling water is fine, but still water is the priority for hydration.'
                : '气泡水可以喝，但运动补水优先白水。';
        }
        return '';
    }

    function render() {
        var lang = currentLang();
        var form = document.getElementById('water-finder');
        var resultEl = document.getElementById('finder-result');
        if (!form || !resultEl) return;

        var data = new FormData(form);
        var occasion = data.get('occasion') || 'daily';
        var carbonation = data.get('carbonation') || 'still';
        var mouthfeel = data.get('mouthfeel') || 'balanced';
        var key = resolveKey(occasion, carbonation, mouthfeel);
        var result = RESULTS[lang][key] || RESULTS[lang]['daily|still|balanced'];
        var note = noteFor(occasion, carbonation, lang);

        var bullets = result.bullets.map(function (item) {
            return '<li>' + esc(item) + '</li>';
        }).join('');
        var links = result.links.map(function (linkKey) {
            var link = LINKS[linkKey];
            var href = typeof link.href === 'string' ? link.href : (link.href[lang] || link.href.zh);
            return '<a href="' + href + '">' + esc(link.label[lang]) + ' →</a>';
        }).join('');

        resultEl.innerHTML = '<div class="result-kicker">' + (lang === 'en' ? 'Suggested water style' : '建议水型') + '</div>'
            + '<div class="result-card">'
            + '<h3>' + esc(result.title) + '</h3>'
            + '<p>' + esc(result.text) + '</p>'
            + '<ul>' + bullets + '</ul>'
            + (note ? '<div class="result-note">' + esc(note) + '</div>' : '')
            + '<div class="result-links">' + links + '</div>'
            + '</div>';
    }

    function syncHrefs(lang) {
        document.querySelectorAll('[data-href-zh][data-href-en]').forEach(function (link) {
            link.setAttribute('href', lang === 'en' ? link.getAttribute('data-href-en') : link.getAttribute('data-href-zh'));
        });
    }

    function setLang(lang, persist) {
        var isEn = lang === 'en';
        document.documentElement.lang = isEn ? 'en' : 'zh-CN';
        document.title = TITLES[isEn ? 'en' : 'zh'];
        syncHrefs(isEn ? 'en' : 'zh');

        var nav = document.querySelector('.head-nav');
        if (nav) nav.setAttribute('aria-label', isEn ? 'Water Guide' : '选水指南');

        var toggle = document.getElementById('guide-lang-toggle');
        if (toggle) {
            toggle.textContent = isEn ? '中文' : 'EN';
            toggle.setAttribute('aria-label', isEn ? '切换到中文' : 'Switch to English');
        }

        if (persist) {
            try {
                localStorage.setItem('shengshui_guide_lang', isEn ? 'en' : 'zh');
            } catch (e) { /* 隐私模式忽略 */ }
        }

        render();
    }

    function init() {
        var form = document.getElementById('water-finder');
        var toggle = document.getElementById('guide-lang-toggle');
        if (form) {
            form.addEventListener('change', render);
            form.addEventListener('submit', function (event) { event.preventDefault(); });
        }
        if (toggle) {
            toggle.addEventListener('click', function () {
                setLang(currentLang() === 'en' ? 'zh' : 'en', true);
            });
        }
        setLang(currentLang(), false);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
