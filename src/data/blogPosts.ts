/*
 * Blog content.
 *
 * Keeping the article body here rather than in JSX means a new post is a data
 * entry: the list page, the post page, the head tags, the BreadcrumbList, the
 * BlogPosting schema and the sitemap entry all read from this file. Inline
 * **bold** is the only markup supported; anything else is a new block kind.
 */

export type BlogBlock =
  | { kind: 'p'; text: string }
  | { kind: 'h2'; text: string }
  | { kind: 'ul'; items: string[] }
  | { kind: 'ol'; items: string[] }
  | { kind: 'table'; head: string[]; rows: string[][] }
  | { kind: 'note'; text: string };

export interface BlogPost {
  slug: string;
  /** English copy; the article itself is English-only for now. */
  title: string;
  /** Short label above the headline. */
  kicker: string;
  /** One sentence under the headline. */
  standfirst: string;
  /**
   * <title> for search results. Kept separate from the headline because the
   * build rejects any title over 65 characters, and a good H1 rarely fits.
   */
  seoTitle: string;
  /** ~155 characters, used as the meta description and the list-page teaser. */
  description: string;
  published: string;
  updated?: string;
  readingMinutes: number;
  /** Anchor id of the article's opening topic, used for the list page. */
  blocks: BlogBlock[];
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'why-buy-isco-gas-wall-hung-boilers',
    title: 'Why Buy Gas Wall-Hung Boilers from ISCO: Ten Things a Distributor Should Check',
    kicker: 'Buying guide',
    seoTitle: 'Gas Wall-Hung Boilers: 10 Checks for Distributors',
    standfirst:
      'A boiler line is one of the slower decisions in a wholesaler’s catalogue. Here is what actually decides whether it works out, and where ISCO stands on each point.',
    description:
      'Ten checks for a gas wall-hung boiler range: G20 CE certification, the condensing line-up, build options, 24–99 kW, SKD/CKD and eight-year free repair parts.',
    published: '2026-12-06',
    readingMinutes: 7,
    blocks: [
      {
        kind: 'p',
        text: 'Choosing a boiler supplier is not really a product decision. You are picking a relationship that has to survive eight heating seasons, a certification audit you did not attend, a service call in February, and a customer who wants the same model again next year.',
      },
      {
        kind: 'p',
        text: 'So the useful question is not “is this boiler good”. Almost every boiler on the European market is CE-marked and meets the Ecodesign minimum, because the law requires both. The useful question is: **can this supplier keep me out of trouble for the next ten years, at a price my market will pay?**',
      },
      {
        kind: 'p',
        text: 'Ten answers, in the order a buyer usually raises them.',
      },

      { kind: 'h2', text: '1. Twenty years of boiler manufacturing, behind an authorised distributor' },
      {
        kind: 'p',
        text: 'There is a difference between a company that sells boilers and a factory that builds them. The wall-hung boilers in the ISCO range come from a manufacturing base with more than twenty years in this specific product category: combi and heating-only, conventional and condensing, built and tested on the same lines.',
      },
      {
        kind: 'p',
        text: 'ISCO is that manufacturer’s **authorised distributor** for Europe, and the word matters. Pricing and allocation come straight from the factory rather than through a chain of traders. Warranty and spare parts claims go back to the factory that stamped the serial number. Technical questions reach the engineers who designed the unit, not a reseller reading a brochure.',
      },
      {
        kind: 'p',
        text: 'That is also the difference between our units and the parallel imports that circulate in some markets: an unauthorised parcel has no factory warranty and no parts commitment, whatever the casing says.',
      },
      {
        kind: 'note',
        text: 'What to check with any supplier: ask what happens to spare parts for a unit sold ten years ago, and ask to see the authorisation to distribute. A trading house can answer the first question with a shrug, and the second with silence.',
      },

      { kind: 'h2', text: '2. CE certification across every model, with G20 coverage' },
      {
        kind: 'p',
        text: 'CE marking on a gas appliance is not a badge of quality. Under the Gas Appliances Regulation (EU) 2016/426 it is the legal condition for placing the unit on the EU market at all, and under Ecodesign (EU) 813/2013 the seasonal efficiency and NOx limits are fixed the same way.',
      },
      {
        kind: 'p',
        text: 'That is exactly why “CE certified” on its own tells you very little. Our full range is certified for **G20 natural gas**, the H-gas group used in Germany, Poland, Czechia, Slovakia, Italy, Turkey, Ukraine, Russia and Belarus — that is, in the markets this range is built to serve. What tells you something beyond the badge is the documentation behind it:',
      },
      {
        kind: 'ul',
        items: [
          'The **gas family and inlet pressure** the certificate covers — G20 at 20 mbar for this range',
          'The **Declaration of Conformity and test reports**, and whether they name the countries you sell into rather than one reference market',
          'The **ErP data sheet** for each output, and the NOx figure in mg/kWh',
          'Whether the supplier supports **your local registration** — several markets ask for documents in the national language or an extra national approval',
        ],
      },
      {
        kind: 'note',
        text: 'One honest caveat. If your market runs on G25 (parts of the Netherlands and Belgium) or G31/LPG, say so at the inquiry stage. We will tell you precisely what is certified for it instead of letting you find out during registration — a boiler that cannot be registered is not a cheap boiler, it is dead stock.',
      },

      { kind: 'h2', text: '3. Condensing as the standard offer, not an upgrade' },
      {
        kind: 'p',
        text: 'A conventional boiler throws away the latent heat in the flue gas. A condensing unit recovers it, which is why European efficiency and NOx limits have pushed the market toward condensing, and why a distributor holding only conventional stock ends up selling on price alone.',
      },
      {
        kind: 'p',
        text: 'Our condensing range is the mainstream offer, not a premium tier: same wall-hung format, same installation pattern, higher seasonal efficiency, lower NOx, and a flue system your installers already know how to run.',
      },
      {
        kind: 'p',
        text: 'We still supply conventional boilers, deliberately. In retrofit work, on sites with an awkward existing flue, and in markets where the investor’s budget is the binding constraint, a conventional unit is the right answer. Having both means you do not lose the sale when the site is not ready for condensing.',
      },

      { kind: 'h2', text: '4. Front panel options: differentiation without new tooling' },
      {
        kind: 'p',
        text: 'Installers and end users see the front panel, not the heat exchanger. A range with several panel designs lets one platform sit at two price points, match a kitchen, or carry a house brand — without a second production line, a second manual, or a second service stock.',
      },
      {
        kind: 'p',
        text: 'For a wholesaler this is a quiet commercial advantage: the same boiler, positioned differently for a premium installer and for a price-led project.',
      },

      { kind: 'h2', text: '5. European core components, or the cost-effective build — your call, per order' },
      {
        kind: 'p',
        text: 'This is the most useful lever in the range, and most suppliers do not offer it. The same platform can be built with **SERMETA heat exchanger, SIT gas valve and GRUNDFOS pump**, or with cost-effective alternatives: same casing, same control logic, same manuals, same spare parts policy, different bill of materials and a different landed cost.',
      },
      {
        kind: 'p',
        text: 'It matters because the reason a boiler sells is not the same in Frankfurt as in Bucharest:',
      },
      {
        kind: 'ul',
        items: [
          'Where the installer opens the casing and recognises the component brands, the **European build** closes the sale',
          'Where the tender is decided on price and the installer’s loyalty sits with the wholesaler rather than the badge, the **cost-effective build** wins the volume',
        ],
      },
      {
        kind: 'p',
        text: 'You can take both, for different channels, in the same container. Decide per order, not per year.',
      },

      { kind: 'h2', text: '6. 24 kW to 99 kW on one platform' },
      {
        kind: 'p',
        text: 'A wholesaler’s boiler book is usually split three ways: combi units for flats and small houses, system boilers for larger dwellings, and something heavier for small commercial work. Three ranges mean three spare parts stocks, three training sessions, three sets of manuals, three sets of mistakes.',
      },
      {
        kind: 'p',
        text: 'Our range covers **24 kW to 99 kW** across combi and heating-only, conventional and condensing. One spare parts stock therefore covers your whole catalogue, and a light-commercial job does not send you looking for a second supplier. Above 99 kW, cascading the same unit keeps the whole installation on one service regime.',
      },

      { kind: 'h2', text: '7. SKD and CKD, for distributors who want more than a container of finished goods' },
      {
        kind: 'p',
        text: 'For some markets, importing finished boilers is the wrong structure. Freight on a finished unit is largely air; duty and local-content rules may favour assembly; and finished-goods inventory ties up more cash than components.',
      },
      {
        kind: 'p',
        text: 'We supply **SKD (semi-knocked-down) and CKD (completely-knocked-down)** kits alongside finished units, for distributors building a local assembly or configuration operation.',
      },
      {
        kind: 'p',
        text: 'What we will not do is let you discover the certification consequence late. Assembling a gas appliance in-country changes who holds the Declaration of Conformity and which approvals apply, and we raise that at the quotation stage rather than after the first kit ships.',
      },

      { kind: 'h2', text: '8. 1% of invoice value in spare parts, free, on every full-container order' },
      {
        kind: 'p',
        text: 'A first-year service buffer is not a nice extra; it is what protects the installer relationship. If a PCB fails in week three and the replacement takes six weeks by sea, you lose the installer, not just the part.',
      },
      {
        kind: 'p',
        text: 'On full-container orders we include **service parts equal to 1% of the invoice value, free of charge** — sized around the parts that actually fail early: PCBs, NTC sensors, pumps, gas valves.',
      },
      {
        kind: 'p',
        text: 'For a distributor this is working capital you did not have to spend, sitting in your own warehouse, earning goodwill at the counter.',
      },

      { kind: 'h2', text: '9. Eight years of free repair parts' },
      {
        kind: 'p',
        text: 'Warranty length is easy to advertise and hard to honour, and the phrase usually hides the question: parts or labour? Ours is specific. For **eight years from delivery, repair parts are supplied free of charge**.',
      },
      {
        kind: 'p',
        text: 'That is a deliberate choice, and it is the one a service partner should want. Labour is the part of a repair that carries your margin and your customer relationship; the part you cannot control is the cost and the waiting time of a heat exchanger, a pump or a PCB. We take the second risk, you keep the first. A repair in year six is then a labour job, not a purchase order.',
      },
      {
        kind: 'note',
        text: 'What we put in writing before you order: which components count as repair parts, how a claim is raised, how the part ships, and what voids the commitment. An eight-year promise is only credible if the parts pipeline behind it is real — which is the next point.',
      },

      { kind: 'h2', text: '10. A warehouse in Germany, for the markets around it' },
      {
        kind: 'p',
        text: 'Sea freight from Asia to a European port is measured in weeks; a restock from a German warehouse is measured in days. That difference decides whether you can take an order in October for a November installation, and whether a warranty claim is a part despatch or an apology.',
      },
      {
        kind: 'p',
        text: 'Stock held in Germany is already customs-cleared and in free circulation in the EU. For Germany, Benelux, France, Austria, Poland, Czechia and Slovakia, that is the difference between competing for a project and watching it go to whoever had stock.',
      },

      { kind: 'h2', text: 'How the pieces fit together' },
      {
        kind: 'table',
        head: ['Your situation', 'What we would propose'],
        rows: [
          ['Premium installer channel, brand-conscious market', 'Condensing, European build (SERMETA / SIT / GRUNDFOS), panel options'],
          ['Price-led projects and tender work', 'Condensing or conventional, cost-effective build, same platform'],
          ['First order into an unproven market', 'One mixed container, 1% spare parts included, one market test'],
          ['Building local assembly', 'SKD/CKD, with the certification scope agreed up front'],
          ['Fast-moving stock, no long lead time', 'Ex stock Germany, replenished against a rolling forecast'],
        ],
      },

      { kind: 'h2', text: 'What to ask us for' },
      {
        kind: 'p',
        text: 'If you are evaluating a boiler line this quarter, ask for four things — from us or from anyone else:',
      },
      {
        kind: 'ol',
        items: [
          'The **technical file**: Declaration of Conformity, gas family and inlet pressure, ErP sheets, NOx figures',
          'The **spare parts list with prices**, and the lead time on parts',
          'The **repair-parts terms in writing**, including who pays labour and who holds the stock',
          'A **sample unit and a paid trial order** — because a catalogue and a container are different products',
        ],
      },
      {
        kind: 'p',
        text: 'We would rather send a sample and a parts list than a brochure.',
      },
    ],
  },
];

export function findPost(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}

/** Newest first. */
export function sortedPosts(): BlogPost[] {
  return [...BLOG_POSTS].sort((a, b) => (a.published < b.published ? 1 : -1));
}
