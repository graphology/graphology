/**
 * Graphology Force Layout Unit Tests
 * ===================================
 */
const assert = require('assert');
const Graph = require('graphology');
const randomLayout = require('graphology-layout/random');
const seedrandom = require('seedrandom');
const forceLayout = require('./');
const ForceSupervisor = require('./worker');

const rng = () => seedrandom('test');

describe('graphology-layout-force', function () {
  it('should throw if not given proper arguments.', function () {
    assert.throws(function () {
      forceLayout('test');
    });

    assert.throws(function () {
      forceLayout(new Graph());
    });

    assert.throws(function () {
      forceLayout(new Graph(), -45);
    });
  });

  it('should correctly compute a layout.', function () {
    const graph = new Graph();
    graph.mergeEdge(1, 2);
    graph.mergeEdge(1, 3);
    graph.mergeEdge(3, 1);
    graph.mergeEdge(3, 4);

    randomLayout.assign(graph, {rng: rng()});

    const positions = forceLayout(graph, 5);

    assert.notDeepStrictEqual(
      positions,
      graph.mapNodes((_, attr) => ({x: attr.x, y: attr.y}))
    );

    // console.log(positions);

    assert.deepStrictEqual(positions, {
      1: {x: 1.1219482482175678, y: 0.761968980751655},
      2: {x: 1.5668569046241632, y: 0.2362958661793019},
      3: {x: -0.2261150994411288, y: 0.40013848230763055},
      4: {x: 0.18940040279745846, y: -0.3176088516928669}
    });
  });

  it('should correctly assign a layout.', function () {
    const graph = new Graph();
    graph.mergeEdge(1, 2);
    graph.mergeEdge(1, 3);
    graph.mergeEdge(3, 1);
    graph.mergeEdge(3, 4);

    randomLayout.assign(graph, {rng: rng()});

    forceLayout.assign(graph, 5);

    assert.notDeepStrictEqual(
      graph.mapNodes((_, attr) => ({x: attr.x, y: attr.y})),
      {
        1: {x: 1.1219482482175678, y: 0.761968980751655},
        2: {x: 1.5668569046241632, y: 0.2362958661793019},
        3: {x: -0.2261150994411288, y: 0.40013848230763055},
        4: {x: 0.18940040279745846, y: -0.3176088516928669}
      }
    );
  });

  const settings = {
    attraction: 0.125,
    repulsion: 0,
    gravity: 0,
    inertia: 0,
    maxMove: 100
  };

  function pair(attributes = {}, options = {}) {
    const graph = new Graph(options);
    graph.addNode('a', {x: 0, y: 0});
    graph.addNode('b', {x: 2, y: 0});
    graph.addUndirectedEdgeWithKey('ab', 'a', 'b', attributes);
    return graph;
  }

  function expected(weight) {
    return {
      a: {x: 0.5 * weight, y: 0},
      b: {x: 2 - 0.5 * weight, y: 0}
    };
  }

  it('should keep the existing unweighted default even if an edge has a weight.', function () {
    const graph = pair({weight: 2});
    const options = {maxIterations: 1, settings};

    assert.deepStrictEqual(forceLayout(graph, options), expected(1));
    assert.deepStrictEqual(
      forceLayout(graph, {...options, getEdgeWeight: null}),
      expected(1)
    );
    assert.deepStrictEqual(
      forceLayout(graph, {...options, getEdgeWeight: 'weight'}),
      expected(2)
    );
    assert.deepStrictEqual(graph.getNodeAttributes('a'), {x: 0, y: 0});
    assert.deepStrictEqual(graph.getNodeAttributes('b'), {x: 2, y: 0});
    assert.strictEqual(graph.getEdgeAttribute('ab', 'weight'), 2);
  });

  it('should support a named attribute and a getter with the full edge entry.', function () {
    const graph = pair({weight: 8, strength: 2});
    const options = {maxIterations: 1, settings};
    let calls = 0;

    assert.deepStrictEqual(
      forceLayout(graph, {...options, getEdgeWeight: 'strength'}),
      expected(2)
    );
    const getEdgeWeight = (edge, attr, source, target, sa, ta, undirected) => {
      calls++;
      assert.strictEqual(edge, 'ab');
      assert.strictEqual(source, 'a');
      assert.strictEqual(target, 'b');
      assert.strictEqual(undirected, true);
      assert.strictEqual(attr, graph.getEdgeAttributes(edge));
      assert.strictEqual(sa, graph.getNodeAttributes(source));
      assert.strictEqual(ta, graph.getNodeAttributes(target));
      return attr.strength;
    };
    assert.strictEqual(
      forceLayout.assign(graph, {...options, getEdgeWeight}),
      undefined
    );
    assert.strictEqual(calls, 1);
    assert.deepStrictEqual(graph.getNodeAttributes('a'), expected(2).a);
    assert.deepStrictEqual(graph.getNodeAttributes('b'), expected(2).b);
    assert.deepStrictEqual(graph.getEdgeAttributes('ab'), {
      weight: 8,
      strength: 2
    });
  });

  it('should preserve finite signed weights and fall back to one for invalid weights.', function () {
    const options = {maxIterations: 1, settings, getEdgeWeight: 'weight'};
    for (const weight of [0, 0.5, 1, 2, -1, -2]) {
      assert.deepStrictEqual(
        forceLayout(pair({weight}), options),
        expected(weight)
      );
    }
    for (const weight of [undefined, '2', NaN, Infinity, -Infinity]) {
      assert.deepStrictEqual(forceLayout(pair({weight}), options), expected(1));
    }
    assert.deepStrictEqual(forceLayout(pair(), options), expected(1));
    assert.deepStrictEqual(
      forceLayout(pair(), {...options, getEdgeWeight: () => Infinity}),
      expected(1)
    );
  });

  it('should apply weighted attraction to directed and parallel edges.', function () {
    const options = {maxIterations: 1, settings, getEdgeWeight: 'weight'};
    const graph = new Graph({multi: true});
    graph.addNode('a', {x: 0, y: 0});
    graph.addNode('b', {x: 2, y: 0});
    graph.addDirectedEdgeWithKey('forward', 'a', 'b', {weight: 0.5});
    graph.addDirectedEdgeWithKey('backward', 'b', 'a', {weight: 0.25});
    graph.addUndirectedEdgeWithKey('parallel', 'a', 'b', {weight: 0.25});
    assert.deepStrictEqual(forceLayout(graph, options), expected(1));
  });

  it('should read weights only on eligible edges when attraction is enabled.', function () {
    const graph = pair({weight: 2});
    graph.addNode('c', {x: 4, y: 0});
    graph.addNode('d', {x: 6, y: 0});
    graph.addUndirectedEdgeWithKey('skip-node', 'a', 'c', {weight: 3});
    graph.addUndirectedEdgeWithKey('skip-edge', 'a', 'd', {weight: 3});
    graph.addUndirectedEdgeWithKey('loop', 'a', 'a', {weight: 3});
    const calls = [];
    const options = {
      maxIterations: 1,
      settings,
      shouldSkipNode: node => node === 'c',
      shouldSkipEdge: edge => edge === 'skip-edge',
      getEdgeWeight: (edge, attr) => {
        calls.push(edge);
        return attr.weight;
      }
    };
    assert.deepStrictEqual(forceLayout(graph, options), {
      ...expected(2),
      d: {x: 6, y: 0}
    });
    assert.deepStrictEqual(calls, ['ab']);
    calls.length = 0;
    forceLayout(graph, {...options, settings: {...settings, attraction: 0}});
    assert.deepStrictEqual(calls, []);
  });

  it('should preserve fixed nodes, maxMove and inertia with edge weights.', function () {
    const graph = pair({weight: 2});
    graph.setNodeAttribute('a', 'fixed', true);
    assert.deepStrictEqual(
      forceLayout(graph, {
        maxIterations: 1,
        getEdgeWeight: 'weight',
        settings: {...settings, maxMove: 0.25}
      }),
      {a: {x: 0, y: 0}, b: {x: 1.75, y: 0}}
    );

    let calls = 0;
    assert.deepStrictEqual(
      forceLayout(pair(), {
        maxIterations: 2,
        settings: {...settings, inertia: 0.5},
        getEdgeWeight: () => ++calls
      }),
      {a: {x: 1.25, y: 0}, b: {x: 0.75, y: 0}}
    );
    assert.strictEqual(calls, 2);
  });

  it('should read changed edge weights on subsequent supervisor frames.', function () {
    const graph = pair({weight: 1});
    const frames = new Map();
    let nextFrame = 0;
    const originalWindow = Object.getOwnPropertyDescriptor(global, 'window');
    Object.defineProperty(global, 'window', {
      configurable: true,
      value: {
        requestAnimationFrame(callback) {
          const id = ++nextFrame;
          frames.set(id, callback);
          return id;
        },
        cancelAnimationFrame(id) {
          frames.delete(id);
        }
      }
    });
    const supervisor = new ForceSupervisor(graph, {
      settings,
      getEdgeWeight: 'weight'
    });
    try {
      supervisor.start();
      assert.strictEqual(supervisor.isRunning(), true);
      assert.deepStrictEqual(graph.getNodeAttributes('a'), expected(1).a);
      assert.deepStrictEqual(graph.getNodeAttributes('b'), expected(1).b);
      assert.strictEqual(frames.size, 1);

      graph.setEdgeAttribute('ab', 'weight', 2);
      const [id, frame] = frames.entries().next().value;
      frames.delete(id);
      frame();
      assert.deepStrictEqual(graph.getNodeAttributes('a'), {x: 0.75, y: 0});
      assert.deepStrictEqual(graph.getNodeAttributes('b'), {x: 1.25, y: 0});
      assert.strictEqual(frames.size, 1);

      supervisor.stop();
      assert.strictEqual(supervisor.isRunning(), false);
      assert.strictEqual(frames.size, 0);
    } finally {
      supervisor.kill();
      if (originalWindow)
        Object.defineProperty(global, 'window', originalWindow);
      else delete global.window;
    }
  });
});
