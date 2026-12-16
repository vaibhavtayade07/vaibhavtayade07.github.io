export type Link = { label: string; href: string }
export type Toy = { label: string; act: string }
export type Chapter = {
  id: string
  short: string
  when?: string
  title: string
  body: string
  toys: Toy[]
  hint?: string
  links?: Link[]
  /** Text side on wide screens. The island sits on the other side. */
  side: 'left' | 'right'
  sky: string
  ground: string
  /** Camera around the island: azimuth and elevation in degrees, distance in units. */
  cam: { az: number; el: number; dist: number; y?: number }
  /** Where the travelling sheet of paper rests on this island. */
  sheet: { p: [number, number, number]; r: [number, number, number]; s: number }
}

const GH = 'https://github.com/vaibhavtayade07/'
export const EMAIL = 'tayadevaibhav60@gmail.com'
export const GITHUB = 'https://github.com/vaibhavtayade07'
export const LINKEDIN = 'https://www.linkedin.com/in/vaibhav-tayade/'

export const CHAPTERS: Chapter[] = [
  {
    id: 'start',
    short: 'Hello',
    title: 'I experiment with AI to make life easier.',
    body: 'I am Vaibhav, curious and passionate about AI. I love trying new things and building systems that change real life for the better.',
    toys: [],
    side: 'left',
    sky: '#FFC928',
    ground: '#FF7A59',
    cam: { az: 14, el: 20, dist: 25, y: 1.6 },
    sheet: { p: [2.4, 1.75, 2.2], r: [0.25, -0.4, 0], s: 1 },
  },
  {
    id: 'me',
    short: 'About me',
    when: 'COEP Pune, class of 2027',
    title: 'This is me.',
    body: 'I am from the Computer Science branch. I began with systems, and now I build AI agents and AI systems. Philosophy and psychology fascinate me.',
    toys: [{ label: 'Open my mind', act: 'open' }],
    side: 'right',
    sky: '#55C4FF',
    ground: '#FFD23F',
    cam: { az: -16, el: 20, dist: 24, y: 1.9 },
    sheet: { p: [-3.7, 2, 2.8], r: [0.5, 0.5, 0], s: 0.9 },
  },
  {
    id: 'bronze',
    short: 'Bronze medal',
    when: 'National Cadet Corps, Delhi',
    title: 'Breathe out. Squeeze. Bronze.',
    body: 'I went to Delhi with the National Cadet Corps for rifle shooting and came home with a bronze medal.',
    toys: [{ label: 'Take a shot', act: 'shoot' }],
    hint: 'Or tap a target to aim yourself.',
    side: 'left',
    sky: '#A9E34B',
    ground: '#FFE9B8',
    cam: { az: 20, el: 19, dist: 23, y: 1.5 },
    sheet: { p: [5.2, 0.5, 3.1], r: [-0.2, -0.3, 0], s: 0.8 },
  },
  {
    id: 'studio',
    short: 'Own studio',
    when: 'January 2024 to January 2026',
    title: 'An internship, then my own studio.',
    body: 'Six months of prototyping agents at Avquint Innovation. Then I founded Sericaway and built AI agents for business clients, from requirements to handover.',
    toys: [{ label: 'Ship an agent', act: 'ship' }],
    links: [{ label: 'Sericaway site', href: 'https://sericawaywebsite.vercel.app' }],
    side: 'right',
    sky: '#FF8463',
    ground: '#FFE08A',
    cam: { az: -22, el: 22, dist: 23, y: 1.6 },
    sheet: { p: [-5.2, 1.6, 3], r: [0.3, 0.5, 0], s: 0.9 },
  },
  {
    id: 'one-day',
    short: 'Hackathon',
    when: 'July 2026, a single day',
    title: 'Four agents, one day, no prep.',
    body: 'At a live FlytBase hackathon my agents found mining companies in Latin America, found the right people, researched each company and wrote every email. The AI bill was ₹190.',
    toys: [{ label: 'Run the pipeline', act: 'run' }],
    side: 'left',
    sky: '#FFB03A',
    ground: '#F0703C',
    cam: { az: 16, el: 26, dist: 24, y: 1.4 },
    sheet: { p: [-5.5, 1.7, 2.4], r: [0.5, 0.5, 0], s: 0.75 },
  },
  {
    id: 'treta',
    short: 'Treta',
    when: 'August 2026 onward',
    title: 'It suggests. A human decides.',
    body: 'Treta is a back office for a mutual fund distributor: market data, SEBI circulars, SIP plans, commissions. It can only recommend. Nothing counts until a person approves.',
    toys: [
      { label: 'Approve', act: 'yes' },
      { label: 'Reject', act: 'no' },
    ],
    links: [{ label: 'Dashboard code', href: GH + 'tretainvestment-web' }],
    side: 'right',
    sky: '#45DBA0',
    ground: '#FFF3C9',
    cam: { az: -18, el: 22, dist: 23, y: 1.6 },
    sheet: { p: [0.1, 1.3, 2.95], r: [0.5, 0, 0], s: 0.85 },
  },
  {
    id: 'library',
    short: 'Library',
    when: 'November 2026',
    title: 'Answers that show their sources.',
    body: 'My RAG assistant searches by meaning and by keyword, reranks what it finds, then answers with citations. The same idea powers my photo search for shops.',
    toys: [{ label: 'Ask a question', act: 'ask' }],
    links: [
      { label: 'RAG assistant', href: GH + 'rag-knowledge-assistant' },
      { label: 'Photo search', href: GH + 'visual-product-finder' },
    ],
    side: 'left',
    sky: '#FF9CCB',
    ground: '#4FC3FF',
    cam: { az: 12, el: 20, dist: 23, y: 2 },
    sheet: { p: [3.15, 1.25, 3.2], r: [0.5, -0.35, 0], s: 0.8 },
  },
  {
    id: 'three-papers',
    short: 'Invoices',
    when: 'November 2026',
    title: 'Three papers must agree.',
    body: 'Order, receipt, invoice. Five agents compare them before anyone gets paid, and a dial sets how much they may do alone. In tests, 200 decisions needed a human. None slipped past.',
    toys: [
      { label: 'Clean invoice', act: 'clean' },
      { label: 'Wrong price', act: 'bad' },
      { label: 'Turn the dial', act: 'dial' },
    ],
    links: [{ label: 'Code and demo', href: GH + 'three-way-match' }],
    side: 'right',
    sky: '#FFD02E',
    ground: '#55C4FF',
    cam: { az: -18, el: 24, dist: 24, y: 1.6 },
    sheet: { p: [-5.6, 1.45, 1.1], r: [0, 0.1, 0], s: 0.9 },
  },
  {
    id: 'airport',
    short: 'Airport',
    when: 'November 2026',
    title: 'Every plane gets a reason.',
    body: 'Give each plane a stand that fits, use the bridges first, never break a rule. 39 of 42 flights got a stand. The other 3 got an explanation.',
    toys: [
      { label: 'Land small', act: 'S' },
      { label: 'Land medium', act: 'M' },
      { label: 'Land large', act: 'L' },
    ],
    links: [{ label: 'Code and video', href: GH + 'aleph-stand-allocation' }],
    side: 'left',
    sky: '#62CBFF',
    ground: '#A9E34B',
    cam: { az: 14, el: 34, dist: 25, y: 0.6 },
    sheet: { p: [5.6, 2.3, 3.2], r: [0.2, -0.4, 0], s: 0.8 },
  },
  {
    id: 'venxr',
    short: 'HR app',
    when: 'December 2026',
    title: 'Walk in. You are checked in.',
    body: 'Venxr People is an HR app for Android and iOS: GPS check in, work from home, leave, expenses, and Pipo, a bot that answers only from company policy.',
    toys: [{ label: 'Walk in or out', act: 'walk' }],
    links: [{ label: 'Code and app', href: GH + 'venxr-people' }],
    side: 'right',
    sky: '#FF8A5C',
    ground: '#B4E64A',
    cam: { az: -20, el: 25, dist: 24, y: 1.6 },
    sheet: { p: [-5.2, 1.8, 2.6], r: [0.3, 0.4, 0], s: 0.8 },
  },
  {
    id: 'bench',
    short: 'This week',
    when: 'December 2026, in progress',
    title: 'Teaching Excel to run a factory.',
    body: 'PanelGen reads an Excel project file and writes the Siemens PLC program, the tag tables and the acceptance checklist. No hand coding for standard machines.',
    toys: [{ label: 'Press start', act: 'start' }],
    side: 'left',
    sky: '#35D6C6',
    ground: '#FFD23F',
    cam: { az: 18, el: 21, dist: 23, y: 1.9 },
    sheet: { p: [4.95, 1.15, 2.6], r: [0.5, -0.5, 0], s: 0.75 },
  },
  {
    id: 'forest',
    short: 'Off the clock',
    when: 'Off the clock',
    title: 'Elephants, forests, heavy books.',
    body: 'I love nature and visiting animals, and the elephant is my favourite. My reading pile is mostly philosophy and Dostoevsky.',
    toys: [
      { label: 'Splash', act: 'splash' },
      { label: 'Pull a book', act: 'book' },
    ],
    hint: 'The elephant likes being tapped.',
    side: 'right',
    sky: '#BCE95A',
    ground: '#3CCB7F',
    cam: { az: -16, el: 18, dist: 24.5, y: 2.1 },
    sheet: { p: [-2.6, 0.5, 4.1], r: [-0.2, 0.4, 0], s: 0.8 },
  },
  {
    id: 'contact',
    short: 'Your turn',
    title: 'Your turn. Send me a page.',
    body: 'Have an idea that could make life easier for people? I would love to hear about it and try it with you. I am open to opportunities.',
    toys: [{ label: 'Throw planes', act: 'throw' }],
    links: [
      { label: 'GitHub', href: GITHUB },
      { label: 'LinkedIn', href: LINKEDIN },
    ],
    side: 'left',
    sky: '#FFC928',
    ground: '#FF7A59',
    cam: { az: 12, el: 20, dist: 24, y: 1.7 },
    sheet: { p: [5.1, 3.5, 1], r: [0.2, -0.4, 0], s: 0.9 },
  },
]

/** Scenes with something to play. Each one earns a stamp. */
export const PLAYABLE = CHAPTERS.filter((c) => c.toys.length > 0).length
