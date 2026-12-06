/**
 * Apply the owner's confirmed portfolio content.
 *
 * Source of truth: the owner-supplied CV (client/assets) plus the name/headline
 * and intro confirmed by the owner. Running this script is intentionally
 * idempotent: it upserts the records below and republishes only this verified
 * set. Draft records created by seed-content.js stay hidden.
 *
 * Usage:
 *   npm run content:apply -w server
 */
import { connectDb, disconnectDb } from '../config/db.js';
import { getOrCreateSiteSettings } from '../models/SiteSettings.js';
import { Skill } from '../models/Skill.js';
import { Project } from '../models/Project.js';
import { Experience } from '../models/Experience.js';
import { Education } from '../models/Education.js';
import { Certificate } from '../models/Certificate.js';
import { ChatFAQ } from '../models/ChatFAQ.js';
import { makeSlug } from '../utils/slugify.js';

const OWNER = {
  name: 'Mohmmad Monir',
  headline: 'MERN Web Developer',
  intro:
    'Passionate Full Stack Developer with 3 years of experience crafting scalable, intuitive applications. Skilled in React, Node.js, Express, MongoDB, and the modern ecosystem including Redux, TypeScript, Tailwind, and JWT. Driven to build high-quality products and grow in collaborative environments.',
  email: 'zamancontacts@gmail.com',
  phone: '+8801521578194',
  location: 'Rangpur, Bangladesh',
  github: 'https://github.com/lelin171046',
  linkedin: 'https://www.linkedin.com/in/m-monir-z/',
  resumeUrl: '/resume/mohmmad-monir-cv.pdf',
  resumeFileName: 'Mohmmad-Monir-CV.pdf',
};

const SEO_DESCRIPTION =
  'MERN web developer with 3 years of experience building scalable web applications using React, Node.js, Express, MongoDB, TypeScript, and Tailwind CSS.';

const skillSeeds = [
  // Frontend
  { name: 'JavaScript', category: 'Frontend', sortOrder: 0 },
  { name: 'React.js', category: 'Frontend', sortOrder: 1 },
  { name: 'Next.js', category: 'Frontend', sortOrder: 2 },
  { name: 'Three.js', category: 'Frontend', sortOrder: 3 },
  { name: 'HTML5', category: 'Frontend', sortOrder: 4 },
  { name: 'CSS3', category: 'Frontend', sortOrder: 5 },
  { name: 'Tailwind CSS', category: 'Frontend', sortOrder: 6 },
  { name: 'Redux', category: 'Frontend', sortOrder: 7 },
  { name: 'TypeScript', category: 'Frontend', sortOrder: 8 },
  // Backend
  { name: 'Node.js', category: 'Backend', sortOrder: 10 },
  { name: 'Express.js', category: 'Backend', sortOrder: 11 },
  { name: 'NextAuth', category: 'Backend', sortOrder: 12 },
  { name: 'Firebase', category: 'Backend', sortOrder: 13 },
  { name: 'JWT Authentication', category: 'Backend', sortOrder: 14 },
  // Database
  { name: 'MongoDB', category: 'Database', sortOrder: 20 },
  { name: 'MySQL', category: 'Database', sortOrder: 21 },
  // Tools
  { name: 'Git & GitHub', category: 'Tools', sortOrder: 30 },
  { name: 'Chrome DevTools', category: 'Tools', sortOrder: 31 },
  { name: 'Postman', category: 'Tools', sortOrder: 32 },
  { name: 'Figma', category: 'Tools', sortOrder: 33 },
  { name: 'Visual Studio Code', category: 'Tools', sortOrder: 34 },
  { name: 'Netlify', category: 'Tools', sortOrder: 35 },
  { name: 'Vercel', category: 'Tools', sortOrder: 36 },
];

const projectSeeds = [
  {
    title: 'AdGift.shop E-commerce Website',
    shortDescription:
      'A responsive e-commerce website with product listings, intuitive navigation, and a streamlined shopping flow.',
    description:
      'Developed a responsive e-commerce website with product listings, intuitive navigation, and seamless online shopping functionality.',
    role: 'Full Stack Web Developer',
    category: 'E-commerce',
    technologies: ['JavaScript', 'React.js', 'Tailwind CSS'],
    liveUrl: 'https://www.adgift.shop',
    featured: true,
    sortOrder: 0,
    seo: {
      title: 'AdGift.shop E-commerce Website',
      description:
        'Responsive e-commerce website with product listings, intuitive navigation, and a streamlined online shopping experience.',
    },
  },
  {
    title: 'Manami Fashions — Garments Portfolio Website',
    shortDescription:
      'A responsive garments portfolio website developed to present Manami Fashions and its work online.',
    description:
      'Developed a garments portfolio website for Manami Fashions with a responsive layout designed to present the company clearly to visitors.',
    role: 'Full Stack Web Developer',
    category: 'Business Website',
    technologies: ['JavaScript', 'React.js', 'Tailwind CSS'],
    liveUrl: 'https://manami-fashions-git-main-moniruzzaman-lelins-projects.vercel.app',
    featured: false,
    sortOrder: 1,
    seo: {
      title: 'Manami Fashions — Garments Portfolio Website',
      description:
        'A responsive garments portfolio website for Manami Fashions, built to present the company and its work online.',
    },
  },
  {
    title: 'BongoIT — Portfolio Website',
    shortDescription:
      'A portfolio website for a digital IT service center offering content creation, video editing, and YouTube management.',
    description:
      'Developed a complete portfolio website for BongoIT, a digital IT service center that offers content creation, video editing, and YouTube management.',
    role: 'Full Stack Web Developer',
    category: 'Business Website',
    technologies: ['JavaScript', 'React.js', 'Tailwind CSS'],
    liveUrl: 'https://lovely-cassata-30993c.netlify.app/',
    featured: true,
    sortOrder: 2,
    seo: {
      title: 'BongoIT — Portfolio Website',
      description:
        'Portfolio website for BongoIT, a digital IT service center offering content creation, video editing, and YouTube management.',
    },
  },
];

