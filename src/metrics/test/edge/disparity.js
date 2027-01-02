/**
 * Graphology Edge Disparity Unit Tests
 * =====================================
 */
var assert = require('assert');
var Graph = require('graphology');
var complete = require('graphology-generators/classic/complete');
var disparity = require('../../edge/disparity');

var DirectedGraph = Graph.DirectedGraph;
var UndirectedGraph = Graph.UndirectedGraph;

describe('disparity', function () {
  it('should throw when given an invalid graph.', function () {
    assert.throws(function () {
      disparity(null);
    });
  });

  it('should return a constant result if all weights are the same.', function () {
    var graph = complete(UndirectedGraph, 4);

    var disparities = disparity(graph);

    assert.strictEqual(
      Object.keys(disparities).every(function (k, i, a) {
        if (i === 0) return true;
        return disparities[a[i]] === disparities[a[i - 1]];
      }),
      true
    );
  });

  it('should return the correct result.', function () {
    var graph = complete(UndirectedGraph, 5);

    graph.addNode(10);

    graph.dropEdge(0, 4);
    graph.dropEdge(1, 2);
    graph.dropEdge(2, 3);
    graph.dropEdge(3, 4);

    graph.updateEachEdgeAttributes(function (edge, attr, source) {
      attr.weight = source === '0' ? 25 : 1;

      return attr;
    });

    var disparities = disparity(graph);

    var indexed = {};

    for (var e in disparities)
      indexed[graph.extremities(e).join(',')] = disparities[e];

    assert.deepStrictEqual(indexed, {
      '0,1': 0.0054869684499314125,
      '0,2': 0.038461538461538436,
      '0,3': 0.038461538461538436,
      '1,3': 0.9272976680384089,
      '1,4': 0.5,
      '2,4': 0.5
    });
  });

  it('should use the outgoing and incoming weights and degrees of directed edges.', function () {
    var graph = new DirectedGraph();

    graph.mergeDirectedEdgeWithKey('ab', 'a', 'b', {weight: 3});
    graph.mergeDirectedEdge('a', 'c', {weight: 9});
    graph.mergeDirectedEdge('d', 'b', {weight: 1});
    graph.mergeDirectedEdge('e', 'b', {weight: 2});

    // The two endpoint scores are 3/4 and (1 - 3/6)^2.
    assert.strictEqual(disparity(graph).ab, 0.25);

    graph.mergeDirectedEdge('f', 'a', {weight: 100});
    graph.mergeDirectedEdge('b', 'g', {weight: 100});

    // Oppositely directed edges must not affect this score.
    assert.strictEqual(disparity(graph).ab, 0.25);
  });

  it('should infer direction when a mixed graph contains only directed edges.', function () {
    var graph = new Graph();

    graph.mergeDirectedEdgeWithKey('ab', 'a', 'b', {weight: 3});
    graph.mergeDirectedEdge('a', 'c', {weight: 1});
    graph.mergeDirectedEdge('d', 'b', {weight: 1});
    graph.mergeDirectedEdge('d', 'a', {weight: 100});
    graph.mergeDirectedEdge('b', 'e', {weight: 100});

    assert.strictEqual(disparity(graph).ab, 0.25);
  });

  it('should use the other endpoint when one directional degree is one.', function () {
    var graph = new DirectedGraph();

    graph.mergeDirectedEdgeWithKey('ab', 'a', 'b', {weight: 1});
    graph.mergeDirectedEdge('x', 'a', {weight: 100});
    graph.mergeDirectedEdge('d', 'b', {weight: 3});
    graph.mergeDirectedEdge('b', 'y', {weight: 100});

    assert.strictEqual(disparity(graph).ab, 0.75);

    graph = new DirectedGraph();

    graph.mergeDirectedEdgeWithKey('ab', 'a', 'b', {weight: 1});
    graph.mergeDirectedEdge('a', 'c', {weight: 3});
    graph.mergeDirectedEdge('x', 'a', {weight: 100});
    graph.mergeDirectedEdge('b', 'y', {weight: 100});

    assert.strictEqual(disparity(graph).ab, 0.75);
  });

  it('should retain the neutral score when both directional degrees are one.', function () {
    var graph = new DirectedGraph();

    graph.mergeDirectedEdgeWithKey('ab', 'a', 'b', {weight: 1});
    graph.mergeDirectedEdge('x', 'a', {weight: 10});
    graph.mergeDirectedEdge('b', 'y', {weight: 20});

    assert.strictEqual(disparity(graph).ab, 1);
  });

  it('should count a directed self-loop once for each direction.', function () {
    var graph = new DirectedGraph();

    graph.mergeDirectedEdgeWithKey('loop', 'a', 'a', {weight: 2});
    graph.mergeDirectedEdgeWithKey('ab', 'a', 'b', {weight: 1});
    graph.mergeDirectedEdgeWithKey('ca', 'c', 'a', {weight: 1});

    assert.deepStrictEqual(disparity(graph), {
      loop: 1 - 2 / 3,
      ab: 1 - 1 / 3,
      ca: 1 - 1 / 3
    });
  });

  it('should support custom edge weights and assignment for directed graphs.', function () {
    var graph = new DirectedGraph();

    graph.mergeDirectedEdgeWithKey('ab', 'a', 'b', {importance: 1});
    graph.mergeDirectedEdge('a', 'c', {importance: 3});
    graph.mergeDirectedEdge('x', 'a', {importance: 100});
    graph.mergeDirectedEdge('b', 'y', {importance: 100});

    var disparities = disparity(graph, {getEdgeWeight: 'importance'});

    assert.strictEqual(disparities.ab, 0.75);

    disparity.assign(graph, {
      getEdgeWeight: function (edge, attr) {
        return attr.importance;
      },
      edgeDisparityAttribute: 'score'
    });

    graph.forEachEdge(function (edge, attr) {
      assert.strictEqual(attr.score, disparities[edge]);
    });
  });
});
