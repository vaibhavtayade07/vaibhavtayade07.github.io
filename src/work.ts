import { GITHUB } from './story'

type Item = { name: string; line: string; made: string; href?: string }
const gh = (repo: string) => `${GITHUB}/${repo}`

export const FEATURED: (Item & { scene: string; img: string; alt: string })[] = [
  {
    scene: 'venxr',
    name: 'Venxr People',
    line: 'HR app for Android and iOS. GPS attendance, leave, expenses, appraisals and a policy bot.',
    made: 'Expo, Supabase, TypeScript',
    href: gh('venxr-people'),
    img: '/work/venxr.webp',
    alt: 'Poster from the Venxr People promo video',
  },
  {
    scene: 'three-papers',
    name: 'Three Way Match',
    line: 'Governed agents that check invoices against orders and receipts before anyone gets paid.',
    made: 'LangGraph, FastAPI, Postgres, Next.js',
    href: gh('three-way-match'),
    img: '/work/match.webp',
    alt: 'Case view in the Three Way Match app',
  },
  {
    scene: 'airport',
    name: 'Stand Allocation',
    line: 'Parks aircraft at airport stands, never breaks a hard rule, and explains every choice.',
    made: 'Python, FastAPI, pytest',
    href: gh('aleph-stand-allocation'),
    img: '/work/stands.webp',
    alt: 'Poster from the Stand Allocation explainer video',
  },
]

export const MORE: Item[] = [
  { name: 'RAG Knowledge Assistant', line: 'Cited answers from your documents, with customers kept apart.', made: 'FastAPI, Qdrant, Postgres', href: gh('rag-knowledge-assistant') },
  { name: 'Visual Product Finder', line: 'A shopper sends a photo, the store answers with matching products.', made: 'CLIP, pgvector, FastAPI', href: gh('visual-product-finder') },
  { name: 'viSearch', line: 'Photo and text search that a shop adds with one script tag.', made: 'Next.js, SigLIP, pgvector', href: gh('visearch') },
  { name: 'Treta', line: 'Back office for a mutual fund distributor. It recommends, people approve.', made: 'Python, Postgres, Next.js', href: gh('tretainvestment-web') },
  { name: 'FlytBase outbound agents', line: 'Four agents from campaign brief to sent email, built in one day.', made: 'Streamlit, OpenRouter, SQLite' },
  { name: 'AutoApply', line: 'Chrome extension that fills job forms and shows a preview first.', made: 'React, Manifest V3', href: gh('autoapply') },
  { name: 'Autobot', line: 'Trading engine with local signals, hard risk limits and a kill switch.', made: 'Python, CCXT, vectorbt', href: gh('autobot') },
  { name: 'NautilusHFT', line: 'Test network lab that measures how long an order takes.', made: 'Python, NautilusTrader', href: gh('nautilus-hft') },
  { name: 'opencode crew', line: 'A 14 agent development team that installs with one script.', made: 'PowerShell, Node, MCP', href: gh('opencode-crew') },
  { name: 'Multi agent business ops', line: 'A supervisor agent that hands tasks to specialists.', made: 'Google ADK' },
]

export const STACK: [string, string][] = [
  ['Agents', 'LangGraph, LangChain, Google ADK, MCP, n8n, tool design, human approval'],
  ['Retrieval', 'RAG, pgvector, Qdrant, BM25, reranking, embeddings, Hugging Face'],
  ['Backend', 'Python, FastAPI, Postgres, Supabase, Docker'],
  ['Frontend', 'TypeScript, React, Next.js, Expo, Three.js'],
]
