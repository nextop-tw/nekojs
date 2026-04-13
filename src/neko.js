/**
 * neko.js
 * 主要單例 object，對外提供統一 API
 */

import EventsMixin from './core/events.js';
import loader from './core/loader.js';

class Neko extends EventsMixin() {
  #modules = {};
  #aliases = {};

  /**
   * 註冊短名稱對應路徑，支援單一或物件批次設定
   * @param {string|Record<string,string>} name
   * @param {string} [path]
   * @returns {this}
   *
   * @example
   * neko.alias('ajax', 'src/modules/ajax.js')
   * neko.alias({
   *   ajax: 'src/modules/ajax.js',
   *   form: 'src/components/form.js',
   * })
   */
  alias(name, path) {
    if (typeof name === 'object' && name !== null) {
      Object.assign(this.#aliases, name);
    } else {
      this.#aliases[name] = path;
    }
    return this;
  }

  /**
   * 解析短名稱或路徑
   * @param {string} url
   * @returns {string}
   */
  #resolve(url) {
    return this.#aliases[url] ?? url;
  }

  /**
   * 載入一或多個資源（短名稱、路徑、CSS）
   * @param {string|string[]} urls
   * @param {{ type?: 'module'|'classic'|'css' }} [options]
   * @returns {Promise<any|any[]>}
   *
   * @example
   * neko.use('ajax').then((_ajax) => { ... })
   * neko.use('src/modules/ajax.js').then((_ajax) => { ... })
   * neko.use(['ajax', 'style.css']).then(([_ajax]) => { ... })
   */
  async use(urls, options = {}) {
    if (Array.isArray(urls)) {
      const resolved = urls.map((url) => this.#resolve(url));
      const mods = await loader.load(resolved, options);
      return mods.map((m) => m?.default ?? m);
    }
    const mod = await loader.load(this.#resolve(urls), options);
    return mod?.default ?? mod;
  }

  /**
   * 註冊模組實例到 neko，方便統一存取
   * @param {string} name
   * @param {any} instance
   * @returns {this}
   *
   * @example
   * neko.register('ajax', ajaxInstance)
   * neko.ajax.get('/api/data')
   */
  register(name, instance) {
    this.#modules[name] = instance;
    Object.defineProperty(this, name, {
      get: () => this.#modules[name],
      configurable: true,
    });
    this.emit('register', name, instance);
    return this;
  }

  /**
   * 取得已註冊的模組
   * @param {string} name
   * @returns {any}
   */
  get(name) {
    return this.#modules[name];
  }
}

const neko = new Neko();

export default neko;
