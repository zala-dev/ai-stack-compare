import fs from 'fs';
import path from 'path';
import Link from 'next/link';

// Read all JSON files from the data directory
async function getComparisons() {
  const dataDir = path.join(process.cwd(), 'src/data/comparisons');
  
  // Return empty array if directory doesn't exist yet
  if (!fs.existsSync(dataDir)) {
    return [];
  }

  const files = fs.readdirSync(dataDir).filter(file => file.endsWith('.json'));
  
  return files.map(file => {
    const filePath = path.join(dataDir, file);
    const fileContents = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(fileContents);
  });
}

export default async function Home() {
  const comparisons = await getComparisons();

  return (
    <main className="container">
      <section className="hero">
        <h1>DevTools Compare 2026</h1>
        <p>
          The most up-to-date, AI-generated comparisons of the fastest growing 
          frameworks, IDEs, and Agentic tools. Find exactly what you need.
        </p>
      </section>

      {comparisons.length === 0 ? (
        <div style={{ textAlign: 'center', marginTop: '4rem', color: 'var(--text-secondary)' }}>
          <h2>No comparisons generated yet.</h2>
          <p>Run the content engine script to populate data!</p>
        </div>
      ) : (
        <div className="card-grid">
          {comparisons.map((item) => (
            <Link href={`/${item.slug}`} key={item.slug} className="glass-card">
              <h2>{item.toolA.name} vs {item.toolB.name}</h2>
              <p>{item.description}</p>
              <span className="read-more">Read Full Comparison</span>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
