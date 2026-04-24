

export function buildGraph(validEdges) {
  const adjacency = new Map();
  const childToParent = new Map();
  const allNodes = new Set();
  const childSet = new Set();

  for (const edge of validEdges) {
    const [parent, child] = edge.split("->");

    allNodes.add(parent);
    allNodes.add(child);


    if (childToParent.has(child)) {
      continue;
    }

    childToParent.set(child, parent);
    childSet.add(child);

    if (!adjacency.has(parent)) {
      adjacency.set(parent, []);
    }
    adjacency.get(parent).push(child);
  }

  return { adjacency, childToParent, allNodes, childSet };
}


export function findComponents(adjacency, childToParent, allNodes) {
  const visited = new Set();
  const components = [];


  const undirected = new Map();
  for (const node of allNodes) {
    undirected.set(node, new Set());
  }
  for (const [parent, children] of adjacency) {
    for (const child of children) {
      undirected.get(parent).add(child);
      undirected.get(child).add(parent);
    }
  }

  for (const node of allNodes) {
    if (visited.has(node)) continue;

    const component = new Set();
    const queue = [node];
    visited.add(node);

    while (queue.length > 0) {
      const current = queue.shift();
      component.add(current);

      for (const neighbor of undirected.get(current) || []) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          queue.push(neighbor);
        }
      }
    }

    components.push(component);
  }

  return components;
}


export function detectCycle(component, adjacency) {
  const WHITE = 0, GRAY = 1, BLACK = 2;
  const color = new Map();

  for (const node of component) {
    color.set(node, WHITE);
  }

  function dfs(node) {
    color.set(node, GRAY);
    for (const child of adjacency.get(node) || []) {
      if (!component.has(child)) continue;
      if (color.get(child) === GRAY) return true;
      if (color.get(child) === WHITE && dfs(child)) return true;
    }
    color.set(node, BLACK);
    return false;
  }

  for (const node of component) {
    if (color.get(node) === WHITE) {
      if (dfs(node)) return true;
    }
  }

  return false;
}


export function findRoot(component, childSet) {
  const roots = [];

  for (const node of component) {
    if (!childSet.has(node)) {
      roots.push(node);
    }
  }

  if (roots.length > 0) {

    roots.sort();
    return roots[0];
  }


  return [...component].sort()[0];
}


export function buildTree(root, adjacency) {
  const tree = {};
  const children = adjacency.get(root) || [];

  const childObj = {};
  for (const child of children) {
    const subtree = buildTree(child, adjacency);
    Object.assign(childObj, subtree);
  }

  tree[root] = childObj;
  return tree;
}


export function calculateDepth(treeObj) {
  const keys = Object.keys(treeObj);
  if (keys.length === 0) return 0;

  let maxDepth = 0;
  for (const key of keys) {
    const childDepth = calculateDepth(treeObj[key]);
    maxDepth = Math.max(maxDepth, childDepth);
  }

  return 1 + maxDepth;
}


export function buildHierarchies(validEdges) {
  if (validEdges.length === 0) {
    return {
      hierarchies: [],
      summary: {
        total_trees: 0,
        total_cycles: 0,
        largest_tree_root: "",
      },
    };
  }

  const { adjacency, childToParent, allNodes, childSet } = buildGraph(validEdges);
  const components = findComponents(adjacency, childToParent, allNodes);

  const hierarchies = [];
  let totalTrees = 0;
  let totalCycles = 0;
  let largestTreeRoot = "";
  let largestTreeDepth = -1;


  const componentData = components.map((component) => {
    const root = findRoot(component, childSet);
    return { component, root };
  });
  componentData.sort((a, b) => a.root.localeCompare(b.root));

  for (const { component, root } of componentData) {
    const hasCycle = detectCycle(component, adjacency);

    if (hasCycle) {
      totalCycles++;
      hierarchies.push({
        root,
        tree: {},
        has_cycle: true,
      });
    } else {
      totalTrees++;
      const tree = buildTree(root, adjacency);
      const depth = calculateDepth(tree);

      hierarchies.push({
        root,
        tree,
        depth,
      });


      if (
        depth > largestTreeDepth ||
        (depth === largestTreeDepth && root < largestTreeRoot)
      ) {
        largestTreeDepth = depth;
        largestTreeRoot = root;
      }
    }
  }

  return {
    hierarchies,
    summary: {
      total_trees: totalTrees,
      total_cycles: totalCycles,
      largest_tree_root: largestTreeRoot,
    },
  };
}
