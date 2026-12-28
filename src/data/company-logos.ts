import type { homeTrustCompanies } from './company';

interface CompanyLogo {
  src: string;
  width: number;
  height: number;
  displayWidth: number;
}

/** Measured local assets only. Missing verified artwork renders as the company name. */
export const homeCompanyLogos: Partial<Record<(typeof homeTrustCompanies)[number], CompanyLogo>> = {
  Freightliner: { src: '/companies/freightliner.png', width: 350, height: 69, displayWidth: 152 },
  Cabify: { src: '/companies/cabify.svg', width: 337, height: 113, displayWidth: 124 },
  'Camino Real': { src: '/companies/camino-real.svg', width: 197, height: 61, displayWidth: 144 },
  'The Woods': { src: '/companies/the-woods.png', width: 627, height: 169, displayWidth: 152 },
  'Lomas News': { src: '/companies/lomas-news.webp', width: 860, height: 240, displayWidth: 144 },
};