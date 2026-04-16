/**
 * Toggle
 * 統一開關介面，預設使用 Bootstrap 5 form-switch
 * 可透過 setAdapter() 抽換底層套件（e.g. Switchery）
 *
 * @example
 * import toggle from './utils/toggle.js'
 *
 * // 初始化單一元素
 * const sw = toggle.init(document.querySelector('.my-toggle'))
 * sw.on('change', (value) => { console.log(value) })
 *
 * // 初始化多個元素
 * toggle.initAll('.my-toggle')
 *
 * // 抽換為 Switchery
 * toggle.setAdapter(toggle.adapters.switchery)
 */

import loader from '../core/loader.js';

const SWITCHERY_JS  = 'https://cdnjs.cloudflare.com/ajax/libs/switchery/0.8.2/switchery.min.js';
const SWITCHERY_CSS = 'https://cdnjs.cloudflare.com/ajax/libs/switchery/0.8.2/switchery.min.css';

// ── Adapters ──────────────────────────────────────────────────────────────────

/**
 * Bootstrap 5 form-switch adapter（預設，不需載入額外套件）
 */
const bootstrapAdapter = {
    init(el, options = {}) {
        // 確保 el 是 checkbox
        if (el.tagName !== 'INPUT' || el.type !== 'checkbox') {
            console.warn('[Toggle] bootstrapAdapter 需要 <input type="checkbox"> 元素');
            return null;
        }

        // 包裝成 form-switch（若尚未包裝）
        if (!el.closest('.form-check')) {
            const wrapper = document.createElement('div');
            wrapper.className = 'form-check form-switch';
            el.parentNode.insertBefore(wrapper, el);
            wrapper.appendChild(el);
        }

        el.classList.add('form-check-input');

        return {
            getValue: ()        => el.checked,
            setValue: (bool)    => { el.checked = bool; },
            onChange: (callback) => {
                el.addEventListener('change', () => callback(el.checked));
            },
            destroy: () => {},
        };
    },
};

/**
 * Switchery adapter（需額外載入 CDN）
 */
const switcheryAdapter = {
    _loaded: false,

    async load() {
        if (!this._loaded) {
            await Promise.all([
                loader.loadScript(SWITCHERY_JS),
                loader.loadCSS(SWITCHERY_CSS),
            ]);
            this._loaded = true;
        }
    },

    async init(el, options = {}) {
        await this.load();

        const instance = new window.Switchery(el, {
            color        : options.color        || '#64bd63',
            secondaryColor: options.secondaryColor || '#dfdfdf',
            jackColor    : options.jackColor    || '#fff',
            className    : options.className    || 'switchery',
            disabled     : options.disabled     || false,
            disabledOpacity: options.disabledOpacity || 0.5,
            speed        : options.speed        || '0.1s',
            size         : options.size         || 'default',
        });

        return {
            getValue: ()         => el.checked,
            setValue: (bool)     => {
                if (el.checked !== bool) {
                    instance.setPosition();
                    el.checked = bool;
                }
            },
            onChange: (callback) => {
                el.addEventListener('change', () => callback(el.checked));
            },
            destroy: () => instance.destroy(),
        };
    },
};

// ── Instance ──────────────────────────────────────────────────────────────────

class ToggleInstance {
    constructor(inner) {
        this._inner    = inner;
        this._handlers = {};
    }

    get value() {
        return this._inner.getValue();
    }

    set value(bool) {
        this._inner.setValue(bool);
    }

    on(event, callback) {
        if (event === 'change') {
            this._inner.onChange(callback);
        }
        return this;
    }

    destroy() {
        this._inner.destroy();
    }
}

// ── Public API ────────────────────────────────────────────────────────────────

let _adapter = bootstrapAdapter;

const toggle = {
    adapters: {
        bootstrap : bootstrapAdapter,
        switchery : switcheryAdapter,
    },

    /**
     * 抽換底層 adapter
     * @param {object} adapter
     */
    setAdapter(adapter) {
        _adapter = adapter;
        return this;
    },

    /**
     * 初始化單一元素
     * @param {HTMLElement} el
     * @param {object} options
     * @returns {Promise<ToggleInstance>}
     */
    async init(el, options = {}) {
        const inner = await Promise.resolve(_adapter.init(el, options));
        return new ToggleInstance(inner);
    },

    /**
     * 初始化符合 selector 的所有元素
     * @param {string|NodeList} selector
     * @param {object} options
     * @param {function} onEach  每個元素初始化後的 callback(instance, el)
     * @returns {Promise<ToggleInstance[]>}
     */
    async initAll(selector, options = {}, onEach = null) {
        const els = typeof selector === 'string'
            ? document.querySelectorAll(selector)
            : selector;

        const instances = [];
        for (const el of els) {
            const instance = await this.init(el, options);
            if (onEach) onEach(instance, el);
            instances.push(instance);
        }
        return instances;
    },
};

export default toggle;
