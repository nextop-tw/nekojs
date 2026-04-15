/**
 * Array prototype 擴充
 *
 * @example
 * import './src/prototypes/array.js'
 *
 * [1, 2, 3, 4, 5].shuffle()  // [3, 1, 5, 2, 4]（隨機）
 */

/**
 * 隨機排列陣列，回傳新陣列，不修改原陣列
 * @returns {Array}
 */
Array.prototype.shuffle = function () {
  return this.map((item) => [Math.random(), item])
    .sort((a, b) => a[0] - b[0])
    .map(([, item]) => item);
};
