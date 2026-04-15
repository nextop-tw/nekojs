/**
 * NekoJS Vue 3 Plugin
 * 一次註冊所有 directive
 *
 * @example
 * import { createApp } from 'vue'
 * import NekoVue from './src/vue3/index.js'
 *
 * const app = createApp(App)
 * app.use(NekoVue)
 */

import formDirective from './directives/form.js';

const NekoVue = {
  install(app) {
    app.directive('neko-form', formDirective);
  },
};

export default NekoVue;
