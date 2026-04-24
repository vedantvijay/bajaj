
const VALID_EDGE_REGEX = /^[A-Z]->[A-Z]$/;


export function parseEntries(data) {
  const validEdges = [];
  const invalidEntries = [];
  const duplicateEdges = [];

  const seenEdges = new Set();
  const reportedDuplicates = new Set();

  for (const rawEntry of data) {
    const entry = typeof rawEntry === "string" ? rawEntry.trim() : String(rawEntry).trim();

    if (!VALID_EDGE_REGEX.test(entry)) {
      invalidEntries.push(rawEntry);
      continue;
    }

    const [parent, child] = entry.split("->");
    if (parent === child) {
      invalidEntries.push(rawEntry);
      continue;
    }

    if (seenEdges.has(entry)) {
      if (!reportedDuplicates.has(entry)) {
        duplicateEdges.push(entry);
        reportedDuplicates.add(entry);
      }
      continue;
    }

    seenEdges.add(entry);
    validEdges.push(entry);
  }

  return { validEdges, invalidEntries, duplicateEdges };
}
