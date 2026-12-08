export interface PartnerItem {
  name: string;
  shortTag: string;
  category: string;
  url: string;
}

export interface CredibilityStat {
  value: string;
  label: string;
  detail: string;
}

export interface StakeholderBenefit {
  id: string;
  audience: string;
  headline: string;
  metricBadge: string;
  description: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  group: 'core' | 'business' | 'clinical';
  affiliation: string;
  initials: string;
  accent: string;
  bio: string;
  highlights: string[];
  linkedin?: string;
}

export interface NewsArticle {
  slug: string;
  title: string;
  category: 'News' | 'Fundraising';
  date: string;
  readTime: string;
  highlightTag: string;
  accentHue: 'navy' | 'teal' | 'coral' | 'blue';
  summary: string;
  body: string[];
  keyTakeaways: string[];
  sourceLabel?: string;
  sourceUrl?: string;
}

export interface TechStep {
  step: number;
  title: string;
  state: 'soft' | 'rigid';
  beatTime: number;
  durationTag: string;
  description: string;
  clinicalAdvantage: string;
}

export interface ApplicationArea {
  id: 'ent' | 'guidewires' | 'urology' | 'ablation';
  status: 'Current' | 'Future';
  title: string;
  subtitle: string;
  description: string;
  clinicalImpact: string;
}

export const BRAND_CONTACT = {
  email: 'info@dexterousendoscopes.com',
  linkedin: 'https://www.linkedin.com/company/dexterousendoscopes/posts/?feedView=all',
  swissOffice: {
    entity: 'Dexterous Endoscopes Sàrl',
    location: 'StartLab · Biopôle',
    street: 'Route de la Corniche 5A, Bâtiment Alanine',
    city: '1066 Epalinges, Switzerland',
  },
  usOffice: {
    entity: 'Dexterous Endoscopes Inc.',
    location: 'United States Entity',
    street: '1111B S Governors Ave STE 49401',
    city: 'Dover, DE 19904, USA',
  },
  disclaimer:
    'Our device is under development: Not FDA cleared. For investigational use only (preclinical testing).',
};

export const CREDIBILITY_STATS: CredibilityStat[] = [
  {
    value: '8+ yrs',
    label: 'EPFL LIS Research',
    detail: 'Born in the Laboratory of Intelligent Systems',
  },
  {
    value: '< 1 sec',
    label: 'Stiffness Transition',
    detail: 'Instant lever-actuated soft ↔ rigid lock',
  },
  {
    value: '3 Patents',
    label: 'Core IP Portfolio',
    detail: '6 peer-reviewed publications incl. Science',
  },
  {
    value: '6M+ / yr',
    label: 'US ENT Procedures',
    detail: 'Minimally invasive sinus & larynx interventions',
  },
];

export const PARTNERS: PartnerItem[] = [
  { name: 'EPFL LIS', shortTag: 'EPFL · LIS', category: 'Research Origin', url: 'https://www.epfl.ch/labs/lis/' },
  { name: 'CHUV Lausanne', shortTag: 'CHUV', category: 'Clinical Partner', url: 'https://www.chuv.ch/' },
  { name: 'Innosuisse', shortTag: 'Innosuisse', category: 'Innovation Grant', url: 'https://www.innosuisse.admin.ch/' },
  { name: 'FIT Foundation', shortTag: 'FIT · Tech Seed', category: 'Seed Loan', url: 'https://www.fondation-fit.ch/' },
  { name: 'Venture Kick', shortTag: 'Venture Kick', category: 'Acceleration', url: 'https://www.venturekick.ch/' },
  { name: 'Venturelab', shortTag: 'Venturelab', category: 'Venture Leaders', url: 'https://www.venturelab.swiss/' },
  { name: 'EPFL Innovate4Life', shortTag: 'Innovate4Life', category: 'MedTech Program', url: 'https://www.epfl.ch/schools/sv/innovate4life/' },
  { name: 'BRIDGE', shortTag: 'BRIDGE', category: 'Proof of Concept', url: 'https://www.bridge.ch/' },
  { name: 'SNSF', shortTag: 'SNSF · FNS', category: 'Science Funding', url: 'https://www.snf.ch/' },
  { name: 'NTN Robotics', shortTag: 'NTN Robotics', category: 'Robotics Network', url: 'https://www.ntnrobotics.com/' },
  { name: 'HSG START Accelerator', shortTag: 'HSG START', category: 'Accelerator', url: 'https://www.hsgstartaccelerator.org/' },
  { name: 'Innosuisse Core Coaching', shortTag: 'Core Coaching', category: 'Advisory', url: 'https://www.innosuisse.admin.ch/' },
];

