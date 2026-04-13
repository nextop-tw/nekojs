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
     * 觸發事件
     * @param {string} event
     * @param {...any} args
     * @returns {this}
     */
    emit(event, ...args) {
      if (!this.#listeners[event]) return this;
      const listeners = [...this.#listeners[event]];
      listeners.forEach(({ handler, once }) => {
        handler(...args);
        if (once) this.off(event, handler);
      });
      return this;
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
