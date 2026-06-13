import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

// Load environment variables from .env.local
dotenv.config({ path: '.env.local' });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, '../src/data/comparisons');

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// The high-traffic comparisons we want to generate pages for
const comparisonsToGenerate = [
    { toolA: 'LangGraph', toolB: 'CrewAI', category: 'AI Agent Frameworks' },
    { toolA: 'Cursor', toolB: 'Lovable', category: 'AI Native IDEs' },
    { toolA: 'Vercel', toolB: 'Supabase', category: 'Modern Backend/Hosting' },
    { toolA: 'Next.js', toolB: 'Remix', category: 'Frontend Frameworks' },
    { toolA: 'LlamaIndex', toolB: 'LangChain', category: 'RAG Frameworks' }
];

async function generateComparison(item) {
    console.log(`Generating content for ${item.toolA} vs ${item.toolB}...`);
    
    const prompt = `
    You are an expert Principal Software Engineer writing a highly technical, SEO-optimized comparison between ${item.toolA} and ${item.toolB}.
    The category is ${item.category}.
    
    Format the output as a valid JSON object with the following structure exactly (do not wrap in markdown tags like \`\`\`json):
    {
      "slug": "${item.toolA.toLowerCase()}-vs-${item.toolB.toLowerCase()}",
      "title": "${item.toolA} vs ${item.toolB}: Which is better in 2026?",
      "description": "A deep dive comparison into ...",
      "toolA": {
        "name": "${item.toolA}",
        "pros": ["pro1", "pro2", "pro3"],
        "cons": ["con1", "con2"],
        "bestFor": "Who should use this?"
      },
      "toolB": {
        "name": "${item.toolB}",
        "pros": ["pro1", "pro2", "pro3"],
        "cons": ["con1", "con2"],
        "bestFor": "Who should use this?"
      },
      "verdict": "A 2-3 paragraph final verdict explaining the nuance.",
      "winner": "The overall winner or 'Tie'"
    }
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
            config: {
                temperature: 0.2,
                responseMimeType: "application/json",
            }
        });

        const jsonString = response.text;
        const data = JSON.parse(jsonString);
        
        // Write to file
        const filePath = path.join(DATA_DIR, `${data.slug}.json`);
        await fs.writeFile(filePath, JSON.stringify(data, null, 2));
        console.log(`✅ Saved ${data.slug}.json`);
        
    } catch (error) {
        console.error(`❌ Failed to generate ${item.toolA} vs ${item.toolB}:`, error.message);
    }
}

async function main() {
    // Ensure data directory exists
    await fs.mkdir(DATA_DIR, { recursive: true });
    
    console.log('Starting Programmatic Content Generation Engine...');
    
    for (const item of comparisonsToGenerate) {
        await generateComparison(item);
        // Wait 3 seconds between requests to avoid rate limits
        await new Promise(resolve => setTimeout(resolve, 3000));
    }
    
    console.log('🎉 All content generated successfully!');
}

main();
