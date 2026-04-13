/**
 * neko.js
 * 主要單例 object，對外提供統一 API
 */

import EventsMixin from './core/events.js';
import loader from './core/loader.js';

class Neko extends EventsMixin() {
  #modules = {};

  /**
   * 載入一或多個資源（JS module、classic JS、CSS）
   * @param {string|string[]} urls
   * @param {{ type?: 'module'|'classic'|'css' }} [options]
   * @returns {Promise<any|any[]>}
   *
   * @example
   * neko.use('modules/ajax.js').then(() => { ... })
   * neko.use(['style.css', 'modules/form.js']).then(() => { ... })
   */
  use(urls, options = {}) {
    return loader.load(urls, options);
  }

  /**
   * 註冊模組到 neko，方便統一存取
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
