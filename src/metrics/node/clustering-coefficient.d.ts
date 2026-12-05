import Graph from 'graphology-types';

export function clusteringCoefficient(graph: Graph, node: any): number;

export function clusteringCoefficients(graph: Graph): {[node: string]: number};