const experienceSeeds = [
  {
    company: 'Manami Fashions Ltd.',
    role: 'Merchandiser',
    employmentType: 'Full-time',
    location: 'Rangpur, Bangladesh',
    startDate: '2026-01',
    endDate: '',
    isCurrent: true,
    description: '',
    achievements: [],
    sortOrder: 0,
  },
  {
    company: 'BongoIT',
    role: 'Co-Founder & IT Specialist',
    employmentType: '',
    location: '',
    startDate: '2022-01',
    endDate: '',
    isCurrent: true,
    description:
      'Co-founded a digital IT service center providing content creation, video editing, and YouTube channel management.',
    achievements: [],
    sortOrder: 1,
  },
  {
    company: 'Hult Prize — Campus Round',
    role: 'IT Director & Organizing Committee',
    employmentType: '',
    location: '',
    startDate: '2024-07',
    endDate: '2024-08',
    isCurrent: false,
    description: 'Managed IT infrastructure and event management.',
    achievements: [],
    sortOrder: 2,
  },
];

const educationSeeds = [
  {
    institution: 'Rangpur Textile Engineering College',
    degree: 'B.Sc. in Textile Engineering',
    field: 'Fabric Engineering',
    startDate: '2021',
    endDate: 'Present',
    description: 'CGPA: 3.02 out of 4.00.',
    sortOrder: 0,
  },
  {
    institution: 'Collectorate School & College, Rangpur',
    degree: 'Higher School Certificate (HSC)',
    field: 'Science',
    startDate: '',
    endDate: '2019',
    description: 'GPA 5.00 out of 5.00 (Science).',
    sortOrder: 1,
  },
  {
    institution: 'Burirhat High School, Rangpur',
    degree: 'Secondary School Certificate (SSC)',
    field: 'Science',
    startDate: '',
    endDate: '2017',
    description: 'GPA 5.00 out of 5.00 (Science).',
    sortOrder: 2,
  },
];

const certificateSeeds = [
  {
    title: 'Introduction to 2D Animation',
    issuer: 'Grameenphone Academy',
    issueDate: '2025-11',
    credentialUrl: '',
    sortOrder: 0,
  },
];

const faqSeeds = [
  {
    question: 'What does Mohmmad Monir do?',
    answer:
      'Mohmmad Monir is a MERN web developer with 3 years of experience building scalable, intuitive web applications. He works with React, Node.js, Express, MongoDB, TypeScript, Tailwind CSS, and JWT authentication.',
    tags: ['about', 'role'],
    sortOrder: 0,
  },
  {
    question: 'What is his tech stack?',
    answer:
      'His stack includes React.js, Next.js, Node.js, Express.js, MongoDB, MySQL, TypeScript, Tailwind CSS, Redux, NextAuth, Firebase, and JWT authentication. He also uses Git and GitHub, Postman, Figma, Vercel, and Netlify.',
    tags: ['skills', 'stack'],
    sortOrder: 1,
  },
  {
    question: 'What projects has he built?',
    answer:
      'Published projects include AdGift.shop (e-commerce), the Manami Fashions garments portfolio website, and the BongoIT portfolio website. Each project page includes the live link.',
    tags: ['projects'],
    sortOrder: 2,
  },
  {
    question: 'What experience does he have?',
    answer:
      'He works as a Merchandiser at Manami Fashions Ltd. (January 2026 to present), is Co-Founder & IT Specialist at BongoIT (January 2022 to present), and served as IT Director & Organizing Committee for the Hult Prize campus round (July to August 2024).',
    tags: ['experience', 'work'],
    sortOrder: 3,
  },
  {
    question: 'What is his educational background?',
    answer:
      'He is studying B.Sc. in Textile Engineering (Fabric Engineering) at Rangpur Textile Engineering College. He completed HSC at Collectorate School & College, Rangpur, and SSC at Burirhat High School, Rangpur.',
    tags: ['education'],
    sortOrder: 4,
  },
  {
    question: 'How can I contact him?',
    answer:
      'You can email zamancontacts@gmail.com or use the contact form on this site. He is based in Rangpur, Bangladesh.',
    tags: ['contact'],
    sortOrder: 5,
  },
  {
    question: 'Is he available for work?',
    answer:
      'He is open to freelance projects, collaboration, and opportunities where web development and textile operations meet. Use the contact page to discuss a project or role.',
    tags: ['availability', 'contact'],
    sortOrder: 6,
  },
];

