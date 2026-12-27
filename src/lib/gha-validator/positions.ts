/**
 * Source lines from the YAML parser itself. A text search cannot tell two equal
 * keys apart, or find one in flow style; js-yaml's `listener` can, because it
 * reports every node when it opens and when it closes.
 */
import type { EventType, State } from 'js-yaml';

/** Lines are 1-based; undefined when the parser gave no position. */
export interface Positions {
  keyLine(map: object, key: string): number | undefined;
  itemLine(list: object, index: number): number | undefined;
  /** First and last line of a key with its value, or of a list item. */
  range(parent: object, key: string | number): [number, number] | undefined;
}

interface Node {
  line: number;
  end: number;
  value: unknown;
  /** Of a list its items; of a map key, value, key, value … */
  children: Node[];
  /** Key → place in `children`, made on first use. */
  keys?: Map<string, number>;
}

export function trackPositions(): {
  /** Give this to `yaml.load`. It must never throw: that would turn a good file into a parse error. */
  listener: (event: EventType, state: State) => void;
  positions: Positions;
} {
  const open: Node[] = [];
  const nodes = new WeakMap<object, Node>();

  const listener = (event: EventType, state: State): void => {
    // `line` (0-based) and `result` are missing from the published State type.
    const { line, result } = state as unknown as { line: number; result: unknown };
    if (event === 'open') {
      const node: Node = { line: line + 1, end: line + 1, value: undefined, children: [] };
      open.at(-1)?.children.push(node);
      open.push(node);
      return;
    }
    const node = open.pop();
    if (!node) return;
    node.end = line + 1;
    node.value = result;
    // An alias closes with the same object again; the first place is the real one.
    if (typeof result === 'object' && result !== null && !nodes.has(result)) nodes.set(result, node);
  };

  const find = (parent: object, key: string | number): [first: Node, last: Node] | undefined => {
    const node = nodes.get(parent);
    if (!node) return undefined;
    if (typeof key === 'number') {
      const item = node.children[key];
      return item && [item, item];
    }
    if (!node.keys) {
      node.keys = new Map();
      for (let i = 0; i < node.children.length; i += 2) {
        const name = node.children[i].value;
        // A map as a key (`? {a: 1}`) has no name anybody can ask for.
        if (typeof name === 'object' && name !== null) continue;
        if (!node.keys.has(String(name))) node.keys.set(String(name), i);
      }
    }
    const at = node.keys.get(key);
    if (at === undefined) return undefined;
    return [node.children[at], node.children[at + 1] ?? node.children[at]];
  };

  return {
    listener,
    positions: {
      keyLine: (map, key) => find(map, key)?.[0].line,
      itemLine: (list, index) => find(list, index)?.[0].line,
      range: (parent, key) => {
        const found = find(parent, key);
        return found && [found[0].line, found[1].end];
      },
    },
  };
}
