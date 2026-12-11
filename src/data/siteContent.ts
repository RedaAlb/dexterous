import { NEWS_ARTICLES, NewsArticle } from './newsArticles';

export type { NewsArticle as NewsItem };
export { NEWS_ARTICLES as NEWS_ITEMS };

export interface PartnerItem {
  name: string;
  url: string;
  logo: string;
}

export interface ProofFact {
  value: string;
  label: string;
  detail: string;
}

export interface StakeholderBenefit {
  id: string;
  audience: string;
  kicker: string;
  description: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  group: 'core' | 'advisory';
  photo: string;
  linkedin: string;
  affiliation: string;
  tagline: string;
  bio: string;
}

export interface TechStep {
  step: number;
  title: string;
  description: string;
  state: 'soft' | 'rigid';
  beatTime: number;
}

export type ApplicationSchematicId = 'sinus-larynx' | 'guidewires' | 'urology' | 'cardiac';

export interface ApplicationItem {
  id: ApplicationSchematicId;
  status: 'Current' | 'Future';
  title: string;
  description: string;
}

export const BRAND_CONTACT = {
  emailDisplay: 'info@dex-endo.com',
  emailHref: 'mailto:info@dex-endo.com',
  linkedin: 'https://www.linkedin.com/company/dexterousendoscopes/posts/?feedView=all',
  swissOffice: {
    lines: [
      'Dexterous Endoscopes Sàrl',
      '@ StartLab',
      'Route de la Corniche 5A',
      'Bâtiment Alanine',
      '1066 Epalinges',
      'Switzerland',
    ],
  },
  usOffice: {
    lines: [
      'Dexterous Endoscopes Inc.',
      '1111B S Governors Ave STE 49401',
      'Dover, DE 19904',
      'USA',
    ],
  },
  copyright: '© 2026 Dexterous Endoscopes',
  disclaimer:
    'Our device is under development: Not FDA cleared. For investigational use only (preclinical testing).',
};

export const PARTNERS: PartnerItem[] = [
  { name: 'EPFL', url: 'https://www.epfl.ch/labs/lis/', logo: '/assets/partners/epfl.webp' },
  { name: 'CHUV', url: 'https://www.chuv.ch/', logo: '/assets/partners/chuv.webp' },
  { name: 'Innosuisse Innovation Project', url: 'https://www.innosuisse.admin.ch/en', logo: '/assets/partners/innosuisse-innovation.webp' },
  { name: 'SNSF', url: 'https://www.snf.ch/en', logo: '/assets/partners/snsf.webp' },
  { name: 'BRIDGE', url: 'https://www.bridge.ch/', logo: '/assets/partners/bridge.webp' },
  { name: 'FIT', url: 'https://www.fondation-fit.ch/', logo: '/assets/partners/fit.png' },
  { name: 'Venture Kick', url: 'https://www.venturekick.ch/', logo: '/assets/partners/venture-kick.webp' },
  { name: 'Venturelab', url: 'https://www.venturelab.swiss/', logo: '/assets/partners/venturelab.webp' },
  { name: 'EPFL Innovate4Life', url: 'https://www.epfl.ch/schools/sv/innovate4life/', logo: '/assets/partners/epfl-innovate4life.webp' },
  { name: 'NTN Robotics', url: 'https://ntnrobotics.com/en/', logo: '/assets/partners/ntn-robotics.webp' },
  { name: 'HSG START Accelerator', url: 'https://www.hsgstartaccelerator.org/', logo: '/assets/partners/hsg-start-accelerator.webp' },
  { name: 'Innosuisse Core Coaching', url: 'https://www.innosuisse.admin.ch/en', logo: '/assets/partners/innosuisse-coaching.webp' },
];

export const PROOF_FACTS: ProofFact[] = [
  {
    value: '8+ yrs',
    label: 'EPFL LIS research',
    detail: 'Born at the Laboratory of Intelligent Systems in Lausanne',
  },
  {
    value: '3 · 6',
    label: 'Patents & journal papers',
    detail: 'Protected stiffness-modulation IP with peer-reviewed publications',
  },
  {
    value: '< 1 sec',
    label: 'Soft-to-rigid transition',
    detail: 'Switch on demand between compliant access and rigid applied force',
  },
  {
    value: '6M+ / yr',
    label: 'US ENT procedures',
    detail: 'Minimally invasive sinus and larynx interventions addressed',
  },
];

