/**
 * Graphology Sub Graph
 * =====================
 *
 * Function returning the subgraph composed of the nodes passed as parameters.
 */
var isGraph = require('graphology-utils/is-graph');
var copyNode = require('graphology-utils/add-node').copyNode;
var copyEdge = require('graphology-utils/add-edge').copyEdge;

module.exports = function subgraph(graph, nodes) {
  if (!isGraph(graph))
    throw new Error('graphology-operators/subgraph: invalid graph instance.');

  var S = graph.nullCopy();

  if (Array.isArray(nodes)) nodes = new Set(nodes);

  if (typeof nodes === 'function') {
    graph.forEachNode(function (key, attr) {
      if (nodes(key, attr)) copyNode(S, key, attr);
    });
  } else if (nodes instanceof Set) {
    nodes.forEach(function (node) {
      var key = '' + node;

      if (S.hasNode(key)) return;

      if (!graph.hasNode(key))
        throw new Error(
          'graphology-operators/subgraph: the "' +
            key +
            '" node was not found in the graph.'
        );

      copyNode(S, key, graph.getNodeAttributes(key));
    });
  } else {
    throw new Error(
      'graphology-operators/subgraph: invalid nodes. Expecting an array or a set or a filtering function.'
    );
  }

  if (S.order === 0) return S;

  graph.forEachEdge(function (key, attr, source, target, _sa, _ta, undirected) {
    if (!S.hasNode(source)) return;
    if (target !== source && !S.hasNode(target)) return;

    copyEdge(S, undirected, key, source, target, attr);
  });

  return S;
};