export const STAKEHOLDER_BENEFITS: StakeholderBenefit[] = [
  {
    id: 'hospitals',
    audience: 'Hospitals',
    headline: 'Reduce high-cost operating room bottlenecks',
    metricBadge: '~CHF 100 / min OR cost',
    description:
      'Our variable stiffness ENTscope helps surgeons reach constrained anatomies faster and complete complex dissections with fewer instrument exchanges—directly targeting operating room time costing roughly CHF 100 per minute.',
  },
  {
    id: 'doctors',
    audience: 'Doctors',
    headline: 'Flexible reach meets rigid dissection force',
    metricBadge: 'Single-hand stiffness lock',
    description:
      'Enables new minimally invasive procedures in hard-to-reach sinus cavities with superior applied force and dexterity compared to conventional tools. In larynx surgeries, rigid locking stabilizes the tip for high-precision tissue dissection.',
  },
  {
    id: 'patients',
    audience: 'Patients',
    headline: 'Keep complex procedures minimally invasive',
    metricBadge: 'Faster, less painful recovery',
    description:
      'By reaching challenging lesion sites through natural orifices without sacrificing surgical control, more patients avoid open incisions—supporting shorter hospital stays, less postoperative discomfort, and quicker return to daily life.',
  },
  {
    id: 'insurers',
    audience: 'Insurance Companies',
    headline: 'Seamless workflow fit with lower episode costs',
    metricBadge: 'Avoids open-surgery escalation',
    description:
      'Designed to integrate smoothly into existing endoscopic workflows and standard surgical instruments, helping payers prevent costly conversions to open surgery, prolonged inpatient admissions, and repeat interventions.',
  },
];

export const TECH_WORKFLOW_STEPS: TechStep[] = [
  {
    step: 1,
    title: 'Navigate complex anatomies in the soft state',
    state: 'soft',
    beatTime: 3.1,
    durationTag: 'Compliant navigation',
    description:
      'In its compliant soft state, the braided ENTscope glides effortlessly around tortuous nasal passages, frontal sinuses, and upper-airway bends with active distal tip steering—minimizing tissue trauma.',
    clinicalAdvantage: 'Atraumatic access around curves rigid scopes cannot reach',
  },
  {
    step: 2,
    title: 'Switch to rigid state in under 1 second',
    state: 'rigid',
    beatTime: 9.5,
    durationTag: '< 1s lever lock',
    description:
      'With a single ergonomic trigger squeeze, a precision stiffness-modulation wave locks the entire curved shaft in place—transforming the flexible conduit into a stable, high-stiffness structural guide.',
    clinicalAdvantage: 'Instant structural anchor without moving off target',
  },
  {
    step: 3,
    title: 'Dissect precisely through the working channel',
    state: 'rigid',
    beatTime: 15.5,
    durationTag: 'Integrated lumen + optics',
    description:
      'While the locked shaft resists buckling and stabilizes the camera + dual high-CRI LED view, standard surgical micro-graspers or laser fibers glide cleanly through the working channel to apply controlled force.',
    clinicalAdvantage: 'Eliminates flexible tip recoil during tissue biopsy & laser ablation',
  },
  {
    step: 4,
    title: 'Instant return to soft state at lever release',
    state: 'soft',
    beatTime: 24.4,
    durationTag: 'Immediate compliance',
    description:
      'Releasing the handle trigger immediately unlocks the shaft in under a second, restoring smooth compliance for safe micro-repositioning around delicate vocal folds or sinus walls.',
    clinicalAdvantage: 'Rapid multi-site inspection without re-intubating instruments',
  },
  {
    step: 5,
    title: 'Safe, atraumatic retraction along the curved path',
    state: 'soft',
    beatTime: 1.0,
    durationTag: 'Clean withdrawal',
    description:
      'Once the procedure is complete, the surgeon withdraws the compliant variable-stiffness ENTscope smoothly along the natural anatomical contour, preserving mucosal integrity and shortening turnover time.',
    clinicalAdvantage: 'Fits seamlessly into standard ENT workflows and tablet visualization',
  },
];

