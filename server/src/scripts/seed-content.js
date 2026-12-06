import { connectDb, disconnectDb } from '../config/db.js';
import { getOrCreateSiteSettings } from '../models/SiteSettings.js';
import { Skill } from '../models/Skill.js';
import { Project } from '../models/Project.js';
import { Experience } from '../models/Experience.js';
import { Education } from '../models/Education.js';
import { makeSlug } from '../utils/slugify.js';

const skillSeeds = [
  // Development
  ['JavaScript', 'Development'],
  ['React', 'Development'],
  ['Node.js', 'Development'],
  ['Express', 'Development'],
  ['MongoDB', 'Development'],
  ['REST APIs', 'Development'],
  ['Tailwind CSS', 'Development'],
  ['Git and GitHub', 'Development'],
  ['Firebase', 'Development'],
  ['Cloudinary', 'Development'],
  ['Chart.js / Recharts', 'Development'],
  // Textile / merchandising
  ['Garment merchandising', 'Textile & Merchandising'],
  ['Buyer order handling', 'Textile & Merchandising'],
  ['Textile materials and yarn composition', 'Textile & Merchandising'],
  ['Garment production processes', 'Textile & Merchandising'],
  ['Shipment and CBM basics', 'Textile & Merchandising'],
  ['Fabric and garment testing concepts', 'Textile & Merchandising'],
  // Tools
  ['VS Code', 'Tools'],
  ['Git Bash', 'Tools'],
  ['OpenCode CLI', 'Tools'],
  ['Figma', 'Tools'],
].map(([name, category], i) => ({
  name,
  category,
  sortOrder: i,
  isVisible: false, // owner confirms before publishing
}));

const projectSeeds = [
  {
    title: 'Revenue Management App',
    shortDescription: 'MERN-based data-entry and revenue management system concept with role-based access and dashboards.',
    description:
      'Draft project record. Add confirmed role, features, screenshots, dates, and links before publishing. Suggested scope: admin/adviser roles, dashboards, financial tables, filters, and exports.',
    category: 'Web Application',
    technologies: ['MongoDB', 'Express', 'React', 'Node.js'],
    featured: true,
  },
  {
    title: 'FiberFantasia',
    shortDescription: 'Textile art and craft sharing platform concept.',
    description: 'Draft project record. Add confirmed description, screenshots, and links before publishing.',
    category: 'Web Application',
    technologies: ['React', 'Node.js'],
    featured: false,
  },
  {
    title: 'Work Finder',
    shortDescription: 'Job-searching and bidding platform concept.',
    description: 'Draft project record. Add confirmed description, screenshots, and links before publishing.',
    category: 'Web Application',
    technologies: ['React', 'Node.js'],
    featured: false,
  },
  {
    title: 'FreeFood BD',
    shortDescription: 'Food-related web application concept.',
    description: 'Draft project record. Add confirmed description, screenshots, and links before publishing.',
    category: 'Web Application',
    technologies: ['React'],
    featured: false,
  },
  {
    title: 'Bistro',
    shortDescription: 'Restaurant/fast-food web application concept.',
    description: 'Draft project record. Add confirmed description, screenshots, and links before publishing.',
    category: 'Web Application',
    technologies: ['React'],
    featured: false,
  },
  {
    title: 'Manami Fashions Website',
    shortDescription: 'Corporate website concept with an admin CMS.',
    description: 'Draft project record. Add confirmed description, screenshots, and links before publishing.',
    category: 'Business Website',
    technologies: ['React', 'Node.js', 'MongoDB'],
    featured: false,
  },
  {
    title: 'Bangladesh E-commerce Platform',
    shortDescription: 'Marketplace concept with BDT pricing and Bangla support.',
    description: 'Draft project record. Add confirmed description, screenshots, and links before publishing.',
    category: 'E-commerce',
    technologies: ['React', 'Node.js', 'MongoDB'],
    featured: false,
  },
].map((p, i) => ({
  ...p,
  slug: makeSlug(p.title),
  status: 'draft',
  sortOrder: i,
  isVisible: undefined,
}));

