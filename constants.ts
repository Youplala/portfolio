
import { Project, Experience } from './types';

export const SOCIAL_LINKS = {
  github: 'https://github.com/youplala',
  linkedin: 'https://linkedin.com/in/eliebrosset',
  x: 'https://x.com/eliebrosset',
  resume: 'https://rxresu.me/eliebrosset/ai-product-engineer-portfolio'
};

export const PROJECTS: Project[] = [
  {
    id: '01',
    title: 'Dripin',
    description: 'Turn one outfit photo into a structured digital wardrobe, then get recommendations based on weather, context and wear history.',
    tags: ['Go', 'React Native', 'Gemini', 'PostgreSQL', 'MinIO'],
    imageUrl: '/dripin_screenshot.png',
    year: '2025 - Present',
    demoUrl: 'https://dripin.app',
    appStoreUrl: 'https://apps.apple.com/fr/app/dripin-dressing-styliste-ia/id6788119955'
  },
  {
    id: '02',
    title: 'Paris GO',
    description: 'An open-source iOS app for finding viewpoints photographed across Paris in 1970, recreating them today and comparing the city across time.',
    tags: ['React Native', 'Expo', 'TypeScript', 'Maps', 'Open Data'],
    imageUrl: '/paris-go_screenshot.png',
    year: '2026',
    githubUrl: 'https://github.com/Youplala/parisgo'
  },
  {
    id: '03',
    title: 'Parisdle',
    description: 'A free daily geography game. Pinpoint where five photos of Paris were taken in 1970, then compare each location with its present-day view.',
    tags: ['JavaScript', 'MapLibre', 'Cloudflare Workers', 'D1'],
    imageUrl: '/parisdle-arcade.webp',
    year: '2026',
    demoUrl: 'https://parisdle.eliebrosset.com/',
    demoLabel: 'Play Parisdle',
    githubUrl: 'https://github.com/Youplala/parisgo/tree/main/apps/web'
  },
  {
    id: '04',
    title: 'HomeARt',
    description: 'A native iOS app for previewing art at true scale on your own walls, customizing frames and composing gallery walls in augmented reality.',
    tags: ['SwiftUI', 'RealityKit', 'ARKit', 'LiDAR', 'iOS'],
    imageUrl: '/homeart_screenshot.png',
    year: '2026'
  },
  {
    id: '05',
    title: 'Kynto',
    description: 'Built the complete AI layer for a recruitment platform, including candidate matching, scoring, document retrieval and recruitment workflows.',
    tags: ['FastAPI', 'LangChain', 'Vertex AI', 'RAG', 'Cloud Run'],
    imageUrl: '/kynto_screenshot.png',
    year: '2026',
    demoUrl: 'https://kyntoai.com'
  },
  {
    id: '06',
    title: 'ChartGPT',
    description: '1st place in Plotly\'s Dash-GPT Challenge. Turns natural-language questions into interactive charts, with 25k+ downloads.',
    tags: ['Python', 'Dash', 'Plotly', 'LLMs', 'HuggingFace'],
    imageUrl: '/chartgpt_screenshot.png',
    year: '2023',
    githubUrl: 'https://github.com/Youplala/chartgpt',
    demoUrl: 'https://chartgpt.brosset.li/'
  }
];

export const EXPERIENCES: Experience[] = [
  {
    company: 'Advanced Schema',
    role: 'Software Engineer',
    period: '2023 - Present',
    description: 'Built a production YOLO pipeline, NestJS services processing thousands of files per day, and workflow automation for systems serving 200k employees. Scaled Louis Vuitton\'s Java, Kafka and PostgreSQL transaction repository globally, migrating 170M transactions.'
  },
  {
    company: 'Humanitics.ai',
    role: 'Machine Learning Engineer',
    period: '2022 - 2023',
    description: 'Built ChartGPT, an LLM-powered visualization library with 25k+ downloads and a first-place Plotly Challenge win. Reduced MAPE by 25% on a retail traffic forecasting model for Lacoste.'
  },
  {
    company: 'Learning Planet Institute',
    role: 'Data Science Research Intern',
    period: '2021',
    description: 'Analyzed 400k French PhD theses and built NLP pipelines for concept extraction and domain classification using SVM and deep learning.'
  }
];
