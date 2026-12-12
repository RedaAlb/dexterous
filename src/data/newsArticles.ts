export interface ArticleLink {
  href: string;
  label: string;
}

export interface ArticleBlock {
  type: 'p' | 'h2' | 'h3' | 'h4' | 'li' | 'blockquote';
  text: string;
  links: ArticleLink[];
}

export interface NewsArticle {
  slug: string;
  title: string;
  category: 'News' | 'Fundraising';
  date: string;
  summary: string;
  image: string;
  imageAlt: string;
  imageFit?: 'cover' | 'contain';
  paragraphs: ArticleBlock[];
}

export const NEWS_ARTICLES: NewsArticle[] = [
  {
    "slug": "pitching-at-swissnex-startup-camp-in-san-francisco",
    "title": "Pitching at Swissnex Startup Camp in San Francisco",
    "category": "News",
    "date": "September 13, 2026",
    "summary": "Dexterous Endoscopes was selected for the Innosuisse Startup Camp (All Industries), hosted by Swissnex in San Francisco from September 7 to 17, 2026.",
    "image": "/assets/news/01-pitching-at-swissnex-startup-camp-in-san-f.webp",
    "imageAlt": "Pitching at Swissnex Startup Camp in San Francisco",
    "paragraphs": [
      {
        "type": "p",
        "text": "Dexterous Endoscopes was selected for the Innosuisse Startup Camp (All Industries), hosted by Swissnex in San Francisco from September 7 to 17, 2026. The two-week program brings a small group of Swiss startups to the Bay Area to prepare for the US market, with expert sessions, fireside chats and networking with investors and industry leaders.",
        "links": []
      },
      {
        "type": "p",
        "text": "On September 10, CEO Yegor Piskarev pitched our variable stiffness endoscope at the Swissnex Startup Pitch Night, alongside nine other Swiss startups, in front of an audience of investors, entrepreneurs and industry experts.",
        "links": []
      },
      {
        "type": "p",
        "text": "Beyond the official program, some of the most valuable moments happened informally. Founders from very different industries swapped stories, compared notes on entering the US market, and shared contacts and advice. The camp built a real community of Swiss entrepreneurs who continue to support each other.",
        "links": []
      },
      {
        "type": "p",
        "text": "The camp gave us direct access to US investors, advisors and partners, and was the first step of a US trip that included visits to leading surgeons and hospitals.",
        "links": []
      },
      {
        "type": "p",
        "text": "We thank Swissnex in San Francisco and Innosuisse for this opportunity.",
        "links": []
      },
      {
        "type": "p",
        "text": "Source: https://swissnex.org/sanfrancisco/event/startup-camp-all-industries/",
        "links": [
          {
            "href": "https://swissnex.org/sanfrancisco/event/startup-camp-all-industries/",
            "label": "https://swissnex.org/sanfrancisco/event/startup-camp-all-industries/"
          }
        ]
      }
    ],
    "imageFit": "cover"
  },
  {
    "slug": "dexterous-endoscopes-named-top100-swiss-startup-newcomer-of-the-year-2026",
    "title": "Dexterous Endoscopes named Top100 Swiss Startup Newcomer of the Year 2026",
    "category": "News",
    "date": "September 8, 2026",
    "summary": "Dexterous Endoscopes has been named Top100 Newcomer of the Year 2026, the award for the best newcomer in the Top100 Swiss Startup ranking.",
    "image": "/assets/news/02-dexterous-endoscopes-named-top100-swiss-st.webp",
    "imageAlt": "Dexterous Endoscopes named Top100 Swiss Startup Newcomer of the Year 2026",
    "paragraphs": [
      {
        "type": "p",
        "text": "Dexterous Endoscopes has been named Top100 Newcomer of the Year 2026, the award for the best newcomer in the Top100 Swiss Startup ranking. The award was presented on September 9 at the Top100 Swiss Startup Award Night at Theater 11 in Zurich, organised by Venturelab.",
        "links": []
      },
      {
        "type": "p",
        "text": "The Top100 ranking is selected by a jury of 100 leading startup investors and experts, and is one of the most recognised benchmarks of the Swiss startup ecosystem. As one of three finalists, CEO Yegor Piskarev pitched live on stage in front of Switzerland's leading entrepreneurs, investors, industry executives and media.",
        "links": []
      },
      {
        "type": "p",
        "text": "This recognition in our first year in the ranking is a strong validation of our variable stiffness endoscope and of the team behind it. We thank the jury, Venturelab and everyone who supported us.",
        "links": []
      },
      {
        "type": "p",
        "text": "Source: https://www.top100startups.swiss/Dexterous-Endoscopes-named-Top100-Newcomer-of-the-Year-2026",
        "links": [
          {
            "href": "https://www.top100startups.swiss/Dexterous-Endoscopes-named-Top100-Newcomer-of-the-Year-2026",
            "label": "https://www.top100startups.swiss/Dexterous-Endoscopes-named-Top100-Newcomer-of-the-Year-2026"
          }
        ]
      }
    ],
    "imageFit": "cover"
  },
  {
    "slug": "fit-supports-dexterous-endoscopes-with-a-chf-100k-tech-seed-loan",
    "title": "FIT supports Dexterous Endoscopes with a CHF 100k Tech Seed loan",
    "category": "Fundraising",
    "date": "September 3, 2026",
    "summary": "The Foundation for Innovation and Technology (FIT) has awarded Dexterous Endoscopes a Tech Seed loan of CHF 100,000 to support the development of our endoscope, which can switch from a flexible to a…",
    "image": "/assets/news/03-fit-supports-dexterous-endoscopes-with-a-c.webp",
    "imageAlt": "FIT supports Dexterous Endoscopes with a CHF 100k Tech Seed loan",
    "paragraphs": [
      {
        "type": "p",
        "text": "The Foundation for Innovation and Technology (FIT) has awarded Dexterous Endoscopes a Tech Seed loan of CHF 100,000 to support the development of our endoscope, which can switch from a flexible to a rigid state during the same procedure.",
        "links": []
      },
      {
        "type": "p",
        "text": "In minimally invasive surgery, surgeons currently have to choose between rigid endoscopes, which are precise but cannot reach hard-to-access areas, and flexible endoscopes, which can go anywhere but bend as soon as force is needed. As a result, they often have to change instruments mid-procedure or abandon the minimally invasive approach altogether. Our endoscope moves flexibly to reach the target area, then stiffens at the touch of a button to enable precise surgery.",
        "links": []
      },
      {
        "type": "p",
        "text": "To date, Dexterous Endoscopes has raised over one million Swiss francs and completed seven series of preclinical trials on a functional prototype. The FIT Tech Seed loan will allow us to continue our preclinical trials and prepare for the regulatory and industrialisation stages of the device.",
        "links": []
      },
      {
        "type": "p",
        "text": "We thank the FIT for their trust and support.",
        "links": []
      },
      {
        "type": "p",
        "text": "Source: https://www.fondation-fit.ch/en/general/news/2026/dexterous-endoscopes-and-precisia-care-receive-support-from-the-fit",
        "links": [
          {
            "href": "https://www.fondation-fit.ch/en/general/news/2026/dexterous-endoscopes-and-precisia-care-receive-support-from-the-fit",
            "label": "https://www.fondation-fit.ch/en/general/news/2026/dexterous-endoscopes-and-precisia-care-receive-support-from-the-fit"
          }
        ]
      }
    ],
    "imageFit": "contain"
  },
  {
    "slug": "our-new-home-biopole-supported-by-the-biopole-starting-fund",
    "title": "Our new home: Biopôle, supported by the Biopôle Starting Fund",
    "category": "Fundraising",
    "date": "September 2, 2026",
    "summary": "Dexterous Endoscopes now has its office at Biopôle, the life sciences campus in Lausanne, and has been awarded CHF 63,000 in non-dilutive funding from the Biopôle Starting Fund.",
    "image": "/assets/news/04-our-new-home-biopole-supported-by-the-biop.webp",
    "imageAlt": "Our new home: Biopôle, supported by the Biopôle Starting Fund",
    "paragraphs": [
      {
        "type": "p",
        "text": "Dexterous Endoscopes now has its office at Biopôle, the life sciences campus in Lausanne, and has been awarded CHF 63,000 in non-dilutive funding from the Biopôle Starting Fund.",
        "links": []
      },
      {
        "type": "p",
        "text": "For a medtech startup, there is no better place to grow. Biopôle is home to more than 180 life sciences companies and a community of over 3,500 people, from startups to multinationals, alongside five major research institutes including Lausanne University Hospital (CHUV). This gives us lab space, a strong medtech network and close access to the clinicians we work with every day.",
        "links": []
      },
      {
        "type": "p",
        "text": "The funding will support our lab infrastructure, key hires and expert services as we advance our variable stiffness endoscope through preclinical validation. The programme also includes Investment Readiness Training to prepare the company for its next fundraising round.",
        "links": []
      },
      {
        "type": "p",
        "text": "We are proud to be a company supported by Biopôle, and grateful to the Biopôle team for their trust.",
        "links": []
      },
      {
        "type": "p",
        "text": "Source: https://www.biopole.ch/",
        "links": [
          {
            "href": "https://www.biopole.ch/",
            "label": "https://www.biopole.ch/"
          }
        ]
      }
    ],
    "imageFit": "cover"
  },
  {
    "slug": "featured-in-founded---the-trade-off-surgeons-face-every-day",
    "title": "Featured in Founded - the trade-off surgeons face every day",
    "category": "News",
    "date": "May 4, 2026",
    "summary": "Founded, a Swiss startup media, published a feature on Dexterous Endoscopes and the problem we are solving in the operating room.",
    "image": "/assets/news/05-featured-in-founded---the-trade-off-surgeo.webp",
    "imageAlt": "Featured in Founded - the trade-off surgeons face every day",
    "paragraphs": [
      {
        "type": "p",
        "text": "Founded, a Swiss startup media, published a feature on Dexterous Endoscopes and the problem we are solving in the operating room. Surgeons today must choose between flexible instruments that navigate well but lack force, and rigid instruments that are precise but limited in reach. Our variable stiffness endoscope addresses this trade-off directly, transitioning between soft and rigid states on demand with a simple button press, without requiring any new infrastructure in the operating room. Source: https://founded.ch/bessere-werkzeuge-fuer-operation/",
        "links": [
          {
            "href": "https://founded.ch/bessere-werkzeuge-fuer-operation/",
            "label": "https://founded.ch/bessere-werkzeuge-fuer-operation/"
          }
        ]
      }
    ],
    "imageFit": "cover"
  },
  {
    "slug": "winner-out-of-30-startups-at-bioalps-bind-2026",
    "title": "Winner out of 30 startups at BioAlps BIND 2026",
    "category": "News",
    "date": "April 1, 2026",
    "summary": "Dexterous Endoscopes won the BioAlps BIND 2026 Best Startup Award, selected out of 30 startups pitching in front of more than 340 participants from the life sciences ecosystem.",
    "image": "/assets/news/06-winner-out-of-30-startups-at-bioalps-bind-.webp",
    "imageAlt": "Winner out of 30 startups at BioAlps BIND 2026",
    "paragraphs": [
      {
        "type": "p",
        "text": "Dexterous Endoscopes won the BioAlps BIND 2026 Best Startup Award, selected out of 30 startups pitching in front of more than 340 participants from the life sciences ecosystem.",
        "links": []
      },
      {
        "type": "p",
        "text": "The award, sponsored by Lenz & Staehelin (CHF 5,000), recognizes high-potential startups developing impactful healthcare solutions. This recognition highlights the strong interest in Dexterous Endoscopes’ platform solution and its potential to enable new minimally invasive procedures in difficult-to-reach areas. Several additional prizes were also awarded by sponsors, including one received by Molesense, another EPFL startup.",
        "links": []
      },
      {
        "type": "p",
        "text": "Source: https://bioalps.org/bind-2026-crowns-four-life-sciences-winners/",
        "links": []
      }
    ],
    "imageFit": "cover"
  },
  {
    "slug": "featured-by-epfl-for-variable-stiffness-endoscope-innovation",
    "title": "Featured by EPFL for variable stiffness endoscope innovation",
    "category": "News",
    "date": "March 27, 2026",
    "summary": "Dexterous Endoscopes has been featured in an official EPFL article highlighting its work on variable stiffness endoscopes enabling treatment in difficult-to-reach areas.",
    "image": "/assets/news/07-featured-by-epfl-for-variable-stiffness-en.webp",
    "imageAlt": "Featured by EPFL for variable stiffness endoscope innovation",
    "paragraphs": [
      {
        "type": "p",
        "text": "Dexterous Endoscopes has been featured in an official EPFL article highlighting its work on variable stiffness endoscopes enabling treatment in difficult-to-reach areas.",
        "links": []
      },
      {
        "type": "p",
        "text": "The article presents the technology developed at EPFL’s Laboratory of Intelligent Systems and its potential to combine flexibility and rigidity in a single device, opening new possibilities for minimally invasive procedures. It also underlines the impact of the platform solution in improving surgical precision and expanding treatment capabilities.",
        "links": []
      },
      {
        "type": "p",
        "text": "Sourse:",
        "links": []
      },
      {
        "type": "p",
        "text": "https://actu.epfl.ch/news/variable-stiffness-endoscopes-enable-treatment-in/",
        "links": []
      }
    ],
    "imageFit": "contain"
  },
  {
    "slug": "canton-of-vaud-supports-dexterous-endoscopes-with-chf-250k",
    "title": "Canton of Vaud supports Dexterous Endoscopes with CHF 250k",
    "category": "Fundraising",
    "date": "March 17, 2026",
    "summary": "Dexterous Endoscopes has been awarded support from the Canton of Vaud (SPEI, LADE program), with a total funding envelope of CHF 250k to accelerate the company’s development.",
    "image": "/assets/news/08-canton-of-vaud-supports-dexterous-endoscop.webp",
    "imageAlt": "Canton of Vaud supports Dexterous Endoscopes with CHF 250k",
    "paragraphs": [
      {
        "type": "p",
        "text": "Dexterous Endoscopes has been awarded support from the Canton of Vaud (SPEI, LADE program), with a total funding envelope of CHF 250k to accelerate the company’s development.",
        "links": []
      },
      {
        "type": "p",
        "text": "The support includes CHF 100k for innovation and development activities, covering areas such as product development, certification, intellectual property, and international market expansion, as well as an additional CHF 150k dedicated to training technical and scientific staff.",
        "links": []
      },
      {
        "type": "p",
        "text": "This support will enable Dexterous Endoscopes to strengthen its team and accelerate the development of its novel endoscope for ear, nose, and throat procedures, with future applications in urology and gastrointestinal interventions. It represents a strong validation from the Canton of Vaud and reinforces the company’s position within the Swiss innovation ecosystem.",
        "links": []
      }
    ],
    "imageFit": "contain"
  },
  {
    "slug": "venture-kick-stage-3-completed-with-chf-150k-secured",
    "title": "Venture Kick Stage 3 completed with CHF 150k secured",
    "category": "Fundraising",
    "date": "March 11, 2026",
    "summary": "Dexterous Endoscopes has been awarded a total of CHF 150k through the Venture Kick program, successfully completing all three stages.",
    "image": "/assets/news/09-venture-kick-stage-3-completed-with-chf-15.webp",
    "imageAlt": "Venture Kick Stage 3 completed with CHF 150k secured",
    "paragraphs": [
      {
        "type": "p",
        "text": "Dexterous Endoscopes has been awarded a total of CHF 150k through the Venture Kick program, successfully completing all three stages.",
        "links": []
      },
      {
        "type": "p",
        "text": "This milestone marks a strong validation from one of Switzerland’s leading startup support programs, which backs high-potential ventures through a highly competitive, multi-stage selection process. Reaching Stage 3 highlights both the technological strength and commercial potential of the project.",
        "links": []
      },
      {
        "type": "p",
        "text": "The funding will support continued development, preclinical validation, and preparation for the next phase of growth, including upcoming fundraising and regulatory steps toward market entry. Learn more: https://www.venturekick.ch/Dexterous-Endoscopes-receives-CHF-150000-from-Venture-Kick-to-create-nextgeneration-endoscopes-for-minimally-invasive-surgery",
        "links": []
      }
    ],
    "imageFit": "cover"
  },
  {
    "slug": "gebert-ruf-stiftung-innobooster-selection-to-scale-the-team",
    "title": "Gebert Rüf Stiftung InnoBooster selection to scale the team",
    "category": "Fundraising",
    "date": "February 26, 2026",
    "summary": "Dexterous Endoscopes has been awarded CHF 150k from the Gebert Rüf Stiftung InnoBooster program to accelerate the development of its novel endoscope for ear, nose, and throat procedures, with future…",
    "image": "/assets/news/10-gebert-ruf-stiftung-innobooster-selection-.webp",
    "imageAlt": "Gebert Rüf Stiftung InnoBooster selection to scale the team",
    "paragraphs": [
      {
        "type": "p",
        "text": "Dexterous Endoscopes has been awarded CHF 150k from the Gebert Rüf Stiftung InnoBooster program to accelerate the development of its novel endoscope for ear, nose, and throat procedures, with future applications in urology and gastrointestinal interventions.",
        "links": []
      },
      {
        "type": "p",
        "text": "The funding will primarily support the expansion of the team with key hires, enabling Dexterous Endoscopes to strengthen its capabilities in quality management, product development, and business strategy. This will allow faster progress toward design finalization and preparation for regulatory approval and fundraising.",
        "links": []
      },
      {
        "type": "p",
        "text": "This milestone represents a strong validation of the project’s potential and marks an important step in building the core team required to bring the technology to market. The picture shows a recent preclinical trial in London conducted with a key opinion leader, Prof. Martin Birchall, from UCLH. Learn more: https://www.startupticker.ch/en/news/innobooster-supports-five-early-stage-startups-with-chf-750-000",
        "links": []
      }
    ],
    "imageFit": "cover"
  },
  {
    "slug": "first-investment-out-of-130-startups-in-hsg-start-accelerator",
    "title": "First investment out of 130 startups in HSG START Accelerator",
    "category": "Fundraising",
    "date": "December 20, 2025",
    "summary": "Dexterous Endoscopes was selected for the HSG START Accelerator, a highly competitive program supported by the University of St.",
    "image": "/assets/news/11-first-investment-out-of-130-startups-in-hs.webp",
    "imageAlt": "First investment out of 130 startups in HSG START Accelerator",
    "paragraphs": [
      {
        "type": "p",
        "text": "Dexterous Endoscopes was selected for the HSG START Accelerator, a highly competitive program supported by the University of St. Gallen, the Canton of St. Gallen, and leading partners from the Swiss startup ecosystem.",
        "links": []
      },
      {
        "type": "p",
        "text": "Out of more than 130 startups, Dexterous Endoscopes was chosen as the first and only company to receive an investment, highlighting the strong potential of its technology and business approach. The program was instrumental in helping the team strengthen its company foundations, including refining the business case, financial planning, and pitching to investors.",
        "links": []
      },
      {
        "type": "p",
        "text": "We are especially happy that HSG is our first investor, as the team behind the HSG START Accelerator feels more like a family. It has been a real pleasure to work together and even spend time outside of work, building strong personal and professional relationships.",
        "links": []
      },
      {
        "type": "p",
        "text": "Through the accelerator, the team worked closely with experienced mentors and investors, positioning Dexterous Endoscopes for its next stage of growth and fundraising. Learn more: https://www.unisg.ch/en/newsdetail/news/hsg-start-accelerator-eight-start-ups-complete-first-programme-cycle/ https://www.tagblatt.ch/wirtschaft/ostschweiz/hsg-start-accelerator-stgallen-soll-zum-start-up-leuchtturm-werden-ld.4088273",
        "links": []
      }
    ],
    "imageFit": "cover"
  },
  {
    "slug": "innosuisse-grant-and-coaching-secured-to-accelerate-clinical-validation",
    "title": "Innosuisse grant and coaching secured to accelerate clinical validation",
    "category": "Fundraising",
    "date": "December 1, 2025",
    "summary": "Dexterous Endoscopes has secured the Innosuisse “Without Implementation Partner” grant together with Innosuisse Core Coaching, supporting the further development of its novel endoscope for ear, nose,…",
    "image": "/assets/news/12-innosuisse-grant-and-coaching-secured-to-a.webp",
    "imageAlt": "Innosuisse grant and coaching secured to accelerate clinical validation",
    "paragraphs": [
      {
        "type": "p",
        "text": "Dexterous Endoscopes has secured the Innosuisse “Without Implementation Partner” grant together with Innosuisse Core Coaching, supporting the further development of its novel endoscope for ear, nose, and throat procedures, as well as future applications in urology and gastrointestinal interventions.",
        "links": []
      },
      {
        "type": "p",
        "text": "This support from Innosuisse, the Swiss Innovation Agency, represents a strong validation of the technological and entrepreneurial potential of the project, with a highly competitive selection process and a success rate of around 7%. We received support from Alliance in this grant application process. Alliance is a Swiss innovation office that connects companies with Swiss research institutions (like EPFL), helping them scope a project, find the right academic partner and get funding for it, for example through Innosuisse. The funding will be used to perform extensive preclinical trials with key opinion leaders across Europe, further validating the technology in real surgical settings.",
        "links": []
      }
    ],
    "imageFit": "contain"
  },
  {
    "slug": "dexterous-endoscopes-wins-venture-kick-stage-2",
    "title": "Dexterous Endoscopes wins Venture Kick Stage 2",
    "category": "Fundraising",
    "date": "October 8, 2025",
    "summary": "Dexterous Endoscopes has been awarded CHF 40,000 from Venture Kick Stage 2 to further advance the development of its novel endoscope for ear, nose, and throat procedures, as well as future…",
    "image": "/assets/news/13-dexterous-endoscopes-wins-venture-kick-sta.webp",
    "imageAlt": "Dexterous Endoscopes wins Venture Kick Stage 2",
    "paragraphs": [
      {
        "type": "p",
        "text": "Dexterous Endoscopes has been awarded CHF 40,000 from Venture Kick Stage 2 to further advance the development of its novel endoscope for ear, nose, and throat procedures, as well as future applications in urology and gastrointestinal interventions.",
        "links": []
      },
      {
        "type": "p",
        "text": "Following the successful completion of Stage 1, this achievement reflects strong validation from the Swiss startup ecosystem and continued confidence in the potential of our technology. Venture Kick supports high-potential startups across Switzerland, providing both funding and access to an extensive network of investors and experts.",
        "links": []
      },
      {
        "type": "p",
        "text": "The funding will be used to accelerate preclinical validation and refine the design of our endoscope in close collaboration with surgeons. This milestone brings us one step closer to enabling new minimally invasive procedures in difficult-to-reach areas and improving outcomes for both patients and healthcare providers.",
        "links": []
      },
      {
        "type": "p",
        "text": "Source: https://www.venturekick.ch/CHF-40000-for-adaptable-endoscopes-AIdriven-protein-optimization-and-nextgen-solar-installations",
        "links": []
      }
    ],
    "imageFit": "contain"
  },
  {
    "slug": "dexterous-endoscopes-wins-venture-kick-stage-1",
    "title": "Selected for Venture Kick Stage 1",
    "category": "Fundraising",
    "date": "August 21, 2025",
    "summary": "Dexterous Endoscopes has been selected as a winner of Venture Kick Stage 1, receiving CHF 10,000 in support.",
    "image": "/assets/news/14-dexterous-endoscopes-wins-venture-kick-sta.webp",
    "imageAlt": "Selected for Venture Kick Stage 1",
    "paragraphs": [
      {
        "type": "p",
        "text": "Dexterous Endoscopes has been selected as a winner of Venture Kick Stage 1, receiving CHF 10,000 in support. Venture Kick is one of Switzerland’s leading startup programs, designed to help early-stage companies validate their business case, engage with potential customers, and prepare for investment.",
        "links": []
      },
      {
        "type": "p",
        "text": "This milestone will help us further validate the clinical and commercial potential of our variable stiffness endoscopes for ENT surgery, strengthen our business strategy, and build the foundations for the next stages of Venture Kick.",
        "links": []
      },
      {
        "type": "p",
        "text": "The recognition by Venture Kick adds to the growing support behind our mission to make ENT surgeries faster, less invasive, and safer for patients.",
        "links": []
      },
      {
        "type": "p",
        "text": "🔗 Read more on Venture Kick",
        "links": [
          {
            "href": "https://www.venturekick.ch/CHF-10000-for-innovative-cycling-technology-adaptable-endoscopes-an-AIdriven-flat-hunting-app-smart-instrumentation-for-life-sciences-AIdriven-protein-optimization-and-nextgen-robotic-inspection?utm_source=chatgpt.com",
            "label": "Read more on Venture Kick"
          }
        ]
      }
    ],
    "imageFit": "contain"
  },
  {
    "slug": "dexterous-endoscopes-team-and-clinical-advisors-at-ers-2025-in-budapest-9vk67",
    "title": "Dexterous Endoscopes team and clinical advisors at ERS 2025 in Budapest",
    "category": "News",
    "date": "June 26, 2025",
    "summary": "Our team, alongside ENT clinical advisors Dr. Antoine Reinhard (Associate Physician, Head of the Rhinology Unit, CHUV) and Dr.",
    "image": "/assets/news/15-dexterous-endoscopes-team-and-clinical-adv.webp",
    "imageAlt": "Dexterous Endoscopes team and clinical advisors at ERS 2025 in Budapest",
    "paragraphs": [
      {
        "type": "p",
        "text": "Our team, alongside ENT clinical advisors Dr. Antoine Reinhard (Associate Physician, Head of the Rhinology Unit, CHUV) and Dr. Nicolas Glasson (Chief Resident, Rhinology Unit, CHUV), attended the European Rhinologic Society (ERS) 2025 Congress in Budapest, a leading forum for rhinology and skull-base surgery.",
        "links": []
      },
      {
        "type": "p",
        "text": "At the congress, we presented our variable stiffness endoscope to ENT specialists, gathered invaluable feedback from practicing surgeons, and initiated discussions that will lead to pilot studies in hospitals across Europe.",
        "links": []
      },
      {
        "type": "p",
        "text": "Participation in ERS 2025 reinforced our collaboration with the clinical community and brought us closer to our goal of delivering safer, faster, and less invasive ENT surgery solutions.",
        "links": []
      }
    ],
    "imageFit": "cover"
  },
  {
    "slug": "dexterous-endoscopes-awarded-bridge-poc-extension-and-innovation-booster-robotics-support-with-pilot-study-at-chuv",
    "title": "Dexterous Endoscopes awarded Bridge PoC Extension and Innovation Booster Robotics support with pilot study at CHUV",
    "category": "Fundraising",
    "date": "July 1, 2025",
    "summary": "Dexterous Endoscopes has received two new instruments to advance the development of its variable stiffness endoscopes for ENT surgery: an additional CHF 65,000 from the Bridge Proof of Concept…",
    "image": "/assets/news/16-dexterous-endoscopes-awarded-bridge-poc-ex.webp",
    "imageAlt": "Dexterous Endoscopes awarded Bridge PoC Extension and Innovation Booster Robotics support with pilot study at CHUV",
    "paragraphs": [
      {
        "type": "p",
        "text": "Dexterous Endoscopes has received two new instruments to advance the development of its variable stiffness endoscopes for ENT surgery: an additional CHF 65,000 from the Bridge Proof of Concept program and support from the Innovation Booster Robotics grant, which includes a pilot study at CHUV Hospital as the implementation partner.",
        "links": []
      },
      {
        "type": "p",
        "text": "The Bridge Proof of Concept extension will fund a series of preclinical trials, allowing the team to validate the technology across multiple clinical scenarios. The Innovation Booster Robotics (EBR) program requires an implementation partner who also contributes financially. In this case, CHUV Hospital joined as a partner, recognizing the potential of our technology to enable multiple new types of minimally invasive procedures. This collaboration has led to the establishment of a pilot study at CHUV, underlining the clinical interest in bringing our device closer to practice.",
        "links": []
      },
      {
        "type": "p",
        "text": "This support will accelerate progress toward a clinically validated device, strengthening both the technology and its adoption in real surgical practice.",
        "links": []
      }
    ],
    "imageFit": "contain"
  },
  {
    "slug": "dexterous-endoscopes-awarded-innovate4life-innosuisse-initial-coaching-and-enabled-by-design-support",
    "title": "Dexterous Endoscopes awarded Innovate4Life, Innosuisse Initial Coaching, and Enabled by Design support",
    "category": "Fundraising",
    "date": "January 10, 2025",
    "summary": "Dexterous Endoscopes has received three additional instruments to accelerate its development: the EPFL Innovate4Life (i4L) grant of CHF 30,000, the Innosuisse Initial Coaching grant, and support from…",
    "image": "/assets/news/17-dexterous-endoscopes-awarded-innovate4life.webp",
    "imageAlt": "Dexterous Endoscopes awarded Innovate4Life, Innosuisse Initial Coaching, and Enabled by Design support",
    "paragraphs": [
      {
        "type": "p",
        "text": "Dexterous Endoscopes has received three additional instruments to accelerate its development: the EPFL Innovate4Life (i4L) grant of CHF 30,000, the Innosuisse Initial Coaching grant, and support from the Enabled by Design program.",
        "links": []
      },
      {
        "type": "p",
        "text": "The Innovate4Life grant backs life sciences and healthcare projects with strong scientific excellence and commercial potential. Innosuisse Initial Coaching provides tailored expert guidance to early-stage startups, while Enabled by Design brings user-centered design expertise to strengthen usability and adoption.",
        "links": []
      },
      {
        "type": "p",
        "text": "This support will be used to grow the team with complementary medical device and design expertise from experienced advisors, strengthen the online presence of the project, and de-risk the device in terms of usability and performance.",
        "links": []
      },
      {
        "type": "p",
        "text": "These steps mark important progress toward making ENT surgeries faster, less invasive, and safer for patients.",
        "links": []
      }
    ],
    "imageFit": "contain"
  },
  {
    "slug": "dexterous-endoscopes-awarded-chf-130k-epfl-ignition-and-innogrant-funding",
    "title": "Dexterous Endoscopes awarded CHF 130k EPFL Ignition and Innogrant funding",
    "category": "Fundraising",
    "date": "October 1, 2024",
    "summary": "Dexterous Endoscopes has received two competitive funding instruments from EPFL Startup Launchpad: an Ignition Grant of CHF 30,000 and an Innogrant of CHF 100,000.",
    "image": "/assets/news/18-dexterous-endoscopes-awarded-chf-130k-epfl.webp",
    "imageAlt": "Dexterous Endoscopes awarded CHF 130k EPFL Ignition and Innogrant funding",
    "paragraphs": [
      {
        "type": "p",
        "text": "Dexterous Endoscopes has received two competitive funding instruments from EPFL Startup Launchpad: an Ignition Grant of CHF 30,000 and an Innogrant of CHF 100,000.",
        "links": []
      },
      {
        "type": "p",
        "text": "The Ignition Grant helps early-stage EPFL spin-offs validate their concepts, while the Innogrant provides seed funding to accelerate the transition of promising research into startups with market potential.",
        "links": []
      },
      {
        "type": "p",
        "text": "This funding will be used to grow the team with complementary medical device expertise, advance towards a minimally clinically viable product, and conduct the first preclinical cadaver trials to validate the clinical hypotheses behind our variable stiffness endoscopes.",
        "links": []
      },
      {
        "type": "p",
        "text": "These steps mark important progress toward making ENT surgeries faster, less invasive, and safer for patients.",
        "links": []
      }
    ],
    "imageFit": "contain"
  },
  {
    "slug": "bridge-proof-of-concept-grant",
    "title": "Dexterous Endoscopes secures CHF 130k Bridge Proof of Concept Grant",
    "category": "Fundraising",
    "date": "July 1, 2024",
    "summary": "We are proud to announce that Dexterous Endoscopes has been awarded the highly competitive Bridge Proof of Concept grant from the Swiss National Science Foundation (SNSF) and Innosuisse, amounting to…",
    "image": "/assets/news/19-bridge-proof-of-concept-grant.webp",
    "imageAlt": "Dexterous Endoscopes secures CHF 130k Bridge Proof of Concept Grant",
    "paragraphs": [
      {
        "type": "p",
        "text": "We are proud to announce that Dexterous Endoscopes has been awarded the highly competitive Bridge Proof of Concept grant from the Swiss National Science Foundation (SNSF) and Innosuisse, amounting to CHF 130,000.",
        "links": []
      },
      {
        "type": "p",
        "text": "The Bridge Proof of Concept program supports researchers in bringing their scientific results closer to the market. This grant will accelerate the translation of our technology from laboratory research to clinically relevant devices.",
        "links": []
      },
      {
        "type": "p",
        "text": "Initially developed as part of our work on variable stiffness catheters, our research has now evolved into next-generation variable stiffness endoscopes for ENT surgery. These devices can switch between soft and rigid modes, allowing surgeons to reach the most complex anatomical regions with greater safety, speed, and precision.",
        "links": []
      },
      {
        "type": "p",
        "text": "With the support of this grant, we will create the first prototype of our endoscope for bench testing, and by the end of the project, we plan to conduct our very first preclinical trial on cadavers.",
        "links": []
      },
      {
        "type": "p",
        "text": "This milestone reflects the strong potential of our technology to make ENT surgeries less invasive, faster, and safer for patients worldwide.",
        "links": []
      }
    ],
    "imageFit": "contain"
  }
];