const experienceSeeds = [
  {
    company: 'Manami Fashions Ltd.',
    role: 'Trainee Merchandiser',
    employmentType: 'Trainee',
    location: '',
    startDate: '',
    endDate: '',
    isCurrent: true,
    description:
      'Draft entry. Confirm title, start date, current status, location, and responsibilities before publishing.',
    achievements: [],
    sortOrder: 0,
    isVisible: false,
  },
];

const educationSeeds = [
  {
    institution: 'Rangpur Textile Engineering College (affiliated with BUTEX) — confirm exact display name',
    degree: 'B.Sc. in Textile Engineering',
    field: 'Textile Engineering',
    startDate: '',
    endDate: '',
    description: 'Draft entry. Confirm graduation status, dates, and official institution name before publishing.',
    sortOrder: 0,
    isVisible: false,
  },
];

async function seedIfEmpty(Model, docs, label) {
  const count = await Model.countDocuments();
  if (count > 0) {
    console.log(`${label}: ${count} existing, skipped.`);
    return;
  }
  await Model.insertMany(docs);
  console.log(`${label}: inserted ${docs.length} draft records.`);
}

async function main() {
  await connectDb();
  const settings = await getOrCreateSiteSettings();
  // Seed owner/profile fields from env only when they are still empty (never overwrite admin edits).
  const fromEnv = {
    ownerName: process.env.OWNER_NAME,
    siteName: process.env.OWNER_NAME,
    headline: process.env.OWNER_HEADLINE,
    shortIntro: process.env.OWNER_SHORT_INTRO,
    aboutSummary: process.env.OWNER_ABOUT,
    footerText: process.env.OWNER_NAME ? `© ${new Date().getFullYear()} ${process.env.OWNER_NAME}. All rights reserved.` : undefined,
    contact: {
      email: process.env.OWNER_EMAIL,
      phone: process.env.OWNER_PHONE,
      location: process.env.OWNER_LOCATION,
      showLocation: process.env.OWNER_SHOW_LOCATION === 'true',
    },
    socialLinks: {
      github: process.env.SOCIAL_GITHUB,
      linkedin: process.env.SOCIAL_LINKEDIN,
      facebook: process.env.SOCIAL_FACEBOOK,
      x: process.env.SOCIAL_X,
      website: process.env.SOCIAL_WEBSITE,
    },
  };
  const set = (path, value) => {
    if (value === undefined || value === '') return;
    const parts = path.split('.');
    let cur = settings;
    for (let i = 0; i < parts.length - 1; i++) cur = cur[parts[i]];
    const leaf = parts[parts.length - 1];
    if (!cur[leaf]) cur[leaf] = value;
  };
  set('ownerName', fromEnv.ownerName);
  set('siteName', fromEnv.siteName);
  set('headline', fromEnv.headline);
  set('shortIntro', fromEnv.shortIntro);
  set('aboutSummary', fromEnv.aboutSummary);
  set('footerText', fromEnv.footerText);
  set('contact.email', fromEnv.contact.email);
  set('contact.phone', fromEnv.contact.phone);
  set('contact.location', fromEnv.contact.location);
  if (!settings.contact) settings.contact = {};
  if (fromEnv.contact.showLocation && settings.contact.showLocation === false) settings.contact.showLocation = true;
  for (const [k, v] of Object.entries(fromEnv.socialLinks)) set(`socialLinks.${k}`, v);
  await settings.save();
  console.log('Site settings ensured:', settings.singleton);

  await seedIfEmpty(Skill, skillSeeds, 'Skills');
  await seedIfEmpty(Project, projectSeeds, 'Projects');
  await seedIfEmpty(Experience, experienceSeeds, 'Experience');
  await seedIfEmpty(Education, educationSeeds, 'Education');

  console.log('Draft seed complete. All seeded content is hidden/draft until confirmed.');
  await disconnectDb();
}

main().catch(async (err) => {
  console.error(err);
  await disconnectDb().catch(() => {});
  process.exit(1);
});