export const HOME_COPY = {
  heroTitle: 'Empowering Doctors with Next-Gen Endoscopes',
  heroBody:
    'We are developing endoscopes with variable stiffness, providing high control and advanced tissue dissection capabilities, enabling new types of minimally invasive procedures.',
  benefitsHeading: 'Added value for all stakeholders',
  benefitsIntro:
    'Our first product, a scope for ear, nose, and throat (ENT) surgeries called the Variable Stiffness ENTscope, unlocks new minimally invasive sinus procedures in difficult-to-reach areas and improves speed and control in complex larynx surgeries.',
  whoHeading: 'The people behind Dexterous Endoscopes',
  whoBody:
    'Dexterous Endoscopes is an EPFL spin-off project born from over eight years of cutting-edge research in stiffness modulation of medical devices. Our first product targets indications in the sinuses and larynx, where current tools face limitations in access and control.',
  newsHeading: 'Our latest achievements',
  ctaHeading: 'Transforming Medical Procedures Today',
  ctaBody:
    'Experience the future of endoscopy with our innovative, flexible, and precise endoscope technology.',
};

export const STAKEHOLDER_BENEFITS: StakeholderBenefit[] = [
  {
    id: 'hospitals',
    audience: 'Hospitals',
    kicker: 'CHF 100 / min OR cost',
    description:
      'Our variable stiffness ENTscope is designed to help surgeons work faster in difficult-to-reach areas, with the potential to reduce operating room time, which costs around CHF 100 per minute.',
  },
  {
    id: 'doctors',
    audience: 'Doctors',
    kicker: 'Higher force & tip stability',
    description:
      'Our variable stiffness ENTscope enables new types of minimally invasive procedures in difficult-to-reach areas of the sinuses, thanks to improved applied force and dexterity compared to conventional rigid and flexible tools. In larynx surgeries, it enhances tip stability, allowing high-precision tissue dissection during complex procedures in hard-to-reach areas.',
  },
  {
    id: 'patients',
    audience: 'Patients',
    kicker: 'Minimally invasive recovery',
    description:
      'Our variable stiffness ENTscope is designed to keep more procedures minimally invasive, an approach generally associated with faster, less painful recovery and a quicker return to normal activities.',
  },
  {
    id: 'insurers',
    audience: 'Insurance companies',
    kicker: 'Avoids open-surgery costs',
    description:
      'Our variable stiffness endoscope is designed to fit into existing endoscopic procedures and keep more surgeries minimally invasive, helping payers avoid the higher costs of open surgery and longer hospital stays.',
  },
];

export const CLINICAL_NEED_COPY = {
  heading: 'Clinical need',
  intro:
    'Every year, over 6 million patients in the US undergo minimally invasive sinus and larynx procedures. Many of these procedures are in difficult-to-reach areas in the nose or throat, like the frontal sinus walls or the base of the tongue. Surgeons will generally need to use endoscopes, a thin tube, to access and treat these areas. However, many existing tools fall short.',
  sinusHeading: 'Limitations of traditional endoscopes in sinus surgeries',
  sinusCards: [
    {
      label: 'Rigid endoscopes',
      text: 'Can’t bend to navigate into confined spaces, forcing surgeons to switch tools or resort to open surgery, raising risks for patients and tripling procedure time.',
    },
    {
      label: 'Soft endoscopes',
      text: 'Offer better reach but lack the applied force and precision needed for accurate dissection, especially in tougher tissues such as bone or tumors. In addition, they often require two surgeons to operate simultaneously, increasing both complexity and cost.',
    },
  ],
  larynxHeading: 'Limitations of existing endoscopes in larynx surgeries',
  larynxPoints: [
    {
      lead: 'Soft endoscopes suffer from reduced tip stability during surgeries at the base of the tongue.',
      body: 'Treating tumors at the base of the tongue with a flexible endoscope is technically demanding. Surgeons must retroflex the scope to extreme angles, which creates line-of-sight limitations and often requires side-firing or angled fibers to reach the target. At these positions, natural surgeon tremor is amplified by the long lever arm of the scope, and current flexible systems offer only limited angulation, leading to instability of the tip and reduced precision of laser delivery.',
    },
    {
      lead: 'Rigid endoscopes require general anesthesia and inpatient procedures for vocal cord injections.',
      body: 'These procedures are usually performed with a rigid suspension laryngoscope under direct visualization in the operating room. While office-based injections with flexible scopes are possible in some patients, rigid instruments are still needed in many cases because of limited anatomical access, the need for precise control, and the airway protection provided by general anesthesia.',
    },
  ],
  ctaHeading: 'Discover our solution: a variable stiffness endoscope',
  ctaBody:
    'To address unmet clinical needs in ENT surgeries in difficult-to-reach areas, we are developing an ENTscope with controllable stiffness.',
};

