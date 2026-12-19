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
  { slug: 'the-woods-crm', title: 'The Woods CRM', featured: true, publicationApproved: true, verificationNote: 'Existing public case study and approved portfolio hero reused at the owner’s request.', capabilities: ['CRM', 'Business systems'] },
  { slug: 'lia', title: 'LÍA', featured: true, publicationApproved: true, verificationNote: 'Published bilingual case study; owner confirms production system serving real clients. Screenshot provenance remains in lia-portfolio.md.', capabilities: ['WhatsApp', 'AI'] },
  { slug: 'beni', title: 'Beni', featured: true, publicationApproved: true, verificationNote: 'Existing public case study; owner confirms the product is live in production.', capabilities: ['Wallet', 'Loyalty'] },
  { slug: 'estateflow', title: 'Estateflow', featured: true, publicationApproved: true, verificationNote: 'Existing public case study; in development. Approved portfolio hero reused at the owner’s request.', capabilities: ['Real estate', 'Integrations'] },
  { slug: 'clarisse', title: 'Clarisse', featured: true, publicationApproved: true, verificationNote: 'Approved bilingual brief njpufvxbon7kzbrl3m7npcg7 and screenshots o1lmfgs7zfg9cbufv1tkcy05. Live in production; screenshots use fictional seeded data from current production code.', capabilities: ['Wedding planning', 'Visual seat planner'] },
  ...[
    ['financierofraccional', 'Financierofraccional.com', 'Verify exact deliverable, URL, role and publication permission.'],
    ['milparajes', 'Milparajes app and dashboard', 'Verify features, role, status and sanitized screenshots for both deliverables.'],
    ['nord', 'Nord', 'Verify purpose, role, features, status and permission.'],
    ['lomas-news', 'Lomas News backend', 'Verify backend deliverables and role; no front-end build claim.'],
    ['convometry', 'Convometry', 'Verify implemented WhatsApp analytics features, role and status.'],
  ].map(([slug, title, verificationNote]) => ({ slug, title, verificationNote, featured: false, publicationApproved: false, capabilities: [] })),
];

export const agencyPublicWork = agencyPortfolio.filter(p => p.publicationApproved && p.featured).map(p => getProject(p.slug));