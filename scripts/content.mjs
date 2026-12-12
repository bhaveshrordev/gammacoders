import { readFileSync } from 'node:fs';

const load = (name) => JSON.parse(readFileSync(new URL('../src/content/' + name + '.json', import.meta.url)));
const fields = (keys, values) => Object.fromEntries(keys.split(' ').map((key, index) => [key, values[index]]));

export const site = load('site');
export const evidence = load('evidence');
export const services = load('services').map((row) => fields(
  'slug title description group icon challenge offering capabilities technologies stages approach question answer relatedOne relatedTwo', row));
export const solutions = load('solutions').map((row) => fields(
  'slug title description challenge example stages benefit relatedOne relatedTwo relatedThree', row));
export const { projects, caseStudies } = load('work');
export const technologies = load('technologies');
export const articles = load('articles').map((row) => ({
  slug: row[0], title: row[1], category: row[2], description: row[3],
  sections: row.slice(4, 7).map((section) => section.split('|')), source: row[7]
}));
export const published = (records) => records.filter(({ status }) => status === 'published');
export const byService = (slug) => services.find((service) => service.slug === slug);

export function validateContent() {
  for (const [label, records] of Object.entries({ services, solutions, projects, caseStudies, articles })) {
    const slugs = new Set();
    for (const record of records) {
      const { slug, title, status, claimIds, ...rest } = record;
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slugs.has(slug) || !title) {
        throw new Error('Invalid or duplicate record in ' + label + ': ' + slug);
      }
      slugs.add(slug);
      if (label === 'projects' || label === 'caseStudies') {
        if (!['published', 'draft'].includes(status)) throw new Error('Missing publication status: ' + slug);
        if (status === 'draft') continue;
        if (!record.summary || !record.contribution || !record.industry || !record.category || !record.tags?.length ||
          !claimIds?.length || claimIds.some((id) => !Object.hasOwn(evidence.claims, id))) {
          throw new Error('Incomplete published evidence: ' + slug);
        }
      } else if (!record.description || (label === 'articles' && record.sections.some((section) => !section[0] || !section[1]))) {
        throw new Error('Missing required content: ' + slug);
      }
      for (const [key, value] of Object.entries(rest)) {
        if ((key.startsWith('related') || key === 'service') && !byService(value)) {
          throw new Error('Unknown related service: ' + value);
        }
      }
    }
  }
  if (site.contactMode !== 'copy') throw new Error('Only the copy transport is configured');
}
