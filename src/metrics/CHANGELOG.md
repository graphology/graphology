# Changelog

## 2.4.3 (provisional)

- Adding `node/clusteringCoefficient`, `node/clusteringCoefficients` and `graph/averageClusteringCoefficient`.
- Fixing `centrality/pagerank` with 0 weights.

## 2.4.2

- Fixing `centrality/hits` convergence issues.

## 2.4.1

- Fixing inconsistency between dense & sparse modularity.

## 2.4.0

- Adding `node/clusteringAmbiguity`.
- Adding `edge/chiSquare`.
- Adding `edge/gSquare`.

## 2.3.1

- Adding explicit dependency on `graphology-indices`.

## 2.3.0

- Adding `connectedCloseness`.

## 2.2.0

- Adding `edgeBetweennessCentrality`.
- Improving `disparity` performance.

## 2.1.0

- Adding edge `disparity` metric.

## 2.0.0

- Changing folder organization.
- Adding `simmelianStrength`.
- Adding `simpleSize`.
- Changing output attribute & getters paradigm.
- Improving `weightedSize`.
- Improving performance of `diameter`.
- Dropping `modalities`.

## 1.18.2

- Upgrading `graphology-indice`.

## 1.18.1

- Multi/mixed graphs support for pagerank & eigenvector centrality.

## 1.18.0

- Adding closeness centrality.

## 1.17.0

- Adding eigenvector centrality.
- Improving `pagerank` performance.

## 1.16.1

- Dropping lodash.

## 1.16.0

- Moving `graphology-hits` & `graphology-pagerank` under `centrality`.
