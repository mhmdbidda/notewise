type TextChunk = {
  content: string;
  page: number | null;
  score: number;
  order: number;
};

const stopWords = new Set([
  "about", "does", "from", "have", "help", "into", "please", "tell", "that", "the",
  "this", "what", "when", "where", "which", "who", "with", "would",
]);

export function formatPageText(pages: string[]): string {
  return pages
    .map((content, index) => {
      const clean = content.trim();
      return clean ? `[Page ${index + 1}]\n${clean}` : "";
    })
    .filter(Boolean)
    .join("\n\n");
}

export function hasPageMarkers(text: string): boolean {
  return /^\[Page \d+\]$/m.test(text);
}

export function retrieveRelevantText(
  text: string,
  question: string,
  maxChunkLength = 1800,
  resultLimit = 4,
): string {
  const terms = [...new Set(
    (question.toLowerCase().match(/[a-z0-9]{3,}/g) || [])
      .filter((term) => !stopWords.has(term)),
  )];
  if (!terms.length) return "";

  const sections = hasPageMarkers(text)
    ? text.split(/(?=^\[Page \d+\]$)/m)
    : [text];
  const chunks: TextChunk[] = [];

  sections.forEach((section) => {
    const header = section.match(/^\[Page (\d+)\]\s*/);
    const page = header ? Number(header[1]) : null;
    const content = header ? section.slice(header[0].length).trim() : section.trim();

    for (let start = 0; start < content.length; start += maxChunkLength) {
      const chunk = content.slice(start, start + maxChunkLength).trim();
      if (!chunk) continue;
      const normalized = chunk.toLowerCase();
      const score = terms.reduce((total, term) => total + (normalized.includes(term) ? 1 : 0), 0);
      if (score) {
        chunks.push({
          content: page === null ? chunk : `[Page ${page}]\n${chunk}`,
          page,
          score,
          order: chunks.length,
        });
      }
    }
  });

  return chunks
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, resultLimit)
    .map(({ content }) => content)
    .join("\n\n");
}
