// ---------------------------------------------------------------------------
// EDIT YOUR PORTFOLIO HERE
// Everything visitors read or click lives in this one file. Replace the
// placeholder links, project details and images, then redeploy.
// ---------------------------------------------------------------------------

// Contact details and the 3D model shown in the About section.
export const CONFIG = {
  name: 'Muddada Yaswanth Dora',

  // TODO: replace with your real email address.
  email: 'muddadamyaswanthdora@gmail.com',

  // TODO: replace with your GitHub and LinkedIn profile URLs.
  github: 'https://github.com/yaswanthdora',
  linkedin: 'https://www.linkedin.com/in/m-yaswanth-dora-99b4523b2',

  // Your profile photograph in the About section. Save it as
  // public/images/profile.jpg; a fallback shows if the file is missing.
  profileImage: '/images/profile.jpg',

  // Currently points at the ToyCar sample model from the React Bits docs.
  // Once you add your own file at public/model.glb, change this to '/model.glb'.
  modelUrl:
    'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/ToyCar/glTF-Binary/ToyCar.glb'
};

// The interactive "How a web app fits together" stack in the hero.
// Keep them in this order: top of the stack to bottom.
export const STACK = [
  {
    id: 'frontend',
    name: 'Frontend',
    role: 'What visitors see',
    description:
      'The part of the app people actually click, read and type into.',
    tools: ['HTML', 'CSS', 'JavaScript', 'React.js']
  },
  {
    id: 'api',
    name: 'API',
    role: 'How the parts talk',
    description:
      'The contract that lets the browser ask the backend for data and get a predictable answer.',
    tools: ['REST', 'JSON']
  },
  {
    id: 'backend',
    name: 'Backend',
    role: 'The logic',
    description:
      'The server-side code that checks requests, applies the rules and decides what happens next.',
    tools: ['Node.js', 'Python']
  },
  {
    id: 'database',
    name: 'Database',
    role: 'Where data lives',
    description:
      'The durable store where accounts, posts and every other record live between requests.',
    tools: ['MySQL', 'Supabase', 'MongoDB']
  }
];

// About section copy and the four interest notes.
export const ABOUT = {
  paragraphs: [
    'I’m Muddada Yaswanth Dora, an engineering student and full-stack developer. I build web applications with Python and JavaScript, and I call myself a vibe coder: I move fast with AI tools while making sure I understand the fundamentals underneath.',
    'Right now I’m learning machine learning with Python and exploring data science. I’m also drawn to entrepreneurship — how a well-built product becomes something people actually use.'
  ],
  interests: [
    {
      title: 'Web development',
      description: 'Building fast, accessible interfaces and the APIs behind them.'
    },
    {
      title: 'Machine learning with Python (currently learning)',
      description: 'Exploring models, data and the ideas that make them work.'
    },
    {
      title: 'Data science',
      description: 'Turning raw data into clear answers and useful decisions.'
    },
    {
      title: 'Entrepreneurship',
      description: 'Spotting problems worth solving and shipping products people use.'
    }
  ]
};

// Skills section. Add or remove groups and chips freely.
export const SKILLS = [
  {
    id: 'languages',
    title: 'Languages',
    items: ['Python', 'JavaScript', 'SQL', 'HTML', 'CSS']
  },
  {
    id: 'frameworks',
    title: 'Frameworks',
    items: ['React.js', 'Node.js']
  },
  {
    id: 'databases',
    title: 'Databases',
    items: ['MySQL', 'Supabase', 'MongoDB']
  },
  {
    id: 'tools',
    title: 'Tools',
    items: ['GitHub', 'Git', 'Canva', 'Netlify']
  }
];

// Projects section. Leave demoUrl or sourceUrl as '' to hide that link.
// The three rows below are placeholders: swap in your real work.
export const PROJECTS = [
  {
    id: 'project-one',
    title: 'Project one',
    description: 'Placeholder: replace with your project',
    tech: ['React.js', 'Node.js', 'MySQL'],
    demoUrl: '',
    sourceUrl: ''
  },
  {
    id: 'project-two',
    title: 'Project two',
    description: 'Placeholder: replace with your project',
    tech: ['Python', 'Supabase'],
    demoUrl: '',
    sourceUrl: ''
  },
  {
    id: 'project-three',
    title: 'Project three',
    description: 'Placeholder: replace with your project',
    tech: ['JavaScript', 'MongoDB'],
    demoUrl: '',
    sourceUrl: ''
  }
];

// Images that orbit behind the Projects list. They are decorative.
// Swap these for real screenshots in public/projects/ (or use full URLs).
export const ORBIT_IMAGES = [
  { src: '/projects/project-1.svg', alt: 'Placeholder preview of an analytics dashboard' },
  { src: '/projects/project-2.svg', alt: 'Placeholder preview of a task board' },
  { src: '/projects/project-3.svg', alt: 'Placeholder preview of a landing page' },
  { src: '/projects/project-4.svg', alt: 'Placeholder preview of a data chart' },
  { src: '/projects/project-5.svg', alt: 'Placeholder preview of a chat app' },
  { src: '/projects/project-6.svg', alt: 'Placeholder preview of a storefront' }
];
