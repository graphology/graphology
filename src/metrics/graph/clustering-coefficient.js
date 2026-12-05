/**
 * Graphology Average Clustering Coefficient
 * =========================================
 *
 * Function used to compute the average clustering coefficient of the given
 * graph, i.e. the mean of the local clustering coefficient of its nodes.
 *
 * See: https://en.wikipedia.org/wiki/Clustering_coefficient
 */
var isGraph = require('graphology-utils/is-graph');
var clusteringCoefficient =
  require('../node/clustering-coefficient.js').clusteringCoefficient;

/**
 * Returns the average clustering coefficient of the given graph.
 *
 * Runs in `O(N * d^2)`, `d` being the maximum number of neighbors of a node.
 *
 * @param  {Graph} graph - Target graph.
 * @return {number}
 */
module.exports = function averageClusteringCoefficient(graph) {
  if (!isGraph(graph))
    throw new Error(
      'graphology-metrics/graph/clustering-coefficient: given graph is not a valid graphology instance.'
    );

  if (graph.type === 'mixed')
    throw new Error(
      'graphology-metrics/graph/clustering-coefficient: clustering coefficient is not implemented for mixed graphs.'
    );

  if (graph.order === 0) return 0;

  var total = 0;

  graph.forEachNode(function (node) {
    total += clusteringCoefficient(graph, node);
  });

  return total / graph.order;
};
