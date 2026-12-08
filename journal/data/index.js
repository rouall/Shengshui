/* ============================================
 * 水知识文章数据入口
 * ============================================ */

const languages = require('./languages');
const legacy = require('./legacy');
const articles = [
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
