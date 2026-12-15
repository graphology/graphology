/**
 * Graphology Noverlap Helpers
 * ============================
 *
 * Miscellaneous helper functions.
 */

/**
 * Constants.
 */
var PPN = 4;

/**
 * Function used to validate the given settings.
 *
 * @param  {object}      settings - Settings to validate.
 * @return {object|null}
 */
exports.validateSettings = function (settings) {
  if (
    ('gridSize' in settings && typeof settings.gridSize !== 'number') ||
    settings.gridSize <= 0
  )
    return {message: 'the `gridSize` setting should be a positive number.'};

  if (
    ('margin' in settings && typeof settings.margin !== 'number') ||
    settings.margin < 0
  )
    return {
      message: 'the `margin` setting should be 0 or a positive number.'
    };

  if (
    ('expansion' in settings && typeof settings.expansion !== 'number') ||
    settings.expansion <= 0
  )
    return {message: 'the `expansion` setting should be a positive number.'};

  if (
    ('ratio' in settings && typeof settings.ratio !== 'number') ||
    settings.ratio <= 0
  )
    return {message: 'the `ratio` setting should be a positive number.'};

  if (
    ('speed' in settings && typeof settings.speed !== 'number') ||
    settings.speed <= 0
  )
    return {message: 'the `speed` setting should be a positive number.'};

  return null;
};

/**
 * Function generating a flat matrix for the given graph's nodes.
 *
 * @param  {Graph}        graph   - Target graph.
 * @param  {function}     reducer - Node reducer function.
 * @param  {Map}          [fixedPositions] - Original positions of fixed nodes.
 * @return {Float32Array}         - The node matrix.
 */
exports.graphToByteArray = function (graph, reducer, fixedPositions) {
  var order = graph.order;

  var matrix = new Float32Array(order * PPN);

  var j = 0;

  graph.forEachNode(function (node, attr) {
    if (typeof reducer === 'function') attr = reducer(node, attr);

    matrix[j] = attr.x;
    matrix[j + 1] = attr.y;
    matrix[j + 2] = attr.size || 1;
    matrix[j + 3] = attr.fixed ? 1 : 0;

    // Keep the input precision of fixed coordinates when writing the layout back.
    if (attr.fixed && fixedPositions)
      fixedPositions.set(node, {x: attr.x, y: attr.y});

    j += PPN;
  });

  return matrix;
};

function readPosition(node, matrix, i, fixedPositions) {
  var fixed = matrix[i + 3] && fixedPositions && fixedPositions.get(node);
  return fixed ? {x: fixed.x, y: fixed.y} : {x: matrix[i], y: matrix[i + 1]};
}

/**
 * Function applying the layout back to the graph.
 *
 * @param {Graph}        graph      - Target graph.
 * @param {Float32Array} NodeMatrix - Node matrix.
 * @param {function}     reducer    - Reducing function.
 * @param {Map}          [fixedPositions] - Original positions of fixed nodes.
 */
exports.assignLayoutChanges = function (
  graph,
  NodeMatrix,
  reducer,
  fixedPositions
) {
  var i = 0;

  graph.forEachNode(function (node) {
    var pos = readPosition(node, NodeMatrix, i, fixedPositions);

    if (typeof reducer === 'function') pos = reducer(node, pos);

    graph.mergeNodeAttributes(node, pos);

    i += PPN;
  });
};

/**
 * Function collecting the layout positions.
 *
 * @param  {Graph}        graph      - Target graph.
 * @param  {Float32Array} NodeMatrix - Node matrix.
 * @param  {function}     reducer    - Reducing function.
 * @param  {Map}          [fixedPositions] - Original positions of fixed nodes.
 * @return {object}                  - Map to node positions.
 */
exports.collectLayoutChanges = function (
  graph,
  NodeMatrix,
  reducer,
  fixedPositions
) {
  var positions = {};

  var i = 0;

  graph.forEachNode(function (node) {
    var pos = readPosition(node, NodeMatrix, i, fixedPositions);

    if (typeof reducer === 'function') pos = reducer(node, pos);

    positions[node] = pos;

    i += PPN;
  });

  return positions;
};

/**
 * Function returning a web worker from the given function.
 *
 * @param  {function}  fn - Function for the worker.
 * @return {DOMString}
 */
exports.createWorker = function createWorker(fn) {
  var xURL = window.URL || window.webkitURL;
  var code = fn.toString();
  var objectUrl = xURL.createObjectURL(
    new Blob(['(' + code + ').call(this);'], {type: 'text/javascript'})
  );
  var worker = new Worker(objectUrl);
  xURL.revokeObjectURL(objectUrl);

  return worker;
};
