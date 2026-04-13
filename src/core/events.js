/**
 * EventsMixin
 * 提供事件系統給任何 class 使用
 * 用法：class Foo extends EventsMixin(Base) { ... }
 *      或 class Foo extends EventsMixin() { ... }
 */
const EventsMixin = (Base = class {}) =>
  class extends Base {
    #listeners = {};

    /**
     * 註冊事件
     * @param {string} event
     * @param {Function} handler
     * @returns {this}
     */
    on(event, handler) {
      if (!this.#listeners[event]) {
        this.#listeners[event] = [];
      }
      this.#listeners[event].push({ handler, once: false });
      return this;
    }

    /**
     * 註冊一次性事件，觸發後自動移除
     * @param {string} event
     * @param {Function} handler
     * @returns {this}
     */
    once(event, handler) {
      if (!this.#listeners[event]) {
        this.#listeners[event] = [];
      }
      this.#listeners[event].push({ handler, once: true });
      return this;
    }

    /**
     * 移除事件
     * @param {string} event
     * @param {Function} handler
     * @returns {this}
     */
    off(event, handler) {
      if (!this.#listeners[event]) return this;
      this.#listeners[event] = this.#listeners[event].filter(
        (l) => l.handler !== handler
      );
      return this;
    }

    /**
     * 依序觸發事件，支援 async handler
     * - handler return false → 停止，resolve false
     * - handler return true / 無回傳 / 其他值 → 繼續，resolve true
     * - handler throw / reject → reject，.catch() 接住
     *
     * @param {string} event
     * @param {...any} args
     * @returns {Promise<boolean>}
     *
     * @example
     * neko.emit('beforeSubmit', data)
     *   .then((ok) => { if (!ok) return; ... })
     *   .catch((e) => { ... })
     */
    async emit(event, ...args) {
      if (!this.#listeners[event]) return true;
      const listeners = [...this.#listeners[event]];
      for (const { handler, once } of listeners) {
        if (once) this.off(event, handler);
        const result = await handler(...args);
        if (result === false) return false;
      }
      return true;
    }

    /**
     * 等待事件觸發一次，回傳 Promise
     * @param {string} event
     * @returns {Promise<any>}
     *
     * @example
     * await neko.waitFor('ready')
     */
    waitFor(event) {
      return new Promise((resolve) => {
        this.once(event, (...args) => resolve(args.length <= 1 ? args[0] : args));
      });
    }

    /**
     * 移除某事件的所有監聽器
     * @param {string} event
     * @returns {this}
     */
    offAll(event) {
      delete this.#listeners[event];
      return this;
    }
  };

export default EventsMixin;