export const TECHNOLOGY_COPY = {
  originHeading: 'A technology born in the EPFL Laboratory of Intelligent Systems',
  originBody:
    'The foundation of our ENTscope is eight years into research on variable stiffness technologies for minimally invasive devices, conducted at the Laboratory of Intelligent Systems at EPFL. This research has yielded three items in our patent portfolio and six high-impact journal publications.',
  stepsHeading:
    'Enabling new minimally invasive sinus and larynx procedures with our variable stiffness ENTscope',
  applicationsHeading: 'Scalable across minimally invasive procedures',
  applicationsIntro:
    'Our variable stiffness technology is scalable to other endoscopic procedures, and we also hold proprietary technologies that extend beyond endoscopy, enabling new surgical approaches and improving patient outcomes across a wide range of medical procedures.',
  ctaHeading: 'Help shape the next generation of endoscopes',
  ctaBody:
    'Have questions about our innovative endoscope technology? We are looking for surgeons to join our preclinical and usability evaluations.',
};

export const TECH_WORKFLOW_STEPS: TechStep[] = [
  {
    step: 1,
    title: 'Navigation of complex anatomies in the soft state',
    description:
      'In the soft state, the variable stiffness ENTscope can safely access difficult-to-reach areas thanks to a tendon-driven bendable tip.',
    state: 'soft',
    beatTime: 4.95,
  },
  {
    step: 2,
    title: 'Switch to the rigid state at the press of a button',
    description:
      'In its rigid state, the ENTscope holds its shape to provide precise control and reduce buckling, enabling stronger force application.',
    state: 'rigid',
    beatTime: 7.75,
  },
  {
    step: 3,
    title: 'Precisely grasp tissue with forceps passed through the working channel',
    description:
      'The ENTscope’s working channel enables the use of forceps or lasers to grasp and treat tissue. A bendable tendon-driven tip, integrated camera and light, and ergonomic handle provide precise control.',
    state: 'rigid',
    beatTime: 10.15,
  },
  {
    step: 4,
    title: 'Revert instantly to the soft state',
    description:
      'Using the lever, the ENTscope transitions between rigid and soft states in under a second, giving surgeons flexible control at every stage of the procedure.',
    state: 'soft',
    beatTime: 11.98,
  },
  {
    step: 5,
    title: 'The surgeon retracts the variable-stiffness ENTscope',
    description: 'The device is designed to keep the entire procedure minimally invasive.',
    state: 'soft',
    beatTime: 0.95,
  },
];

export const CLINICAL_APPLICATIONS: ApplicationItem[] = [
  {
    id: 'sinus-larynx',
    status: 'Current',
    title: 'Sinus & larynx surgeries',
    description:
      'Rigid endoscopes have limited reach and soft endoscopes are limited by a low applied force due to buckling.',
  },
  {
    id: 'guidewires',
    status: 'Future',
    title: 'Guidewires',
    description:
      'Buckling limits pushability, and excessive flexibility often prevents advancing a stent along the guidewire.',
  },
  {
    id: 'urology',
    status: 'Future',
    title: 'Ureter & kidney surgeries',
    description:
      'Doctors lose time when switching between rigid and flexible ureteroscopes during stone removal in the ureter and kidney.',
  },
  {
    id: 'cardiac',
    status: 'Future',
    title: 'Catheter ablations',
    description:
      'Low applied force leads to poor-quality ablation and increases the risk of cardiac arrhythmia recurrence.',
  },
];

