# HierarchyQL — Bajaj Finserv Full Stack Challenge

A full-stack web application built with Next.js that processes strings of hierarchical node relationships, constructs complex graph structures, detects cycles, and visualizes the results.

## 🚀 Features

- **REST API (`POST /api/bfhl`)**: A robust backend endpoint that strictly adheres to the challenge rules for parsing and constructing directed graphs.
- **Cycle Detection**: Utilizes Depth-First Search (DFS) node coloring to detect cyclic dependencies and isolated pure cycles.
- **Conflict Resolution**: Implements a strict "first-parent-wins" policy for multi-parent dependency diamonds.
- **Tree Visualization**: A premium, minimalist frontend built in React that visually renders complex nested trees and displays analytical summaries.
- **Input Flexibility**: The frontend UI intelligently parses raw comma-separated lists, JSON arrays, or strict JSON payloads, giving users maximum flexibility while testing.

---

## 🛠️ Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Frontend**: React, Vanilla CSS (Custom Design System)
- **Backend API**: Next.js Route Handlers (Node.js)
- **Deployment Strategy**: Optimized for Vercel Serverless Functions

---

## ⚙️ Core Logic Rules Implemented

The API processes arrays of edges (e.g., `["A->B", "C->D"]`) and applies the following strict rules:

1. **Validation**: Edges must strictly match the format `UppercaseLetter->UppercaseLetter`. Self-loops (`A->A`) and malformed strings (`hello`) are rejected.
2. **First-Parent-Wins**: If a node already has a parent, subsequent attempts to assign it a new parent are silently discarded.
3. **Cycle Handling**: If any cycle is detected within a connected component (even a small cycle inside a larger tree), the entire component is marked as cyclic (`has_cycle: true`) and no tree is generated.
4. **Pure Cycles**: For isolated cycles with no distinct root, the lexicographically smallest node is assigned as the root.
5. **Depth Calculation**: For valid trees, the depth is calculated as the total number of nodes on the longest path from the root to the furthest leaf.

---

## 🌐 API Reference

### `POST /api/bfhl`

**Request Body Format:**
```json
{
  "data": [
    "A->B", "A->C", "B->D", "C->E", "E->F",
    "X->Y", "Y->Z", "Z->X",
    "P->Q", "Q->R",
    "G->H", "G->H", "G->I",
    "hello", "1->2", "A->"
  ]
}
```

**Success Response (200 OK):**
```json
{
  "user_id": "vedantvijaysingh_19102005",
  "email_id": "vs3696@srmist.edu.in",
  "college_roll_number": "RA2311043010105",
  "hierarchies": [
    {
      "root": "A",
      "tree": {
        "A": {
          "B": { "D": {} },
          "C": { "E": { "F": {} } }
        }
      },
      "depth": 4
    },
    {
      "root": "X",
      "tree": {},
      "has_cycle": true
    }
    // ...other components
  ],
  "invalid_entries": ["hello", "1->2", "A->"],
  "duplicate_edges": ["G->H"],
  "summary": {
    "total_trees": 3,
    "total_cycles": 1,
    "largest_tree_root": "A"
  }
}
```

---

## 💻 Local Development

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/vedantvijay/bajaj.git
   cd bajaj
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser to interact with the UI.

---

## 🚀 Deployment

This application is ready to be deployed to Vercel with zero configuration.

1. Push the code to a GitHub repository.
2. Log into [Vercel](https://vercel.com).
3. Import the repository and click "Deploy" (Next.js preset).
4. The API will instantly be available at `https://[YOUR-VERCEL-DOMAIN]/api/bfhl`.

_Note: CORS is fully configured on the `/api/bfhl` endpoint (`Access-Control-Allow-Origin: *`) to ensure the automated challenge evaluators can securely ping the endpoint from any domain._
