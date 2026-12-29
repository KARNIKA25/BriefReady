export interface SampleRequest {
  id: "vague" | "detailed" | "contradictory";
  title: string;
  tag: string;
  summary: string;
  text: string;
}

export const SAMPLE_REQUESTS: SampleRequest[] = [
  {
    id: "vague",
    title: "Vague website request",
    tag: "Vague",
    summary: "Lots of buzzwords and urgency, very few concrete decisions.",
    text: `Hey! We really need a modern, clean website for our coaching business ASAP. Something simple and sleek that converts well and feels premium, kind of like the big wellness brands.

We'll probably need a home page, something about us, services, and a way for people to book a call or reach out. Maybe a blog later if we have time. Let's keep it easy to update on our end too.

Budget is flexible for the right fit — just let me know what you think it'll take and we can jump on a quick chat to kick things off!`,
  },
  {
    id: "detailed",
    title: "Detailed ceramics studio site",
    tag: "Detailed",
    summary: "Clear pages, deliverables, dates, and responsibilities—with a few gaps left open.",
    text: `Hi team, we're looking to redesign and build the marketing website for Kiln & Table, our ceramic tableware studio in Bristol.

Scope & Pages:
- Home page (hero intro, featured seasonal pieces, studio story teaser)
- Shop catalog page showing 24 stoneware items filtered by category (mugs, bowls, plates)
- Product detail pages (photo gallery, dimensions, glaze options, stock status)
- Workshops page with a calendar and booking inquiry form (no online payment in phase 1)
- About / Studio page
- Contact page with opening hours, studio address, and contact form

Features & Constraints:
- Built on a headless CMS or simple editor so our two staff members can add products and update workshop dates without code.
- Must meet WCAG 2.1 AA accessibility basics and load fast on mobile devices.
- Budget is capped at £9,500 excluding VAT.
- No checkout or Stripe integration in this release — inquiries only.

Content & Responsibilities:
- We will provide studio photography (high-res JPEGs) and final product descriptions by 14 March.
- You will handle UX wireframes, visual design, front-end/CMS build, and deployment to our hosting account.
- Our studio manager Maya will review and approve wireframes within 3 business days of delivery.

Deadline & Launch:
- Target launch date is 15 May ahead of our spring open-studio weekend.
- Project is considered done once all 6 page templates work across desktop and mobile Safari/Chrome, forms deliver test emails to hello@example.com, and our team completes a 30-minute CMS handover call.`,
  },
  {
    id: "contradictory",
    title: "Contradictory bakery redesign",
    tag: "Contradictory",
    summary: "Multiple internal conflicts on deadline, payments, page count, and copy ownership.",
    text: `We need a brand-new site for Bramble Sourdough launched before Easter (strictly by 28 March, zero wiggle room). Later in the email thread my co-founder noted we actually don't need to go live until June after the café renovation finishes, so take your time on launch.

Keep this ultra-lean: just a single-page brochure website with no subpages at all. Also please include a full multi-page online menu, an About Our Bakers page, a Catering quote page, and individual product pages for each loaf and pastry.

We do NOT want e-commerce or online ordering—customers must buy in person only. However, make sure visitors can add weekend sourdough boxes to a cart and pay with Apple Pay and card checkout before Friday pickup.

Content: We'll write all the copy and shoot fresh photos ourselves before kickoff. Actually, we're swamped right now, so please draft all website copy and source photography for us as part of your quote.

Budget is strictly under £2,000 all-in, and we're expecting custom animations, a wholesale portal with logins, and ongoing monthly maintenance included in that fixed price.`,
  },
];
