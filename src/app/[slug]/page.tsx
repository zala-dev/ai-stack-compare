import fs from 'fs';
import path from 'path';
import Link from 'next/link';

// Tell Next.js to statically generate all the routes at build time
export async function generateStaticParams() {
  const dataDir = path.join(process.cwd(), 'src/data/comparisons');
  if (!fs.existsSync(dataDir)) return [];
  
  const files = fs.readdirSync(dataDir).filter(file => file.endsWith('.json'));
  
  return files.map(file => ({
    slug: file.replace('.json', '')
  }));
}

export default async function ComparisonPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  const { slug } = resolvedParams;
  
  const filePath = path.join(process.cwd(), `src/data/comparisons/${slug}.json`);
  
  if (!fs.existsSync(filePath)) {
    return <div>Comparison not found.</div>;
  }

  const fileContents = fs.readFileSync(filePath, 'utf8');
  const data = JSON.parse(fileContents);

  return (
    <main className="container">
      <Link href="/" className="back-link">← Back to all comparisons</Link>
      
      <div className="comparison-header">
        <h1>{data.title}</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem' }}>{data.description}</p>
      </div>

      <div className="comparison-grid">
        {/* Tool A Column */}
        <div className="tool-column">
          <h2 className="tool-name">{data.toolA.name}</h2>
          <div className="pros-cons">
            <h3>Pros</h3>
            <ul className="pros-list">
              {data.toolA.pros.map((pro: string, i: number) => <li key={i}>{pro}</li>)}
            </ul>
            <h3>Cons</h3>
            <ul className="cons-list">
              {data.toolA.cons.map((con: string, i: number) => <li key={i}>{con}</li>)}
            </ul>
          </div>
          <div style={{ marginTop: '2rem', padding: '1rem', background: 'rgba(0,0,0,0.2)', borderRadius: '8px' }}>
            <strong>Best for:</strong> {data.toolA.bestFor}
          </div>
        </div>

        {/* Tool B Column */}
        <div className="tool-column">
          <h2 className="tool-name">{data.toolB.name}</h2>
          <div className="pros-cons">
            <h3>Pros</h3>
            <ul className="pros-list">
              {data.toolB.pros.map((pro: string, i: number) => <li key={i}>{pro}</li>)}
            </ul>
            <h3>Cons</h3>
            <ul className="cons-list">
              {data.toolB.cons.map((con: string, i: number) => <li key={i}>{con}</li>)}
            </ul>
          </div>
          <div style={{ marginTop: '2rem', padding: '1rem', background: 'rgba(0,0,0,0.2)', borderRadius: '8px' }}>
            <strong>Best for:</strong> {data.toolB.bestFor}
          </div>
        </div>
      </div>

      <div className="verdict-section">
        <h2>The Final Verdict</h2>
        <div className="winner-badge">Winner: {data.winner}</div>
        <p className="verdict-text">{data.verdict}</p>
      </div>
      
      {/* Ad Placeholder for Passive Income */}
      <div style={{ marginTop: '4rem', padding: '2rem', textAlign: 'center', border: '1px dashed var(--text-secondary)', color: 'var(--text-secondary)' }}>
        <p>[ Google AdSense Placeholder ]</p>
        <p style={{ fontSize: '0.8rem' }}>When traffic hits, this space prints money passively.</p>
      </div>
    </main>
  );
}