async function applySettings() {
  const settings = await getOrCreateSiteSettings();
  settings.ownerName = OWNER.name;
  settings.siteName = OWNER.name;
  settings.headline = OWNER.headline;
  settings.shortIntro = OWNER.intro;
  settings.aboutSummary = OWNER.intro;
  settings.footerText = `© ${new Date().getFullYear()} ${OWNER.name}. All rights reserved.`;
  settings.contact = {
    ...(settings.contact?.toObject?.() || settings.contact || {}),
    email: OWNER.email,
    phone: OWNER.phone,
    location: OWNER.location,
    showLocation: true,
    formEnabled: true,
  };
  settings.socialLinks = {
    ...(settings.socialLinks?.toObject?.() || settings.socialLinks || {}),
    github: OWNER.github,
    linkedin: OWNER.linkedin,
  };
  settings.seoDefaults = {
    ...(settings.seoDefaults?.toObject?.() || settings.seoDefaults || {}),
    title: `${OWNER.name} | ${OWNER.headline}`,
    description: SEO_DESCRIPTION,
  };
  settings.chatbotSettings = {
    ...(settings.chatbotSettings?.toObject?.() || settings.chatbotSettings || {}),
    enabled: true,
    greeting: `Hi! I can help you learn about ${OWNER.name}'s background, skills, and projects.`,
  };
  settings.resume = {
    url: OWNER.resumeUrl,
    publicId: '',
    fileName: OWNER.resumeFileName,
  };
  await settings.save();
  console.log(`Site settings applied for ${settings.ownerName}.`);
}

async function applySkills() {
  await Skill.updateMany({}, { $set: { isVisible: false } });
  // Normalise names from the earlier draft seed so they update instead of duplicating.
  const renames = [
    ['React', 'React.js'],
    ['Express', 'Express.js'],
    ['Git and GitHub', 'Git & GitHub'],
    ['VS Code', 'Visual Studio Code'],
  ];
  for (const [from, to] of renames) {
    await Skill.updateMany({ name: from }, { $set: { name: to } });
  }
  for (const skill of skillSeeds) {
    await Skill.findOneAndUpdate(
      { name: skill.name },
      { $set: { ...skill, isVisible: true } },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    );
  }
  console.log(`Skills: ${skillSeeds.length} published.`);
}

async function applyProjects() {
  for (const project of projectSeeds) {
    const slug = makeSlug(project.title);
    const existing = await Project.findOne({ slug }).select('publishedAt').lean();
    await Project.findOneAndUpdate(
      { slug },
      {
        $set: {
          ...project,
          slug,
          status: 'published',
          publishedAt: existing?.publishedAt || new Date(),
        },
      },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    );
  }
  console.log(`Projects: ${projectSeeds.length} published.`);
}

async function applyExperience() {
  await Experience.updateMany({}, { $set: { isVisible: false } });
  for (const item of experienceSeeds) {
    await Experience.findOneAndUpdate(
      { company: item.company, role: item.role },
      { $set: { ...item, isVisible: true } },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    );
  }
  console.log(`Experience: ${experienceSeeds.length} published.`);
}

async function applyEducation() {
  await Education.updateMany({}, { $set: { isVisible: false } });
  for (const item of educationSeeds) {
    await Education.findOneAndUpdate(
      { institution: item.institution, degree: item.degree },
      { $set: { ...item, isVisible: true } },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    );
  }
  console.log(`Education: ${educationSeeds.length} published.`);
}

async function applyCertificates() {
  await Certificate.updateMany({}, { $set: { isVisible: false } });
  for (const item of certificateSeeds) {
    await Certificate.findOneAndUpdate(
      { title: item.title },
      { $set: { ...item, isVisible: true } },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    );
  }
  console.log(`Certificates: ${certificateSeeds.length} published.`);
}

async function applyFaqs() {
  await ChatFAQ.updateMany({}, { $set: { isPublished: false } });
  for (const item of faqSeeds) {
    await ChatFAQ.findOneAndUpdate(
      { question: item.question },
      { $set: { ...item, isPublished: true } },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    );
  }
  console.log(`Chat FAQs: ${faqSeeds.length} published.`);
}

async function main() {
  await connectDb();
  await applySettings();
  await applySkills();
  await applyProjects();
  await applyExperience();
  await applyEducation();
  await applyCertificates();
  await applyFaqs();
  console.log('Owner content applied.');
  await disconnectDb();
}

main().catch(async (err) => {
  console.error(err);
  await disconnectDb().catch(() => {});
  process.exit(1);
});
