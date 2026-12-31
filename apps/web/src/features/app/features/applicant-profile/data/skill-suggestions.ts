export interface SkillSuggestion {
  name: string
  category: string
}

/**
 * Curated default category presets surfaced in the category selector.
 * Users can also enter any custom category name freely.
 */
export const DEFAULT_SKILL_CATEGORIES: readonly string[] = [
  'Languages',
  'Frameworks & Libraries',
  'Databases',
  'Cloud & DevOps',
  'Tools & Platforms',
  'Design & UX',
  'Data & Analytics',
  'Product & Management',
  'Business & Finance',
  'Soft Skills',
] as const

/**
 * Curated client-side skill suggestions across common technical and
 * non-technical disciplines. Users can always add custom skills not on this list.
 */
export const SKILL_SUGGESTIONS: readonly SkillSuggestion[] = [
  // Languages
  { name: 'TypeScript', category: 'Languages' },
  { name: 'JavaScript', category: 'Languages' },
  { name: 'Python', category: 'Languages' },
  { name: 'Java', category: 'Languages' },
  { name: 'C#', category: 'Languages' },
  { name: 'C++', category: 'Languages' },
  { name: 'Go', category: 'Languages' },
  { name: 'Rust', category: 'Languages' },
  { name: 'PHP', category: 'Languages' },
  { name: 'Ruby', category: 'Languages' },
  { name: 'Swift', category: 'Languages' },
  { name: 'Kotlin', category: 'Languages' },
  { name: 'Dart', category: 'Languages' },
  { name: 'SQL', category: 'Languages' },
  { name: 'HTML', category: 'Languages' },
  { name: 'CSS', category: 'Languages' },
  { name: 'Bash', category: 'Languages' },
  { name: 'R', category: 'Languages' },

  // Frameworks & Libraries
  { name: 'React', category: 'Frameworks & Libraries' },
  { name: 'Next.js', category: 'Frameworks & Libraries' },
  { name: 'Vue.js', category: 'Frameworks & Libraries' },
  { name: 'Angular', category: 'Frameworks & Libraries' },
  { name: 'Svelte', category: 'Frameworks & Libraries' },
  { name: 'Node.js', category: 'Frameworks & Libraries' },
  { name: 'NestJS', category: 'Frameworks & Libraries' },
  { name: 'Express.js', category: 'Frameworks & Libraries' },
  { name: 'Django', category: 'Frameworks & Libraries' },
  { name: 'FastAPI', category: 'Frameworks & Libraries' },
  { name: 'Flask', category: 'Frameworks & Libraries' },
  { name: 'Spring Boot', category: 'Frameworks & Libraries' },
  { name: '.NET', category: 'Frameworks & Libraries' },
  { name: 'Laravel', category: 'Frameworks & Libraries' },
  { name: 'Ruby on Rails', category: 'Frameworks & Libraries' },
  { name: 'Flutter', category: 'Frameworks & Libraries' },
  { name: 'React Native', category: 'Frameworks & Libraries' },
  { name: 'Tailwind CSS', category: 'Frameworks & Libraries' },
  { name: 'Material UI', category: 'Frameworks & Libraries' },
  { name: 'GraphQL', category: 'Frameworks & Libraries' },
  { name: 'REST APIs', category: 'Frameworks & Libraries' },
  { name: 'Playwright', category: 'Frameworks & Libraries' },
  { name: 'Jest', category: 'Frameworks & Libraries' },
  { name: 'Vitest', category: 'Frameworks & Libraries' },

  // Databases
  { name: 'PostgreSQL', category: 'Databases' },
  { name: 'MySQL', category: 'Databases' },
  { name: 'MongoDB', category: 'Databases' },
  { name: 'Redis', category: 'Databases' },
  { name: 'SQLite', category: 'Databases' },
  { name: 'Microsoft SQL Server', category: 'Databases' },
  { name: 'DynamoDB', category: 'Databases' },
  { name: 'Elasticsearch', category: 'Databases' },
  { name: 'Prisma', category: 'Databases' },
  { name: 'Drizzle ORM', category: 'Databases' },

  // Cloud & DevOps
  { name: 'AWS', category: 'Cloud & DevOps' },
  { name: 'Google Cloud Platform', category: 'Cloud & DevOps' },
  { name: 'Microsoft Azure', category: 'Cloud & DevOps' },
  { name: 'Docker', category: 'Cloud & DevOps' },
  { name: 'Kubernetes', category: 'Cloud & DevOps' },
  { name: 'Terraform', category: 'Cloud & DevOps' },
  { name: 'CI/CD', category: 'Cloud & DevOps' },
  { name: 'GitHub Actions', category: 'Cloud & DevOps' },
  { name: 'Linux', category: 'Cloud & DevOps' },
  { name: 'Nginx', category: 'Cloud & DevOps' },
  { name: 'Cloudflare', category: 'Cloud & DevOps' },

  // Tools & Platforms
  { name: 'Git', category: 'Tools & Platforms' },
  { name: 'GitHub', category: 'Tools & Platforms' },
  { name: 'Jira', category: 'Tools & Platforms' },
  { name: 'Linear', category: 'Tools & Platforms' },
  { name: 'Postman', category: 'Tools & Platforms' },
  { name: 'Notion', category: 'Tools & Platforms' },
  { name: 'Salesforce', category: 'Tools & Platforms' },
  { name: 'HubSpot', category: 'Tools & Platforms' },
  { name: 'Microsoft Excel', category: 'Tools & Platforms' },
  { name: 'Google Workspace', category: 'Tools & Platforms' },

  // Design & UX
  { name: 'Figma', category: 'Design & UX' },
  { name: 'UI/UX Design', category: 'Design & UX' },
  { name: 'Design Systems', category: 'Design & UX' },
  { name: 'Wireframing', category: 'Design & UX' },
  { name: 'Prototyping', category: 'Design & UX' },
  { name: 'User Research', category: 'Design & UX' },
  { name: 'Accessibility (WCAG)', category: 'Design & UX' },
  { name: 'Adobe Photoshop', category: 'Design & UX' },
  { name: 'Adobe Illustrator', category: 'Design & UX' },

  // Data & Analytics
  { name: 'Data Analysis', category: 'Data & Analytics' },
  { name: 'Machine Learning', category: 'Data & Analytics' },
  { name: 'Power BI', category: 'Data & Analytics' },
  { name: 'Tableau', category: 'Data & Analytics' },
  { name: 'Pandas', category: 'Data & Analytics' },
  { name: 'NumPy', category: 'Data & Analytics' },
  { name: 'PyTorch', category: 'Data & Analytics' },
  { name: 'TensorFlow', category: 'Data & Analytics' },
  { name: 'dbt', category: 'Data & Analytics' },
  { name: 'Apache Spark', category: 'Data & Analytics' },

  // Product & Management
  { name: 'Product Management', category: 'Product & Management' },
  { name: 'Project Management', category: 'Product & Management' },
  { name: 'Agile / Scrum', category: 'Product & Management' },
  { name: 'Roadmapping', category: 'Product & Management' },
  { name: 'Stakeholder Management', category: 'Product & Management' },
  { name: 'Technical Writing', category: 'Product & Management' },

  // Business & Finance
  { name: 'Financial Modeling', category: 'Business & Finance' },
  { name: 'Accounting', category: 'Business & Finance' },
  { name: 'Bookkeeping', category: 'Business & Finance' },
  { name: 'Digital Marketing', category: 'Business & Finance' },
  { name: 'SEO', category: 'Business & Finance' },
  { name: 'Sales Strategy', category: 'Business & Finance' },
  { name: 'Customer Success', category: 'Business & Finance' },
  { name: 'Operations Management', category: 'Business & Finance' },

  // Soft Skills
  { name: 'Communication', category: 'Soft Skills' },
  { name: 'Leadership', category: 'Soft Skills' },
  { name: 'Problem Solving', category: 'Soft Skills' },
  { name: 'Team Collaboration', category: 'Soft Skills' },
  { name: 'Time Management', category: 'Soft Skills' },
  { name: 'Critical Thinking', category: 'Soft Skills' },
  { name: 'Mentoring', category: 'Soft Skills' },
  { name: 'Adaptability', category: 'Soft Skills' },
  { name: 'Public Speaking', category: 'Soft Skills' },
] as const

const SUGGESTION_CATEGORY_BY_LOWER_NAME = new Map<string, string>(
  SKILL_SUGGESTIONS.map((item) => [item.name.toLowerCase(), item.category]),
)

/** Returns the suggested category for a curated skill name, or undefined for custom skills. */
export function getSuggestedCategoryForSkill(name: string): string | undefined {
  return SUGGESTION_CATEGORY_BY_LOWER_NAME.get(name.trim().toLowerCase())
}
