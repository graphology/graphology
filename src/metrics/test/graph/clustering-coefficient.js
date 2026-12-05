/**
 * Graphology Average Clustering Coefficient Unit Tests
 * ====================================================
 */
var assert = require('chai').assert;
var Graph = require('graphology');
var complete = require('graphology-generators/classic/complete');
var averageClusteringCoefficient = require('../../graph/clustering-coefficient.js');

var UndirectedGraph = Graph.UndirectedGraph;
var DirectedGraph = Graph.DirectedGraph;

describe('average clustering coefficient', function () {
  it('should throw if the graph is invalid.', function () {
    assert.throws(function () {
      averageClusteringCoefficient(null);
    });
  });

  it('should return 0 for an empty graph.', function () {
    assert.strictEqual(averageClusteringCoefficient(new UndirectedGraph()), 0);
  });

  it('should return 0 for a graph without triangles.', function () {
    var graph = new UndirectedGraph();
    graph.mergeEdge('a', 'b');
    graph.mergeEdge('b', 'c');

    assert.strictEqual(averageClusteringCoefficient(graph), 0);
  });

  it('should return 1 for a complete graph.', function () {
    var graph = complete(UndirectedGraph, 4);

    assert.strictEqual(averageClusteringCoefficient(graph), 1);
  });

  it('should count isolated nodes as 0.', function () {
    var graph = new UndirectedGraph();
    graph.mergeEdge('a', 'b');
    graph.mergeEdge('b', 'c');
    graph.mergeEdge('c', 'a');
    graph.addNode('d');

    assert.strictEqual(averageClusteringCoefficient(graph), 0.75);
  });

  it('should use the directed formula for a directed cycle.', function () {
    var graph = new DirectedGraph();
    graph.mergeEdge('a', 'b');
    graph.mergeEdge('b', 'c');
    graph.mergeEdge('c', 'a');

    assert.strictEqual(averageClusteringCoefficient(graph), 0.5);
  });

  it('should count parallel edges once in a multigraph.', function () {
    var graph = new Graph.MultiUndirectedGraph();
    graph.addNode('a');
    graph.addNode('b');
    graph.addNode('c');
    graph.addEdge('a', 'b');
    graph.addEdge('a', 'b');
    graph.addEdge('b', 'c');
    graph.addEdge('b', 'c');
    graph.addEdge('c', 'a');
    graph.addEdge('c', 'a');

    assert.strictEqual(averageClusteringCoefficient(graph), 1);
  });

  it('should throw if the graph is mixed.', function () {
    var graph = new Graph.MultiGraph();
    graph.addNode('a');

    assert.throws(function () {
      averageClusteringCoefficient(graph);
    });
  });
});
