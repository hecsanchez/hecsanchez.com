import { getProject } from '../../data/projects';

export interface AgencyPortfolioItem {
  slug: string;
  title: string;
  featured: boolean;
  publicationApproved: boolean;
  verificationNote: string;
  capabilities: string[];
}
// Existing published case studies are the only public evidence reused here.
// No project-specific AI claim or additional screenshot permission is inferred.
export const agencyPortfolio: AgencyPortfolioItem[] = [
  { slug: 'the-woods-crm', title: 'The Woods CRM', featured: true, publicationApproved: true, verificationNote: 'Existing public case study; text only here pending additional asset review.', capabilities: ['CRM', 'Business systems'] },
  { slug: 'lia', title: 'LÍA', featured: true, publicationApproved: true, verificationNote: 'Published bilingual case study b24d55f; approved screenshots from local application with fictional data. See lia-portfolio.md.', capabilities: ['WhatsApp', 'AI'] },
  { slug: 'beni', title: 'Beni', featured: true, publicationApproved: true, verificationNote: 'Existing public case study.', capabilities: ['Wallet', 'Loyalty'] },
  { slug: 'estateflow', title: 'Estateflow', featured: true, publicationApproved: true, verificationNote: 'Existing public case study; in development. Text only pending additional asset review.', capabilities: ['Real estate', 'Integrations'] },
  ...[
    ['financierofraccional', 'Financierofraccional.com', 'Verify exact deliverable, URL, role and publication permission.'],
    ['milparajes', 'Milparajes app and dashboard', 'Verify features, role, status and sanitized screenshots for both deliverables.'],
    ['nord', 'Nord', 'Verify purpose, role, features, status and permission.'],
    ['lomas-news', 'Lomas News backend', 'Verify backend deliverables and role; no front-end build claim.'],
    ['convometry', 'Convometry', 'Verify implemented WhatsApp analytics features, role and status.'],
    ['clarisse', 'Clarisse', 'Verify purpose, role, functionality, status and permission.'],
  ].map(([slug, title, verificationNote]) => ({ slug, title, verificationNote, featured: false, publicationApproved: false, capabilities: [] })),
];

export const agencyPublicWork = agencyPortfolio.filter(p => p.publicationApproved && p.featured).map(p => getProject(p.slug));