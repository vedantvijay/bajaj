import "./globals.css";

export const metadata = {
  title: "Bajaj HierarchyQL — Node Relationship Analyzer",
  description:
    "A powerful REST API and visual interface for processing hierarchical node relationships, detecting cycles, and building tree structures. SRM Full Stack Engineering Challenge.",
  keywords: ["hierarchy", "tree", "graph", "node", "API", "Bajaj", "SRM"],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
