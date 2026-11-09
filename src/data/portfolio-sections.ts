import type { CollectionEntry } from 'astro:content';
import type { ImageMetadata } from 'astro';

import type { CaseStudyData } from '../lib/contentful/case-study';
import type { ImageVerticalAlign, Organization, Theme } from '../lib/contentful/types';

/** A card for a case study that has no page in Contentful yet: shown on the overview, not linked. */
export interface UpcomingCard {
  title: string;
  startDate: string;
  endDate: string;
  organization: string;
  theme: Theme;
  imageVerticalAlign?: ImageVerticalAlign;
  /** Local teaser image (1640 × 1000 px, like the Contentful ones). Without it, the card shows the themed background only. */
  image?: ImageMetadata;
}

/** A card for a published Contentful case study, by slug. */
export interface LinkedCard {
  slug: string;
}

export type SectionCard = LinkedCard | UpcomingCard;

export interface PortfolioSection {
  /** Anchor on the overview page, used by the breadcrumb. */
  id: string;
  name: string;
  dates: string;
  intro: string[];
  /** In display order. */
  cards: SectionCard[];
}

export const portfolioSections: PortfolioSection[] = [
  {
    id: 'doodle',
    name: 'Doodle',
    dates: 'Aug 2022 – Sep 2026',
    intro: [
      "Doodle is an online scheduling tool for finding times for meetings and events, with Group polls, 1:1s, Booking pages and Sign-up sheets. I joined as a Senior Product Designer, led a design team of three as Design Team Lead in 2025, and worked as Principal Designer in 2026. I first contributed to Doodle's design system and later became its design lead. From December 2025 to June 2026, I worked on the new Doodle design system.",
      'The case studies below cover the color scales behind both design systems, a redesign of how participants vote in Group polls and a usability review of the whole product.',
    ],
    cards: [
      {
        title: 'Color Scales with Predictable Contrast',
        startDate: '2025-06-01',
        endDate: '2026-06-01',
        organization: 'Doodle',
        theme: 'sky',
      },
      {
        title: 'Group Poll Participation for Every Screen Size',
        startDate: '2024-07-01',
        endDate: '2024-09-01',
        organization: 'Doodle',
        theme: 'peach',
      },
      {
        title: 'Heuristic Analysis',
        startDate: '2022-09-01',
        endDate: '2022-12-01',
        organization: 'Doodle',
        theme: 'mango',
      },
    ],
  },
  {
    id: 'foo',
    name: 'foo',
    dates: 'Jun 2016 – Jul 2022',
    intro: [
      "From 2016 to 2022, I was the first UX designer at foo Financial Engineering, the product development arm of Fondsnet. The products are only available to foo's clients, so my work there is covered by an NDA. Instead of case studies, this section gives an overview of what I did.",
    ],
    cards: [{ slug: 'foo-financial-engineering' }],
  },
  {
    id: 'earlier-work',
    name: 'Earlier work',
    dates: '2002 – 2016',
    intro: [
      "I started out as a designer in 2002, working in animation, print and web in Vienna and Berlin. From 2012 to 2014, I was a UX designer at Moccu and Fit Analytics in Berlin, and from 2014 to 2016, I worked as a freelance UX designer. For Blacklane, which connects travelers with chauffeur service providers worldwide, I designed and tested a portal for corporate customers and developed the company's first set of personas. The case studies below show how research and testing shaped that work.",
    ],
    // Oldest first on purpose: the Blacklane case studies build on each other.
    cards: [
      { slug: 'blacklane-corporate-portal-design-and-remote-prototype-testing' },
      { slug: 'blacklane-user-journey-map' },
      { slug: 'blacklane-personas' },
    ],
  },
];

/** What a teaser needs, for both linked and upcoming cards. */
export interface TeaserData extends Partial<
  Pick<
    CaseStudyData,
    | 'slug'
    | 'featuredImage'
    | 'startDate'
    | 'endDate'
    | 'organizations'
    | 'isCaseStudy'
    | 'imageVerticalAlign'
  >
> {
  title: string;
  theme: Theme;
  localImage?: ImageMetadata;
}

export interface ResolvedSection extends Omit<PortfolioSection, 'cards'> {
  cards: TeaserData[];
}

function isLinked(card: SectionCard): card is LinkedCard {
  return 'slug' in card;
}

function organization(name: string): Organization {
  return { sys: { id: name, contentType: { sys: { id: 'organization' } } }, fields: { name } };
}

/** Resolves every card against the collection. An unknown slug fails the build. */
export function resolveSections(entries: CollectionEntry<'caseStudies'>[]): ResolvedSection[] {
  const bySlug = new Map(entries.map((entry) => [entry.data.slug, entry.data]));
  return portfolioSections.map((section) => ({
    ...section,
    cards: section.cards.map((card): TeaserData => {
      if (!isLinked(card)) {
        return {
          title: card.title,
          theme: card.theme,
          imageVerticalAlign: card.imageVerticalAlign,
          startDate: card.startDate,
          endDate: card.endDate,
          organizations: [organization(card.organization)],
          isCaseStudy: true,
          localImage: card.image,
        };
      }
      const data = bySlug.get(card.slug);
      if (!data) {
        throw new Error(
          `portfolio-sections: no case study with slug "${card.slug}" in section "${section.name}"`,
        );
      }
      return data;
    }),
  }));
}

/** Linked slugs in reading order, paired with their section. */
function linkedPath() {
  return portfolioSections.flatMap((section) =>
    section.cards.filter(isLinked).map((card) => ({ slug: card.slug, section })),
  );
}

export function sectionForSlug(slug: string): PortfolioSection | undefined {
  return linkedPath().find((item) => item.slug === slug)?.section;
}

/** The next linked case study after `slug`, wrapping from the last back to the first. */
export function nextInPath(slug: string): { slug: string; section: PortfolioSection } | undefined {
  const path = linkedPath();
  const index = path.findIndex((item) => item.slug === slug);
  if (index === -1 || path.length < 2) {
    return undefined;
  }
  return path[(index + 1) % path.length];
}
