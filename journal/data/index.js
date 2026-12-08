/* ============================================
 * 水知识文章数据入口
 * ============================================ */

const languages = require('./languages');
const legacy = require('./legacy');
const articles = [
    require('./water-source-geology'),
    require('./mineral-bioavailability'),
    require('./source-to-bottle')
];

module.exports = { languages, legacy, articles };
