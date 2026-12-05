/**
 * Graphology Clustering Coefficient Unit Tests
 * ============================================
 */
var assert = require('chai').assert;
var Graph = require('graphology');
var complete = require('graphology-generators/classic/complete');
var clustering = require('../../node/clustering-coefficient.js');

var UndirectedGraph = Graph.UndirectedGraph;
var DirectedGraph = Graph.DirectedGraph;
var MultiGraph = Graph.MultiGraph;
var MultiUndirectedGraph = Graph.MultiUndirectedGraph;
var MultiDirectedGraph = Graph.MultiDirectedGraph;

describe('clustering coefficient', function () {
  it('should throw if the graph is invalid.', function () {
    assert.throws(function () {
      clustering.clusteringCoefficient(null, 'node');
    });
  });

  it('should throw if the node does not exist in the graph.', function () {
    var graph = new UndirectedGraph();
    graph.addNode('node');

    assert.throws(function () {
      clustering.clusteringCoefficient(graph, 'other');
    });
  });

  it('should return 0 for an isolated node.', function () {
    var graph = new UndirectedGraph();
    graph.addNode('node');

    assert.strictEqual(clustering.clusteringCoefficient(graph, 'node'), 0);
  });

  it('should return 0 for a node with a single neighbor.', function () {
    var graph = new UndirectedGraph();
    graph.mergeEdge('a', 'b');

    assert.strictEqual(clustering.clusteringCoefficient(graph, 'a'), 0);
  });

  it('should return 0 when the neighbors of the node are not connected.', function () {
    var graph = new UndirectedGraph();
    graph.mergeEdge('a', 'b');
    graph.mergeEdge('b', 'c');

    assert.strictEqual(clustering.clusteringCoefficient(graph, 'b'), 0);
  });

  it('should return 0 for the nodes of a cycle of length 4.', function () {
    var graph = new UndirectedGraph();
    graph.mergeEdge('a', 'b');
    graph.mergeEdge('b', 'c');
    graph.mergeEdge('c', 'd');
    graph.mergeEdge('d', 'a');

    assert.strictEqual(clustering.clusteringCoefficient(graph, 'a'), 0);
  });

  it('should return 0 for the center of a star.', function () {
    var graph = new UndirectedGraph();
    graph.mergeEdge('center', 'a');
    graph.mergeEdge('center', 'b');
    graph.mergeEdge('center', 'c');

    assert.strictEqual(clustering.clusteringCoefficient(graph, 'center'), 0);
  });

  it('should return 1/3 for a node whose three neighbors share a single edge.', function () {
    var graph = new UndirectedGraph();
    graph.mergeEdge('n', 'a');
    graph.mergeEdge('n', 'b');
    graph.mergeEdge('n', 'c');
    graph.mergeEdge('a', 'b');

    assert.strictEqual(clustering.clusteringCoefficient(graph, 'n'), 1 / 3);
  });

  it('should return 1 for a node whose neighbors form a triangle.', function () {
    var graph = complete(UndirectedGraph, 4);

    assert.strictEqual(clustering.clusteringCoefficient(graph, 0), 1);
  });

  it('should count every triangle the node belongs to.', function () {
    var graph = new UndirectedGraph();
    graph.mergeEdge('n', 'a');
    graph.mergeEdge('n', 'b');
    graph.mergeEdge('n', 'd');
    graph.mergeEdge('n', 'e');
    graph.mergeEdge('a', 'b');
    graph.mergeEdge('d', 'e');

    assert.strictEqual(clustering.clusteringCoefficient(graph, 'n'), 1 / 3);
  });

  it('should use the directed formula for a directed cycle.', function () {
    var graph = new DirectedGraph();
    graph.mergeEdge('a', 'b');
    graph.mergeEdge('b', 'c');
    graph.mergeEdge('c', 'a');

    assert.strictEqual(clustering.clusteringCoefficient(graph, 'b'), 0.5);
  });

  it('should return 1 for a reciprocal directed triangle.', function () {
    var graph = new DirectedGraph();
    graph.mergeEdge('a', 'b');
    graph.mergeEdge('b', 'a');
    graph.mergeEdge('b', 'c');
    graph.mergeEdge('c', 'b');
    graph.mergeEdge('c', 'a');
    graph.mergeEdge('a', 'c');

    assert.strictEqual(clustering.clusteringCoefficient(graph, 'b'), 1);
  });

  it('should return 0 when directed neighbors are not connected either way.', function () {
    var graph = new DirectedGraph();
    graph.mergeEdge('a', 'b');
    graph.mergeEdge('b', 'a');
    graph.mergeEdge('c', 'b');
    graph.mergeEdge('b', 'c');

    assert.strictEqual(clustering.clusteringCoefficient(graph, 'b'), 0);
  });

  it('should ignore duplicate edges in a multigraph.', function () {
    var graph = new MultiUndirectedGraph();
    graph.addNode('a');
    graph.addNode('b');
    graph.addNode('c');
    graph.addUndirectedEdge('a', 'b');
    graph.addUndirectedEdge('a', 'b');
    graph.addUndirectedEdge('b', 'c');
    graph.addUndirectedEdge('b', 'c');
    graph.addUndirectedEdge('c', 'a');
    graph.addUndirectedEdge('c', 'a');

    assert.strictEqual(clustering.clusteringCoefficient(graph, 'a'), 1);
  });

  it('should ignore self-loops in a directed graph.', function () {
    var graph = new DirectedGraph();
    graph.mergeEdge('a', 'b');
    graph.mergeEdge('b', 'c');
    graph.mergeEdge('c', 'a');
    graph.mergeEdge('b', 'b');

    assert.strictEqual(clustering.clusteringCoefficient(graph, 'b'), 0.5);
  });

  it('should ignore duplicate edges in a directed multigraph.', function () {
    var graph = new MultiDirectedGraph();
    graph.addNode('a');
    graph.addNode('b');
    graph.addNode('c');
    graph.addEdge('a', 'b');
    graph.addEdge('a', 'b');
    graph.addEdge('b', 'c');
    graph.addEdge('b', 'c');
    graph.addEdge('c', 'a');
    graph.addEdge('c', 'a');

    assert.strictEqual(clustering.clusteringCoefficient(graph, 'b'), 0.5);
  });

  it('should throw if the graph is mixed.', function () {
    var graph = new MultiGraph();
    graph.addNode('a');

    assert.throws(function () {
      clustering.clusteringCoefficient(graph, 'a');
    });
  });

  it('should ignore self-loops.', function () {
    var graph = new UndirectedGraph();
    graph.addNode('a');
    graph.addUndirectedEdge('a', 'a');
    graph.mergeEdge('a', 'b');

    assert.strictEqual(clustering.clusteringCoefficient(graph, 'a'), 0);
  });

  it('should return a coefficient for every node.', function () {
    var graph = new UndirectedGraph();
    graph.mergeEdge('a', 'b');
    graph.mergeEdge('b', 'c');
    graph.mergeEdge('c', 'a');
    graph.addNode('d');

    assert.deepStrictEqual(clustering.clusteringCoefficients(graph), {
      a: 1,
      b: 1,
      c: 1,
      d: 0
    });
  });

  it('should return directed coefficients for every node.', function () {
    var graph = new DirectedGraph();
    graph.mergeEdge('a', 'b');
    graph.mergeEdge('b', 'c');
    graph.mergeEdge('c', 'a');

    assert.deepStrictEqual(clustering.clusteringCoefficients(graph), {
      a: 0.5,
      b: 0.5,
      c: 0.5
    });
  });

  it('should throw when computing every coefficient of an invalid graph.', function () {
    assert.throws(function () {
      clustering.clusteringCoefficients(null);
    });
  });

  it('should throw when computing every coefficient of a mixed graph.', function () {
    var graph = new MultiGraph();
    graph.addNode('a');

    assert.throws(function () {
      clustering.clusteringCoefficients(graph);
    });
  });
});
