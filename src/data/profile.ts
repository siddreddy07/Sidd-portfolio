// Source: the resume linked from the site (SITE.resume). Feeds search metadata, structured data and llms.txt.
// The phone number is deliberately left out: it would end up in public search data.

export const PROFILE = {
  // Spellings people may search for, including the GitHub handle.
  alternateNames: ["Siddharth Reddy", "N. Siddharth Reddy", "Siddharth Reddy N", "siddreddy07"],
  city: "Visakhapatnam",
  region: "Andhra Pradesh",
  country: "IN",
  summary:
    "Full stack developer who builds and ships complete products, mostly with Node.js, React and Next.js on PostgreSQL and MongoDB. Most recent work is in AI: agents that take real actions, chat that answers from a company's own documents, and voice apps for small shops.",
  focus: ["AI agents", "RAG", "Browser automation", "Developer tools", "Backend systems"],
  education: {
    school: "Andhra University College of Engineering",
    schoolUrl: "https://www.andhrauniversity.edu.in/",
    degree: "B.Tech in Computer Science and Engineering",
    start: "2021-12",
    end: "2025-04",
    grade: "CGPA 7.99 / 10.0",
  },
  // Full company names where experience.json uses a short one.
  companyNames: { TEN: "The Entrepreneurship Network (TEN)" } as Record<string, string>,
  npmPackages: ["shipshot", "dbsmash", "@bsdk/ui", "@bsdk/server", "@bsdk/cli"],
  // Internship dates as ISO months, keyed by company name in experience.json.
  roleDates: {
    TEN: { start: "2025-01", end: "2025-05" },
    "reaidy.io": { start: "2024-08", end: "2024-10" },
  } as Record<string, { start: string; end: string }>,
  // Resume projects without a page on the site.
  extraProjects: [
    {
      name: "SIFT — Multimodal AI Search",
      tags: ["LlamaIndex", "LlamaParse", "Cohere Embeddings", "Pinecone", "Node.js"],
      desc: "Multimodal RAG pipeline that ingests PDFs, images and web content and answers questions from retrieved context, with parsing, chunking, embeddings, vector indexing and metadata-aware retrieval with source traceability.",
    },
  ],
};
