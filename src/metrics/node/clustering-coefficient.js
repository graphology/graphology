/**
 * Graphology Clustering Coefficient
 * =================================
 *
 * Functions used to compute the clustering coefficient of the nodes of a
 * given graph.
 *
 * See: https://en.wikipedia.org/wiki/Clustering_coefficient
 */
var isGraph = require('graphology-utils/is-graph');

function assertGraph(graph) {
  if (!isGraph(graph))
    throw new Error(
      'graphology-metrics/node/clustering-coefficient: given graph is not a valid graphology instance.'
    );
}

function assertSupportedGraph(graph) {
  if (graph.type === 'mixed')
    throw new Error(
      'graphology-metrics/node/clustering-coefficient: clustering coefficient is not implemented for mixed graphs.'
    );
}

/**
 * Returns the distinct neighbors of the given node, self-loops and duplicate
 * edges of a multigraph being ignored.
 *
 * @param  {Graph} graph - Target graph.
 * @param  {any}   node  - Target node.
 * @return {Set}
 */
function neighborsOf(graph, node) {
  var neighbors = new Set();

  graph.forEachNeighbor(node, function (neighbor) {
    if (neighbor !== node) neighbors.add(neighbor);
  });

  return neighbors;
}

/**
 * Returns the distinct in- or out-neighbors of the given node, self-loops
 * being ignored.
 *
 * @param  {Graph}  graph  - Target graph.
 * @param  {any}    node   - Target node.
 * @param  {string} method - Name of the iteration method to use.
 * @return {Set}
 */
function directedNeighborsOf(graph, node, method) {
  var neighbors = new Set();

  graph[method](node).forEach(function (neighbor) {
    if (neighbor !== node) neighbors.add(neighbor);
  });

  return neighbors;
}

/**
 * Returns the local clustering coefficient of the given node of an undirected
 * graph, i.e. the proportion of the possible edges between its neighbors that
 * actually exist.
 *
 * Runs in `O(d^2)`, `d` being the number of neighbors of the node.
 *
 * @param  {Graph} graph - Target graph.
 * @param  {any}   node  - Target node.
 * @return {number}
 */
function undirectedCoefficient(graph, node) {
  var neighbors = neighborsOf(graph, node),
    degree = neighbors.size;

  // A node needs at least two neighbors to form a triangle.
  if (degree < 2) return 0;

  var nodes = Array.from(neighbors),
    triangles = 0;

  for (var i = 0; i < nodes.length; i++) {
    for (var j = i + 1; j < nodes.length; j++) {
      if (
        graph.hasEdge(nodes[i], nodes[j]) ||
        graph.hasEdge(nodes[j], nodes[i])
      )
        triangles++;
    }
  }

  return (2 * triangles) / (degree * (degree - 1));
}

/**
 * Returns the local clustering coefficient of the given node of a directed
 * graph, using Fagiolo's generalisation, i.e. the one used by `networkx`:
 *
 * `c = t / (2 * (dt * (dt - 1) - 2 * db))`
 *
 * where `t` is the number of directed triangles through the node, `dt` its
 * total degree and `db` its reciprocal degree.
 *
 * Runs in `O(d^2)`, `d` being the total degree of the node.
 *
 * The triangle count follows the reference implementation: a neighbor is
 * visited once for being a predecessor and once for being a successor, and
 * each directed edge between two neighbors contributes separately, so that
 * reciprocal edges are counted twice.
 *
 * @param  {Graph} graph - Target graph.
 * @param  {any}   node  - Target node.
 * @return {number}
 */
function directedCoefficient(graph, node) {
  var predecessors = directedNeighborsOf(graph, node, 'inNeighbors'),
    successors = directedNeighborsOf(graph, node, 'outNeighbors');

  var totalDegree = predecessors.size + successors.size,
    reciprocalDegree = 0;

  predecessors.forEach(function (neighbor) {
    if (successors.has(neighbor)) reciprocalDegree++;
  });

  var neighbors = new Set(predecessors);
  successors.forEach(function (neighbor) {
    neighbors.add(neighbor);
  });

  var nodes = Array.from(neighbors),
    multiplicities = new Map();

  nodes.forEach(function (neighbor) {
    multiplicities.set(
      neighbor,
      (predecessors.has(neighbor) ? 1 : 0) + (successors.has(neighbor) ? 1 : 0)
    );
  });

  var triangles = 0;

  for (var i = 0; i < nodes.length; i++) {
    for (var j = 0; j < nodes.length; j++) {
      if (i === j) continue;

      var edges = 0;

      if (graph.hasEdge(nodes[j], nodes[i])) edges++;
      if (graph.hasEdge(nodes[i], nodes[j])) edges++;

      if (edges === 0) continue;

      triangles +=
        multiplicities.get(nodes[i]) * multiplicities.get(nodes[j]) * edges;
    }
  }

  if (triangles === 0) return 0;

  var denominator =
    2 * (totalDegree * (totalDegree - 1) - 2 * reciprocalDegree);

  if (denominator === 0) return 0;

  return triangles / denominator;
}

/**
 * Returns the local clustering coefficient of the given node, dispatching on
 * the type of the graph.
 *
 * @param  {Graph} graph - Target graph.
 * @param  {any}   node  - Target node.
 * @return {number}
 */
function localCoefficient(graph, node) {
  return graph.type === 'directed'
    ? directedCoefficient(graph, node)
    : undirectedCoefficient(graph, node);
}

/**
 * Returns the local clustering coefficient of the given node.
 *
 * @param  {Graph} graph - Target graph.
 * @param  {any}   node  - Target node.
 * @return {number}
 */
function clusteringCoefficient(graph, node) {
  assertGraph(graph);
  assertSupportedGraph(graph);

  if (!graph.hasNode(node))
    throw new Error(
      'graphology-metrics/node/clustering-coefficient: given node does not exist in the graph.'
    );

  return localCoefficient(graph, node);
}

/**
 * Returns the local clustering coefficient of every node of the given graph,
 * as an object mapping nodes to their coefficient.
 *
 * @param  {Graph} graph - Target graph.
 * @return {object}
 */
function clusteringCoefficients(graph) {
  assertGraph(graph);
  assertSupportedGraph(graph);

  var coefficients = {};

  graph.forEachNode(function (node) {
    coefficients[node] = localCoefficient(graph, node);
  });

  return coefficients;
}

/**
 * Exporting.
 */
exports.clusteringCoefficient = clusteringCoefficient;
exports.clusteringCoefficients = clusteringCoefficients;
