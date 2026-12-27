import { HEADLINE } from './site';

/** Product Designer master (template v2), approved by Ryan on December 16, 2026.
 * The headline is the site's own (data/site.ts), in the PDF too, since December 27; the rest is copied word for word from Masters_v2/Product_Designer.json in Ryan's applications folder (outside this repo).
 * public/Ryan-DeBoer-Resume.pdf is the same master built with "public": true, which drops the phone.
 * Keep this copy aligned with that PDF when replacing the master.
 */
export interface ResumeBullet { text: string; emphasis?: string; }
export interface ResumeEntry {
  name: string;
  title: string;
  dates: string;
  location?: string;
  summary?: string;
  bullets: ResumeBullet[];
  href?: string;
}
export interface ResumeLink { label: string; href: string; }
export interface ResumeQuote { quote: string; name: string; role: string; }

export const RESUME: {
  title: string;
  downloadHref: string;
  downloadFilename: string;
  startHere: string;
  summary: string;
  skills: { label: string; text: string }[];
  experience: ResumeEntry[];
  projects: ResumeEntry[];
  education: string[];
  selected: ResumeLink[];
  selectedNote: string;
  recommendations: ResumeQuote[];
} = {
  "title": HEADLINE,
  "downloadHref": "/Ryan-DeBoer-Resume.pdf?v=2026-12-27",
  "downloadFilename": "Ryan_DeBoer_Product_Designer_Resume.pdf",
  "startHere": "/lab/fitment-confidence/",
  "summary": "I design clear product experiences for complex shopping and decision-making workflows, including WheelRack, the dealer tool I led from vehicle selection through checkout. More than a decade at Tire Rack spans product design, reusable systems, and hands-on web implementation. I use analytics, stakeholder input, and working prototypes to make decisions, then stay through QA. My current workflow combines Claude Code and Figma MCP with direct review of design, behavior, and implementation.",
  "skills": [
    {
      "label": "Product design",
      "text": "UX/UI, interaction design, information architecture, user flows, prototyping."
    },
    {
      "label": "Evidence and delivery",
      "text": "Adobe Analytics, stakeholder input, accessibility, implementation QA, iteration."
    },
    {
      "label": "Systems and tools",
      "text": "Figma, Figma Variables, Storybook collaboration, AEM, Experience Fragments."
    },
    {
      "label": "Prototyping and AI",
      "text": "Coded prototypes, HTML/CSS/SCSS, Claude Code, Figma MCP, agent-assisted React Native."
    }
  ],
  "experience": [
    {
      "name": "Tire Rack",
      "title": "Senior Web Designer (Product Design & Design Systems)",
      "dates": "May 2021 - Present",
      "location": "South Bend, IN",
      "summary": "Lead product and interface design across ecommerce, dealer workflows, reusable content systems, and internal tools, working with UX, engineering, analytics, SEO, and content teams.",
      "bullets": [
        {
          "text": "Led the WheelRack dealer journey from vehicle selection through checkout, including dependent and invalid fitment states, and built its first design system: 200+ tokens and 50+ Storybook-integrated components. Partnered with a senior React developer on implementation; the framework was later extended into Wholesale.",
          "emphasis": "200+ tokens and 50+ Storybook-integrated components"
        },
        {
          "text": "Redesigned 30+ tire category pages around a shared comparison, icon, and content system. First-month results included up to 50% conversion lift on top pages and up to 400% category-entry growth versus the prior month.",
          "emphasis": "up to 50% conversion lift"
        },
        {
          "text": "Chose a two-tier, 32-icon system instead of 90 one-off icons; the library later grew past 100. Shipped comparison charts with reduced-motion support, screen-reader labels, and a text fallback.",
          "emphasis": "two-tier, 32-icon system"
        },
        {
          "text": "Set the rules for an AEM component library that Claude Code built and checked in Figma over the Figma MCP connection: 44 component sets and 129 variables carrying the Sass names, 23 sets on Code Connect. Three weeks; the same job took four months by hand in 2021.",
          "emphasis": "44 component sets and 129 variables"
        },
        {
          "text": "Designed and built 50+ landing pages, then converted recurring patterns into governed AEM templates. Delivery for complex pages moved from about a month to 1-2 weeks; two junior designers now use the system.",
          "emphasis": "from about a month to 1-2 weeks"
        },
        {
          "text": "Helped lead the design department through three years without a head of design: onboarded two designers, led a team of four, reviewed designers' work, and built a Figma starter template and four internal plugins that put brand standards in the hands of 15+ Web and UX designers.",
          "emphasis": "three years without a head of design"
        },
        {
          "text": "Co-founded and led an internal professional development program serving approximately 90 digital team members, creating structured learning opportunities across technical, product, and leadership disciplines.",
          "emphasis": "approximately 90 digital team members"
        },
        {
          "text": "Partnered with AEM engineers on 10+ reusable components, defining fields, variants, responsive behavior, and accessibility requirements and writing production Sass. WebPageTest measured 60% faster loads on pages using the new components.",
          "emphasis": "60% faster loads"
        }
      ]
    },
    {
      "name": "Tire Rack",
      "title": "Web Designer",
      "dates": "2014 - 2021",
      "location": "South Bend, IN",
      "bullets": [
        {
          "text": "Owned responsive ecommerce UI from visual design through HTML/CSS/SCSS implementation, collaborating with engineering, SEO, content, and analytics.",
          "emphasis": "HTML/CSS/SCSS implementation"
        },
        {
          "text": "Created reusable page and component patterns in AEM and maintained visual consistency within production constraints."
        }
      ]
    },
    {
      "name": "Round 2 Corp",
      "title": "Designer",
      "dates": "2013 - 2014",
      "bullets": [
        {
          "text": "Created brand, packaging, and product graphics with an emphasis on typography, composition, and production accuracy."
        }
      ]
    }
  ],
  "projects": [
    {
      "name": "PlayDraft",
      "title": "Independent Product Designer & Agent-Assisted Builder",
      "dates": "2026 - Present",
      "bullets": [
        {
          "text": "Owned product strategy, brand, game design, UX/UI, and release QA for an iPhone social drafting game. Reached TestFlight in 12 weeks and released the app on the App Store.",
          "emphasis": "TestFlight in 12 weeks"
        },
        {
          "text": "Replaced next-day community voting with instant scoring after playing the working product revealed that casual groups needed a result in one session."
        },
        {
          "text": "Directed an agent-assisted React Native, Expo, and TypeScript build; reviewed behavior, state handling, and the working app before release."
        }
      ],
      "href": "/work/playdraft/"
    },
    {
      "name": "LoopStack",
      "title": "Independent Product Designer & Agent-Assisted Builder",
      "dates": "2026 - Present",
      "bullets": [
        {
          "text": "Designed an iOS pattern-review experience that compares predicted and observed glucose responses. The TestFlight build uses 90 days of HealthKit CGM history."
        },
        {
          "text": "Separated patterns ready to review from those still building evidence, keeping source context and confidence visible. Framed outputs for reflection and care-team discussion, never dosing advice."
        }
      ],
      "href": "/work/loopstack/"
    }
  ],
  "education": [
    "Bachelor of Fine Arts, Graphic Design | Kendall College of Art and Design",
    "Minor in Web Animation"
  ],
  "selected": [
    {
      "label": "Fitment prototype (open)",
      "href": "/lab/fitment-confidence/"
    },
    {
      "label": "PlayDraft (open)",
      "href": "/work/playdraft/"
    },
    {
      "label": "WheelRack",
      "href": "/work/wheelrack/"
    },
    {
      "label": "Tire categories",
      "href": "/work/tire-categories/"
    }
  ],
  "selectedNote": "Employer-work case studies use the portfolio password #showWork.",
  "recommendations": [
    {
      "quote": "A team or role that lets him lead projects across technical and nontechnical teams would truly flourish with him in the seat.",
      "name": "Adam Payne",
      "role": "Web Design Manager, Tire Rack"
    },
    {
      "quote": "Any product team would be better with him on it.",
      "name": "Cheryl Carpenter",
      "role": "React Front-End Developer, Tire Rack (WheelRack build partner)"
    }
  ]
};
