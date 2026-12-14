/**
 * Graphology Sub Graph Edges
 * ============================
 *
 * Function returning the subgraph composed of the edges passed as
 * parameters and their extremities. Nodes with no kept incident edge
 * are not part of the returned graph.
 */
var isGraph = require('graphology-utils/is-graph');
var copyNode = require('graphology-utils/add-node').copyNode;
var copyEdge = require('graphology-utils/add-edge').copyEdge;

module.exports = function subgraphEdges(graph, edges) {
  if (!isGraph(graph))
    throw new Error(
      'graphology-operators/subgraph-edges: invalid graph instance.'
    );

  var S = graph.nullCopy();

  var filterEdge = edges;

  if (Array.isArray(edges)) {
    if (edges.length === 0) return S;

    edges = new Set(edges);
  }

  if (edges instanceof Set) {
    if (edges.size === 0) return S;

    // Ensuring given keys are casted to string
    var keys = new Set();

    edges.forEach(function (edge) {
      keys.add('' + edge);
    });

    keys.forEach(function (key) {
      if (!graph.hasEdge(key))
        throw new Error(
          'graphology-operators/subgraph-edges: the "' +
            key +
            '" edge was not found in the graph.'
        );
    });

    filterEdge = function (key) {
      return keys.has(key);
    };
  }

  if (typeof filterEdge !== 'function')
    throw new Error(
      'graphology-operators/subgraph-edges: invalid edges. Expecting an array or a set or a filtering function.'
    );

  graph.forEachEdge(function (
    key,
    attr,
    source,
    target,
    sourceAttr,
    targetAttr,
    undirected
  ) {
    if (
      !filterEdge(
        key,
        attr,
        source,
        target,
        sourceAttr,
        targetAttr,
        undirected
      )
    )
      return;

    if (!S.hasNode(source)) copyNode(S, source, sourceAttr);

    if (target !== source && !S.hasNode(target))
      copyNode(S, target, targetAttr);

    copyEdge(S, undirected, key, source, target, attr);
  });

  return S;
};
