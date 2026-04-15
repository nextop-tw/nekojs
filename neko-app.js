/**
 * NekoJS App Entry
 * 一次引入所有 prototypes 和 custom elements
 *
 * @example
 * <script type="module" src="${NEKO_CDN}/neko-app.js"></script>
 */

// Prototypes
import './prototypes/string.js';
import './prototypes/array.js';
import './prototypes/number.js';
import './prototypes/element.js';
import './prototypes/formdata.js';

// Custom Elements
import './elements/neko.js';
import './elements/neko-vue3.js';
