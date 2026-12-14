import Graph, {Attributes} from 'graphology-types';

type SubGraphEdgesFilter<
  NodeAttributes extends Attributes = Attributes,
  EdgeAttributes extends Attributes = Attributes
> = (
  key: string,
  attributes: EdgeAttributes,
  source: string,
  target: string,
  sourceAttributes: NodeAttributes,
  targetAttributes: NodeAttributes,
  undirected: boolean
) => boolean;

type SubGraphEdges<
  NodeAttributes extends Attributes = Attributes,
  EdgeAttributes extends Attributes = Attributes
> =
  | Array<string>
  | Set<string>
  | SubGraphEdgesFilter<NodeAttributes, EdgeAttributes>;

export default function subgraphEdges<
  NodeAttributes extends Attributes = Attributes,
  EdgeAttributes extends Attributes = Attributes,
  GraphAttributes extends Attributes = Attributes
>(
  graph: Graph<NodeAttributes, EdgeAttributes, GraphAttributes>,
  edges: SubGraphEdges<NodeAttributes, EdgeAttributes>
): Graph<NodeAttributes, EdgeAttributes, GraphAttributes>;