export const CLINICAL_APPLICATIONS: ApplicationArea[] = [
  {
    id: 'ent',
    status: 'Current',
    title: 'Sinus & Larynx Surgeries',
    subtitle: 'Flagship Variable Stiffness ENTscope',
    description:
      'First commercial product engineered for complex frontal sinus access, skull-base corridors, and laryngeal lesion dissection where rigid scopes lack reach and soft scopes lack tip stability.',
    clinicalImpact: 'Over 6M annual US procedures across sinus & upper-airway ENT care',
  },
  {
    id: 'guidewires',
    status: 'Future',
    title: 'Variable-Stiffness Guidewires',
    subtitle: 'Endovascular & Interventional Navigation',
    description:
      'Ultra-thin variable-stiffness guidewires designed to track safely through tortuous vasculature in soft mode before stiffening on demand to support stent or catheter delivery.',
    clinicalImpact: 'Reduces guidewire exchanges and procedural fluoroscopy time',
  },
  {
    id: 'urology',
    status: 'Future',
    title: 'Ureter & Kidney Surgeries',
    subtitle: 'Next-Gen Flexible Ureteroscopy',
    description:
      'Combines atraumatic navigation into lower-pole renal calyces with on-demand shaft stability for high-precision laser lithotripsy and complex stone retrieval.',
    clinicalImpact: 'Guided by clinical advisors at Cambridge & Oxford hospitals',
  },
  {
    id: 'ablation',
    status: 'Future',
    title: 'Catheter Ablations',
    subtitle: 'Electrophysiology & Cardiac Tissue Contact',
    description:
      'Delivers consistent tip-to-tissue contact force inside beating cardiac chambers by locking the catheter shape once positioned over the target arrhythmogenic zone.',
    clinicalImpact: 'Improves lesion durability and reduces arrhythmia recurrence',
  },
];

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'yegor-piskarev',
    name: 'Dr. Yegor Piskarev',
    role: 'Co-founder & CEO',
    group: 'core',
    affiliation: 'EPFL Spin-Off Leadership',
    initials: 'YP',
    accent: '#1E2A44',
    bio: 'Over 7 years specializing in variable-stiffness medical devices, combining deep robotics R&D with extensive operating-room observations alongside ENT surgeons to translate academic breakthroughs into clinical hardware.',
    highlights: ['7+ yrs variable-stiffness medtech', 'Extensive OR clinical immersion', 'EPFL LIS PhD'],
    linkedin: 'https://www.linkedin.com/company/dexterousendoscopes/',
  },
  {
    id: 'yi-sun',
    name: 'Dr. Yi Sun',
    role: 'Co-founder & CTO',
    group: 'core',
    affiliation: 'Surgical Robotics Architect',
    initials: 'YS',
    accent: '#2F4879',
    bio: '14 years pioneering medical robotic mechanisms and co-inventor of Dexterous Endoscopes’ core stiffness-modulation platform. Author of two Science-family journal papers who turned down a Tokyo professorship to bring the ENTscope to patients.',
    highlights: ['14 yrs medical robotics', '2 Science journal papers', 'Core IP Co-inventor'],
    linkedin: 'https://www.linkedin.com/company/dexterousendoscopes/',
  },
  {
    id: 'mohammad-albatat',
    name: 'Dr. Mohammad Albatat',
    role: 'Chief Operating Officer (COO)',
    group: 'core',
    affiliation: 'MedTech Operations & Scale',
    initials: 'MA',
    accent: '#19887A',
    bio: '10+ years across medical device commercialization and venture execution, having supported more than 30 medtech companies from early translational validation through clinical readiness and strategic partnerships.',
    highlights: ['10+ yrs medtech execution', 'Supported 30+ medtech ventures', 'Clinical translation'],
    linkedin: 'https://www.linkedin.com/company/dexterousendoscopes/',
  },
  {
    id: 'remi-charrier',
    name: 'Dr. Rémi Charrier',
    role: 'QA / RA Manager',
    group: 'core',
    affiliation: 'Quality & Regulatory Affairs',
    initials: 'RC',
    accent: '#3B67BA',
    bio: '20+ years in medical device quality systems and regulatory pathways (FDA & MDR). Previously led QA/RA functions across three high-growth medtech startups—including one healthcare unicorn.',
    highlights: ['20+ yrs QA/RA leadership', '3 medtech startups (1 unicorn)', 'FDA & EU MDR strategy'],
    linkedin: 'https://www.linkedin.com/company/dexterousendoscopes/',
  },
  {
    id: 'didier-cowling',
    name: 'Didier Cowling',
    role: 'Business Strategy & Investor Relations',
    group: 'business',
    affiliation: 'Founder, Kuros Biosciences',
    initials: 'DC',
    accent: '#1E2A44',
    bio: 'Seasoned Swiss life-sciences entrepreneur and founder of Kuros Biosciences, helping scale commercial medical technology platforms to CHF 200M+ in annual sales.',
    highlights: ['Founder of Kuros Biosciences', 'CHF 200M+ annual sales track record'],
  },
  {
    id: 'dario-floreano',
    name: 'Prof. Dario Floreano',
    role: 'Product & Innovation Advisor',
    group: 'business',
    affiliation: 'Director, EPFL Laboratory of Intelligent Systems',
    initials: 'DF',
    accent: '#2F4879',
    bio: 'Director of EPFL’s Laboratory of Intelligent Systems and serial robotics innovator behind 6 spin-offs—including senseFly and Flyability—collectively raising over USD 45M.',
    highlights: ['Director of EPFL LIS', '6 robotics spin-offs (USD 45M+ raised)'],
  },
  {
    id: 'daniel-shoukier',
    name: 'Daniel Shoukier',
    role: 'Quality & Regulatory Advisor',
    group: 'business',
    affiliation: 'Ex-Olympus & Novo Nordisk RA Head',
    initials: 'DS',
    accent: '#3B67BA',
    bio: 'Former Head of Regulatory Affairs at Novo Nordisk and Olympus with over 10 years serving as a Notified Body Lead Auditor for complex surgical and endoscopic instrumentation.',
    highlights: ['Ex-Olympus & Novo Nordisk RA', '10+ yrs Notified Body Lead Auditor'],
  },
  {
    id: 'antoine-reinhard',
    name: 'Dr. Antoine Reinhard',
    role: 'ENT Clinical Advisor',
    group: 'clinical',
    affiliation: 'Head of Rhinology · CHUV Lausanne',
    initials: 'AR',
    accent: '#19887A',
    bio: 'Head of Rhinology at Lausanne University Hospital (CHUV), guiding ergonomic validation, sinus access protocols, and preclinical surgical usability testing of the ENTscope.',
    highlights: ['Head of Rhinology, CHUV', 'Sinus surgery usability lead'],
  },
  {
    id: 'nicolas-glasson',
    name: 'Dr. Nicolas Glasson',
    role: 'ENT Clinical Advisor',
    group: 'clinical',
    affiliation: 'ENT Surgeon · CHUV Lausanne & Australia',
    initials: 'NG',
    accent: '#19887A',
    bio: 'ENT surgeon affiliated with CHUV Lausanne with international fellowship training in Australia, contributing frontline laryngoscopy and endoscopic dissection feedback.',
    highlights: ['ENT Surgeon, CHUV Lausanne', 'International surgical fellowship'],
  },
  {
    id: 'oliver-wiseman',
    name: 'Mr. Oliver Wiseman',
    role: 'Urology Clinical Advisor',
    group: 'clinical',
    affiliation: "Addenbrooke's Hospital · Cambridge",
    initials: 'OW',
    accent: '#457BCB',
    bio: "Consultant urological surgeon at Addenbrooke's Hospital, Cambridge, advising on future variable-stiffness ureteroscopy and kidney stone management applications.",
    highlights: ["Addenbrooke's Hospital, Cambridge", 'Endourology specialist'],
  },
  {
    id: 'ben-turney',
    name: 'Prof. Ben Turney',
    role: 'Urology Clinical Advisor',
    group: 'clinical',
    affiliation: 'John Radcliffe Hospital · University of Oxford',
    initials: 'BT',
    accent: '#457BCB',
    bio: 'Consultant urological surgeon and professor at John Radcliffe Hospital & University of Oxford, shaping clinical design requirements for next-generation renal endoscopic procedures.',
    highlights: ['University of Oxford', 'John Radcliffe Hospital'],
  },
];