export const TEAM_COPY = {
  heroHeading: 'About Dexterous Endoscopes',
  heroIntro:
    'Our multidisciplinary team, with deep expertise in medical devices, robotics, and soft materials, is committed to setting a new standard in minimally invasive procedures. Together with the extensive business expertise of our advisors, we empower surgeons with greater control, access, and efficiency to improve patient care.',
  rootedHeading: 'Rooted in EPFL Research',
  rootedParagraphs: [
    'Dexterous Endoscopes is an EPFL spin-off project born from over eight years of cutting-edge research in stiffness modulation of medical devices. This expertise is demonstrated by numerous high-impact journal publications and patents developed in close collaboration with clinicians.',
    'Inspired by Switzerland’s excellence in medical devices, robotics, and medicine, we are creating advanced variable stiffness endoscopes that can navigate and operate in the most difficult-to-reach areas.',
    'Our first product targets indications in the sinuses and larynx, where current tools face limitations in access and control.',
  ],
};

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'yegor-piskarev',
    name: 'Dr. Yegor Piskarev',
    role: 'Co-founder & CEO',
    group: 'core',
    photo: '/assets/team/yegor-piskarev.webp',
    linkedin: 'https://www.linkedin.com/in/yegor-piskarev/',
    affiliation: 'EPFL',
    tagline: 'Years in operating rooms, seeing the problem first-hand',
    bio: "For over 7 years, Yegor has developed variable stiffness medical devices for research and industry while observing procedures in ORs, from sinus to kidney surgery. He pairs that first-hand clinical view of surgeons' pain points with the engineering skills to turn them into devices that work.",
  },
  {
    id: 'yi-sun',
    name: 'Dr. Yi Sun',
    role: 'Co-founder & CTO',
    group: 'core',
    photo: '/assets/team/yi-sun.webp',
    linkedin: 'https://www.linkedin.com/in/yi-sun-a1b622b0/',
    affiliation: 'EPFL · Science journals',
    tagline: 'Turned down a professorship in Tokyo to build Dexterous Endoscopes',
    bio: 'Yi has spent 14 years building medical robots and minimally invasive devices in Switzerland, Singapore, Australia and Japan, and is first author of two papers in Science journals. He co-invented our variable stiffness technology and turns it into devices surgeons can use.',
  },
  {
    id: 'mohammad-albatat',
    name: 'Dr. Mohammad Albatat',
    role: 'COO',
    group: 'core',
    photo: '/assets/team/mohammad-albatat.webp',
    linkedin: 'https://www.linkedin.com/in/mohammad-albatat/',
    affiliation: 'MedTech Operations',
    tagline: 'Has seen the inside of 30 medtech companies',
    bio: 'Mohammad has 10+ years in medical devices. He has co-founded and advised multiple medtech startups on their way to clinic and market, and led operations at a medtech consultancy that supported 30+ companies along their journey. He pulls R&D, operations, clinical and regulatory work into one plan, and now leads operations at Dexterous Endoscopes.',
  },
  {
    id: 'remi-charrier',
    name: 'Dr. Rémi Charrier',
    role: 'QA/RA Manager',
    group: 'core',
    photo: '/assets/team/remi-charrier.webp',
    linkedin: 'https://www.linkedin.com/in/remicharrier/',
    affiliation: 'QA/RA · Innosuisse',
    tagline: 'Led quality and regulatory at 3 medtech startups. One became a unicorn',
    bio: 'Rémi has spent 20+ years in medtech, including as CEO of a radiotherapy software company and as business development director of an established Swiss medical device firm. He also trains Swiss deep-tech founders for Innosuisse, and now builds our quality system and leads our path to clearance.',
  },
  {
    id: 'didier-cowling',
    name: 'Didier Cowling',
    role: 'Business Strategy & Investor Relations',
    group: 'advisory',
    photo: '/assets/team/didier-cowling.webp',
    linkedin: 'https://www.linkedin.com/in/lifesciencesexpert/',
    affiliation: 'Kuros Biosciences',
    tagline: 'Founded a medtech company with CHF 200M in annual sales',
    bio: 'Founder of Kuros Biosciences, and since then chair or board member of several Swiss medtech startups. He advises us on strategy, fundraising and investors.',
  },
  {
    id: 'dario-floreano',
    name: 'Prof. Dario Floreano',
    role: 'Product & Innovation',
    group: 'advisory',
    photo: '/assets/team/dario-floreano.webp',
    linkedin: 'https://www.linkedin.com/in/dfloreano/',
    affiliation: 'EPFL LIS Director',
    tagline: "Has turned his lab's research into six startups, including one exit",
    bio: "Dario directs EPFL's Laboratory of Intelligent Systems, where our technology was born, and is one of Europe's leading robotics researchers. Six startups have come out of his lab, including senseFly, acquired by Parrot, and Flyability, a global leader in inspection drones. Together they have raised over USD 45M.",
  },
  {
    id: 'daniel-shoukier',
    name: 'Daniel Shoukier',
    role: 'Quality & Regulatory',
    group: 'advisory',
    photo: '/assets/team/daniel-shoukier.webp',
    linkedin: 'https://www.linkedin.com/in/daniel-shoukier/',
    affiliation: 'ex-Olympus · Novo Nordisk',
    tagline: '20+ years getting medical devices certified',
    bio: 'Former regulatory affairs head at Novo Nordisk and Olympus, and a lead auditor for notified bodies for over a decade. He knows what reviewers look for.',
  },
  {
    id: 'oliver-wiseman',
    name: 'Mr. Oliver Wiseman',
    role: 'Urology Clinical Advisor',
    group: 'advisory',
    photo: '/assets/team/oliver-wiseman.webp',
    linkedin: 'https://www.linkedin.com/in/oliver-wiseman-66a28512/',
    affiliation: "Addenbrooke's · Cambridge",
    tagline: 'Leading endourologist at Cambridge',
    bio: "Consultant urological surgeon at Addenbrooke's Hospital, with a track record of bringing new endourology technologies into clinical practice alongside major device manufacturers.",
  },
  {
    id: 'ben-turney',
    name: 'Prof. Ben Turney',
    role: 'Urology Clinical Advisor',
    group: 'advisory',
    photo: '/assets/team/ben-turney.webp',
    linkedin: 'https://www.linkedin.com/in/bwturney/',
    affiliation: 'University of Oxford',
    tagline: 'Leading kidney stone surgeon at Oxford',
    bio: 'Consultant urological surgeon at the John Radcliffe Hospital and academic at the University of Oxford. He regularly advises leading medtech companies on new stone treatment devices.',
  },
  {
    id: 'antoine-reinhard',
    name: 'Dr. Antoine Reinhard',
    role: 'ENT Clinical Advisor',
    group: 'advisory',
    photo: '/assets/team/antoine-reinhard.webp',
    linkedin: 'https://www.linkedin.com/in/antoine-reinhard-3a35128a/',
    affiliation: 'CHUV Lausanne',
    tagline: "One of the world's leading sinus and skull base surgeons",
    bio: 'Head of Rhinology at Lausanne University Hospital (CHUV), Antoine develops new minimally invasive approaches to sinus and skull base surgery. As our ENT clinical advisor, he shapes how the scope is designed and used in the OR.',
  },
  {
    id: 'nicolas-glasson',
    name: 'Dr. Nicolas Glasson',
    role: 'ENT Clinical Advisor',
    group: 'advisory',
    photo: '/assets/team/nicolas-glasson.webp',
    linkedin: 'https://www.linkedin.com/in/nicolas-glasson-a52551349/',
    affiliation: 'CHUV Lausanne',
    tagline: 'ENT surgeon with international training',
    bio: 'An ENT surgeon from Lausanne University Hospital (CHUV) specialising in rhinology and reconstructive surgery, Nicolas is currently continuing his training in Australia.',
  },
];

export const CAREERS_COPY = {
  heading: 'Join our team',
  body: 'At Dexterous Endoscopes, we’re building a new generation of endoscopes connected to a standardized tablet platform, designed to make minimally invasive procedures safer, faster, and more precise. Our technology helps surgeons access challenging anatomy and perform treatments with greater stability and control.',
  sectionHeading: 'Open positions',
  emptyNote: 'There are currently no open positions listed.',
};

export const CONTACT_COPY = {
  heading: 'Contact us',
  subtitle:
    'We’re here to help you with any questions or inquiries you may have. Contact us today for more information about our innovative endoscope solutions.',
  radioLabel: 'Which best describes you?',
  radioOptions: [
    'Healthcare Professional',
    'General Question',
    'Partnership Opportunity',
    'Investor Inquiry',
    'Product Feedback',
    'Other',
  ],
};
