/* ============================================
 * 水知识文章数据入口
 * ============================================ */

const languages = require('./languages');
const legacy = require('./legacy');
const articles = [
    require('./fluoride-water-fluoridation'),
    require('./nitrate-drinking-water'),
    require('./bromate-bottled-water'),
    require('./pfas-drinking-water'),
    require('./legionella-hot-water-showers'),
    require('./bottled-water-hot-car'),
    require('./chlorine-disinfection-byproducts'),
    require('./hard-water-scale'),
    require('./old-pipe-lead-copper'),
    require('./medication-water'),
    require('./bottled-water-carbon-footprint'),
    require('./source-protection-system'),
    require('./sports-hydration-electrolytes'),
    require('./kitchen-water'),
    require('./water-filter-maintenance'),
    require('./microplastics-drinking-water'),
    require('./water-standards-comparison'),
    require('./water-tasting-pairing'),
    require('./overnight-reboiled-water'),
    require('./infant-formula-water'),
    require('./why-expensive-water'),
    require('./tea-coffee-water'),
    require('./water-marketing-myths'),
    require('./home-water-treatment'),
    require('./water-source-geology'),
    require('./mineral-bioavailability'),
    require('./source-to-bottle')
];

module.exports = { languages, legacy, articles };