export const NEWS_ARTICLES: NewsArticle[] = [
  {
    slug: 'pitching-at-swissnex-startup-camp-in-san-francisco',
    title: 'Pitching at Swissnex Startup Camp in San Francisco',
    category: 'News',
    date: 'September 13, 2026',
    readTime: '3 min read',
    highlightTag: 'US Market Expansion',
    accentHue: 'navy',
    summary:
      'Dexterous Endoscopes showcased its Variable Stiffness ENTscope to US clinicians, medtech strategics, and Silicon Valley healthcare investors during Swissnex Startup Camp in San Francisco.',
    body: [
      'Representing Swiss surgical robotics innovation in San Francisco, the Dexterous Endoscopes team joined the Swissnex Startup Camp cohort to accelerate US clinical partnerships and investor discussions ahead of upcoming regulatory milestones.',
      'With more than 6 million minimally invasive sinus and larynx procedures performed annually in the United States, US ENT specialists immediately resonated with the ENTscope’s ability to navigate tortuous corridors softly and lock rigidly in under a second for precise tissue dissection.',
      'Throughout the camp, our founders met with Bay Area surgical leaders, medical-device strategics, and early-stage healthcare funds, gathering direct feedback to refine US reimbursement strategy and clinical usability evaluations.',
    ],
    keyTakeaways: [
      'Direct engagement with US ENT surgeons and Bay Area medtech investors',
      'Validated US clinical demand across 6M+ annual sinus & larynx procedures',
      'Strengthened transatlantic commercial footprint alongside Dexterous Endoscopes Inc.',
    ],
    sourceLabel: 'Follow updates on LinkedIn',
    sourceUrl: 'https://www.linkedin.com/company/dexterousendoscopes/posts/?feedView=all',
  },
  {
    slug: 'top100-swiss-startup-newcomer-of-the-year-2026',
    title: 'Dexterous Endoscopes named Top100 Swiss Startup Newcomer of the Year 2026',
    category: 'News',
    date: 'September 4, 2026',
    readTime: '3 min read',
    highlightTag: 'Top100 Swiss Award',
    accentHue: 'teal',
    summary:
      'Selected by a jury of 100 leading Swiss venture investors and startup experts, Dexterous Endoscopes earned the prestigious Top100 Swiss Startup Newcomer of the Year 2026 distinction.',
    body: [
      'Being recognized as Newcomer of the Year at the Top100 Swiss Startup Award underscores the clinical urgency and deep engineering differentiation behind variable-stiffness endoscopy.',
      'Born from over eight years of foundational research at EPFL’s Laboratory of Intelligent Systems, Dexterous Endoscopes stood out among hundreds of Swiss deeptech ventures for combining a strong 3-patent IP portfolio with tangible hospital economics and rapid clinical validation at CHUV.',
      'The award brings international visibility among European and US institutional investors as the company advances preclinical validation of its Variable Stiffness ENTscope.',
    ],
    keyTakeaways: [
      'Recognized by 100 leading Swiss VC investors and industry experts',
      'Highlights EPFL deeptech commercialization in minimally invasive surgical robotics',
      'Accelerates visibility for upcoming preclinical & Series Seed partnerships',
    ],
    sourceLabel: 'Venturelab Top100 Swiss Startups',
    sourceUrl: 'https://www.venturelab.swiss/',
  },
  {
    slug: 'fit-supports-dexterous-endoscopes-chf-100k-tech-seed-loan',
    title: 'FIT supports Dexterous Endoscopes with a CHF 100k Tech Seed loan',
    category: 'Fundraising',
    date: 'May 18, 2026',
    readTime: '2 min read',
    highlightTag: 'CHF 100k Tech Seed',
    accentHue: 'blue',
    summary:
      'Fondation pour l’Innovation et la Technologie (FIT) awarded Dexterous Endoscopes a CHF 100,000 Tech Seed loan to accelerate preclinical manufacturing and ENTscope usability evaluations.',
    body: [
      'The Fondation pour l’Innovation et la Technologie (FIT) has granted Dexterous Endoscopes a CHF 100,000 Tech Seed loan to support the transition from laboratory prototypes to robust preclinical evaluation units.',
      'Funding will be deployed directly into precision handle ergonomics, standardized tablet-platform integration, and usability sessions with partner ENT surgeons at CHUV and international clinical centers.',
      'FIT’s backing joins continued support from Innosuisse, Venture Kick, BRIDGE, and EPFL Innovate4Life in building Switzerland’s next surgical instrumentation leader.',
    ],
    keyTakeaways: [
      'CHF 100,000 Tech Seed non-dilutive loan from Fondation FIT',
      'Funds preclinical ENTscope units and ergonomic surgeon evaluations',
      'Supports standardized tablet console integration at StartLab Biopôle',
    ],
    sourceLabel: 'Fondation FIT',
    sourceUrl: 'https://www.fondation-fit.ch/',
  },
  {
    slug: 'venture-kick-stage-2-acceleration-award',
    title: 'Venture Kick awards Stage 2 funding to accelerate clinical validation',
    category: 'Fundraising',
    date: 'November 12, 2025',
    readTime: '2 min read',
    highlightTag: 'Venture Kick Stage 2',
    accentHue: 'coral',
    summary:
      'Dexterous Endoscopes won Venture Kick Stage 2, securing additional catalytic capital and medtech commercialization mentorship to prepare its ENTscope for preclinical bench testing.',
    body: [
      'Following a successful Stage 1 milestone, Dexterous Endoscopes advanced through Venture Kick Stage 2 after demonstrating rapid stiffness-locking repeatability and clear hospital OR time-saving economics.',
      'Venture Kick’s jury highlighted both the strength of the founding engineering team and the breadth of future platform indications spanning guidewires, urology, and cardiac catheter ablation.',
    ],
    keyTakeaways: [
      'Advances commercial roadmap from ENT into broader interventional medicine',
      'Validates hospital ROI case anchored around ~CHF 100/min OR savings',
    ],
    sourceLabel: 'Venture Kick',
    sourceUrl: 'https://www.venturekick.ch/',
  },
  {
    slug: 'epfl-innovate4life-medtech-cohort-selection',
    title: 'Selected for EPFL Innovate4Life translational MedTech program',
    category: 'News',
    date: 'July 22, 2025',
    readTime: '2 min read',
    highlightTag: 'EPFL Innovate4Life',
    accentHue: 'teal',
    summary:
      'EPFL’s School of Life Sciences selected Dexterous Endoscopes for Innovate4Life, accelerating clinical usability alignment with university hospital surgical teams.',
    body: [
      'Joining EPFL Innovate4Life provides Dexterous Endoscopes with dedicated clinical-regulatory mentorship and direct access to translational life-sciences infrastructure in the Lake Geneva Health Valley.',
      'In close collaboration with ENT advisors at CHUV Lausanne, the team validated key working-channel requirements for standard surgical micro-graspers and optical laser fibers.',
    ],
    keyTakeaways: [
      'Strengthened clinical feedback loops with CHUV rhinology & laryngology surgeons',
      'Confirmed compatibility with standard micro-graspers and laser fibers',
    ],
    sourceLabel: 'EPFL Innovate4Life',
    sourceUrl: 'https://www.epfl.ch/schools/sv/innovate4life/',
  },
  {
    slug: 'bridge-proof-of-concept-chf-130k-grant',
    title: 'BRIDGE Proof of Concept awards CHF 130k for variable-stiffness endoscopy',
    category: 'Fundraising',
    date: 'October 8, 2024',
    readTime: '3 min read',
    highlightTag: 'CHF 130k BRIDGE Grant',
    accentHue: 'navy',
    summary:
      'The joint SNSF & Innosuisse BRIDGE Proof of Concept program awarded CHF 130,000 to translate 8+ years of EPFL variable-stiffness robotics research into a clinical ENTscope prototype.',
    body: [
      'Supported jointly by the Swiss National Science Foundation (SNSF) and Innosuisse, the BRIDGE Proof of Concept grant catalyzed the spin-off journey of Dexterous Endoscopes out of EPFL’s Laboratory of Intelligent Systems.',
      'The project transformed peer-reviewed soft-robotics stiffness modulation into an integrated surgical endoscope featuring under-one-second actuation, integrated illumination and micro-camera optics, and an internal working channel.',
    ],
    keyTakeaways: [
      'CHF 130,000 joint SNSF & Innosuisse translational grant',
      'Laid engineering groundwork for the first integrated Variable Stiffness ENTscope',
    ],
    sourceLabel: 'BRIDGE Program',
    sourceUrl: 'https://www.bridge.ch/',
  },
];
