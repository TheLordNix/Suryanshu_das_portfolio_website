// Central source of portfolio content.
// During the AWS integration phase, this module will be replaced by data
// returned from the portfolio service while keeping the same component API.

import JumpShot from '../components/assets/jumpshot.png';
import GameOfLife from '../components/assets/gameoflife.png';
import RTDS from '../components/assets/rtds_logo.png';
import IISC from '../components/assets/IISC_logo.png';
import SriAurobindo from '../components/assets/SriAurobindoSociety_logo.png';
import MIS from '../components/assets/MIS_logo.png';
import RVCE from '../components/assets/RVCE_logo.png';
import ProfilePhoto from '../components/assets/pfp2.jpg';
import LeetCode from '../components/assets/leetcode_logo.png';
import GitHub from '../components/assets/hithub_logo.png';
import LinkedIn from '../components/assets/linkedin_logo.png';

const defaultProfile = {
  name: 'Suryanshu',
  displayName: 'Suryanshu',
  nativeName: 'सूर्यांशु',
  headline: 'a student and engineer',
  description: 'Indian CSE-CY Student at R.V. College of Engineering, Bengaluru',
  photo: ProfilePhoto,
  about: [
    "Hello there! I'm Suryanshu, a passionate engineer with a keen sense towards learning.",
    'I am an Indian software engineer with a passion for technology and a love for problem-solving.',
    'I have created this website to showcase my work and projects.',
    "Along with my work, I have also had leadership roles (Executive Secretary) in my school's Physics Club (Impulse).",
  ],
  coding: ['leetcode: Rank 1,369,558', 'hackerOne: ?', 'Game Development'],
  hobbies: ['Sketching', 'Origami'],
  languages: ['Hindi', 'English', 'French and Kannada (basic)'],
  // Place your current resume at public/resume.pdf. During the AWS phase,
  // this will become the URL returned by private admin-managed storage.
  resumeUrl: '/resume.pdf',
  socialLinks: [
    { label: 'leetcode', url: 'https://leetcode.com/u/Suryanshu_Das/', image: LeetCode },
    { label: 'github', url: 'https://github.com/TheLordNix', image: GitHub },
    { label: 'linkedin', url: 'https://www.linkedin.com/in/suryanshu-das-7a0002332/', image: LinkedIn },
  ],
  email: 'suryanshudas.03@gmail.com',
  phone: '+91-9319684823',
};

const defaultProjects = [
  {
    id: 'jumpshot',
    title: 'JumpShot',
    url: 'https://github.com/TheLordNix/JumpShot',
    points: [
      '2D jumping game using C++ SDL2',
      'Implemented physics-based shot arcs and collisions',
    ],
    image: JumpShot,
    imageAlt: 'JumpShot icon',
  },
  {
    id: 'conways-game-of-life',
    title: "Simulation of Conway's Game of Life",
    url: 'https://github.com/TheLordNix/Conway-sGameofLife',
    points: [
      'Built interactive simulation with cell grid',
      'Optimized with requestAnimationFrame',
      'Implemented pattern presets and toggles',
    ],
    image: GameOfLife,
    imageAlt: 'Conway icon',
  },
];

const defaultExperiences = [
  {
    id: 'rtds-internship',
    type: 'experience',
    title: 'IT Security Intern at RTDS Gurgaon',
    organization: 'RTDS Gurgaon',
    image: RTDS,
    imageAlt: 'RTDS Gurgaon',
  },
  {
    id: 'iisc-ethical-hacking',
    type: 'certification',
    title: 'Ethical Hacking Workshop at IISc Bengaluru (Certification)',
    organization: 'IISc Bengaluru',
    image: IISC,
    imageAlt: 'IISc Bengaluru',
  },
  {
    id: 'sri-aurobindo-assistant',
    type: 'experience',
    title: 'Student Teacher Assistant at Sri Aurobindo Society (Kechla)',
    organization: 'Sri Aurobindo Society',
    image: SriAurobindo,
    imageAlt: 'Sri Aurobindo Society',
  },
];

const defaultEducation = [
  {
    id: 'mis',
    title: "Mother's International School, New Delhi (MIS)(2011-2024)",
    details: ['CBSE X Grade: 90.8%', 'CBSE XII Grade: 90.6% (PCM, 94%)'],
    image: MIS,
    imageAlt: 'MIS',
  },
  {
    id: 'rvce',
    title: 'R.V. College of Engineering, Bengaluru',
    details: ['COMEDK: 809', 'Computer Science Engineering - Cyber Security', 'CGPA: 8.98'],
    image: RVCE,
    imageAlt: 'RVCE icon',
  },
];

// Kept as a first-class data collection so skills can be managed in the admin
// dashboard without introducing a separate visual window into the portfolio.
const defaultSkills = [
  { id: 'game-development', name: 'Game Development', category: 'Development' },
];


// Local prototype persistence. This is intentionally temporary: the production
// version will read from a secured cloud API after the hosting/backend choice.
const STORAGE_KEY = 'suryanshu-portfolio-content-v1';
const defaults = {
  profile: defaultProfile,
  projects: defaultProjects,
  experiences: defaultExperiences,
  education: defaultEducation,
  skills: defaultSkills,
};

function normalizePortfolio(saved) {
  if (!saved || typeof saved !== 'object') return {};
  return {
    ...saved,
    projects: Array.isArray(saved.projects) ? saved.projects.map(item => ({ ...item, points: Array.isArray(item.points) ? item.points : (typeof item.points === 'string' ? item.points.split('\n').filter(Boolean) : []) })) : defaults.projects,
    experiences: Array.isArray(saved.experiences) ? saved.experiences.map(item => ({ description: '', documentUrl: '', ...item })) : defaults.experiences,
    education: Array.isArray(saved.education) ? saved.education.map(item => ({ ...item, details: Array.isArray(item.details) ? item.details : (typeof item.details === 'string' ? item.details.split('\n').filter(Boolean) : []) })) : defaults.education,
  };
}

function readSavedPortfolio() {
  try {
    if (typeof window === 'undefined') return null;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? normalizePortfolio(JSON.parse(raw)) : null;
  } catch (error) {
    console.warn('Could not read locally saved portfolio content:', error);
    return null;
  }
}

export const portfolioData = { ...defaults, ...(readSavedPortfolio() || {}) };
export const profile = portfolioData.profile || defaultProfile;
export const projects = portfolioData.projects || defaultProjects;
export const experiences = portfolioData.experiences || defaultExperiences;
export const education = portfolioData.education || defaultEducation;
export const skills = portfolioData.skills || defaultSkills;

export function savePortfolioData(nextData) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextData));
    return { success: true };
  } catch (error) {
    console.error('Could not save portfolio content:', error);
    return { success: false, error };
  }
}
