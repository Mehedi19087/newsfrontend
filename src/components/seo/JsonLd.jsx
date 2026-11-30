/**
 * Renders safe, valid schema.org JSON-LD structured data for Google Rich Results,
 * Google News Top Stories, Google Discover, and Knowledge Graph E-E-A-T signals.
 */
export default function JsonLd({ data }) {
  if (!data) return null;
  const safeJson = JSON.stringify(data).replace(/</g, "\\u003c");
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJson }}
    />
  );
}
