/**
 * Recommended trust / legal pages for a price-comparison publisher that serves visitors
 * in the EU/UK, USA and many other countries (Google Publisher/AdSense, Merchant and
 * E-E-A-T expectations, GDPR, CCPA/CPRA, etc.).
 *
 * These are good-faith TEMPLATES written for how this site actually works. The owner
 * should review them (ideally with a lawyer) and keep them true to real practice.
 */

export interface PageContext {
  siteName: string
  siteUrl: string // e.g. https://pricesupdates.com
  email: string
  legalName: string
  address: string
  country: string
  updated: string // human readable date
}

export interface RecommendedPage {
  slug: string
  title: string
  group: 'Core' | 'Trust & Editorial' | 'Disclosures' | 'Privacy — EU / UK' | 'Privacy — USA' | 'Privacy — Other countries' | 'Other'
  regions: string
  description: string
  /** Needs the postal address field to be filled */
  needsAddress?: boolean
  build: (c: PageContext) => string
}

const host = (c: PageContext) => c.siteUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')
const stamp = (c: PageContext) => `<p><em>Last updated: ${c.updated}</em></p>`
const who = (c: PageContext) => c.legalName || c.siteName
const reach = (c: PageContext) =>
  `<p>You can contact us at <a href="mailto:${c.email}">${c.email}</a>${c.address ? ` or by post at ${c.address.replace(/\n/g, ', ')}` : ''}.</p>`

export const RECOMMENDED_PAGES: RecommendedPage[] = [
  /* ───────────────────────── CORE ───────────────────────── */
  {
    slug: 'about-us',
    title: 'About Us',
    group: 'Core',
    regions: 'All countries',
    description: 'Who runs the site and what it does (E-E-A-T, AdSense and Merchant requirement).',
    build: (c) => `
<p>${c.siteName} is an independent price-intelligence and buying-guide publisher. We help people in more than 30 countries see what products — mobile phones, laptops, solar equipment, generators and more — cost in their own currency, and understand what they get for the money.</p>
<h2>What we do</h2>
<ul>
<li>Track and publish product prices in local currencies, with the date each price was last reviewed.</li>
<li>Publish specifications, comparisons and plain-language buying guides.</li>
<li>Cover local markets, taxes and availability instead of one-size-fits-all global prices.</li>
</ul>
<h2>How we work</h2>
<p>Our articles follow the standards in our <a href="/editorial-policy">Editorial Policy</a> and our <a href="/price-methodology">price methodology</a>. We disclose how we are funded in our <a href="/affiliate-disclosure">Affiliate Disclosure</a> and <a href="/advertising-disclosure">Advertising Disclosure</a>, and how we use AI tools in our <a href="/ai-content-disclosure">AI Content Disclosure</a>.</p>
<h2>Who is behind ${c.siteName}</h2>
<p>${c.siteName} is operated by ${who(c)}${c.country ? `, based in ${c.country}` : ''}. We are a small independent team and we welcome corrections and feedback.</p>
<h2>Contact</h2>
${reach(c)}
<p>See also our <a href="/contact">Contact page</a>.</p>`,
  },
  {
    slug: 'contact',
    title: 'Contact Us',
    group: 'Core',
    regions: 'All countries',
    description: 'How to reach the team (required for AdSense and Merchant trust).',
    build: (c) => `
<p>We read every message. Use the address below for questions, price corrections, partnership or advertising enquiries, and privacy or copyright requests.</p>
<h2>Email</h2>
<p><a href="mailto:${c.email}">${c.email}</a></p>
${c.address ? `<h2>Postal address</h2><p>${who(c)}<br>${c.address.replace(/\n/g, '<br>')}</p>` : ''}
<h2>What to write to us about</h2>
<ul>
<li><strong>A price looks wrong or out of date</strong> — send the product, country and the correct price with a link if possible. See our <a href="/corrections-policy">Corrections Policy</a>.</li>
<li><strong>Privacy requests</strong> — access, deletion or other rights: see <a href="/privacy-policy">Privacy Policy</a>.</li>
<li><strong>Copyright concerns</strong> — see our <a href="/dmca-copyright">Copyright / DMCA page</a>.</li>
<li><strong>Advertising &amp; partnerships</strong> — see our <a href="/advertising-disclosure">Advertising Disclosure</a>.</li>
</ul>
<p>We usually reply within 3 business days.</p>`,
  },
  {
    slug: 'privacy-policy',
    title: 'Privacy Policy',
    group: 'Core',
    regions: 'All countries (global baseline)',
    description: 'Main privacy policy covering what is collected and why (required by Google, AdSense, GDPR, CCPA).',
    build: (c) => `
${stamp(c)}
<p>This Privacy Policy explains how ${who(c)} ("we", "us") collects, uses and protects personal information when you use ${host(c)} (the "Site"). Region-specific rights are explained in our pages for the <a href="/gdpr-privacy-rights">EU / UK</a>, the <a href="/us-privacy-rights">United States</a> and <a href="/international-privacy-rights">other countries</a>.</p>
<h2>1. Information we collect</h2>
<h3>Information you give us</h3>
<ul>
<li><strong>Price-alert subscription:</strong> your email address (and the country you choose). We use double opt-in: you must confirm through a link sent to your inbox.</li>
<li><strong>Comments and reviews:</strong> the name you enter, an optional email address, and the text you write. Your email is not shown publicly.</li>
<li><strong>Messages to us:</strong> anything you send by email.</li>
</ul>
<h3>Information collected automatically</h3>
<ul>
<li><strong>Technical data:</strong> IP address, browser type, device, pages requested and timestamps, recorded in server and security logs.</li>
<li><strong>Approximate location (country):</strong> derived from your IP address by our network provider so we can show prices in your local currency. We do not collect precise location.</li>
<li><strong>Cookies and local storage:</strong> a small cookie remembering your selected country and a few items stored in your browser (for example, so you can edit your own comment). See our <a href="/cookie-policy">Cookie Policy</a>.</li>
</ul>
<h2>2. How we use information</h2>
<ul>
<li>To show prices and content for your country and currency.</li>
<li>To send price-alert emails you asked for (you can unsubscribe at any time).</li>
<li>To publish and moderate comments and reviews and to prevent spam and abuse.</li>
<li>To keep the Site secure, fix errors and measure performance.</li>
<li>To show advertising and affiliate links where enabled (see <a href="/advertising-disclosure">Advertising Disclosure</a> and <a href="/affiliate-disclosure">Affiliate Disclosure</a>).</li>
<li>To comply with legal obligations.</li>
</ul>
<h2>3. Legal bases (EU / UK visitors)</h2>
<p>Consent (newsletter, optional cookies), legitimate interests (security, abuse prevention, improving the Site) and legal obligation. Details are on our <a href="/gdpr-privacy-rights">EU / UK rights page</a>.</p>
<h2>4. Who we share information with</h2>
<p>We do <strong>not</strong> sell your personal information for money. We share data only with service providers who process it for us under contract, such as web hosting, content-delivery and security (for example Hostinger and Cloudflare), email delivery, and — where enabled — advertising and affiliate partners. We may also disclose information when required by law or to protect rights and safety.</p>
<h2>5. International transfers</h2>
<p>Our providers may process data in countries other than yours. Where required, we rely on safeguards such as the European Commission's Standard Contractual Clauses.</p>
<h2>6. Retention</h2>
<p>Subscriber emails are kept until you unsubscribe. Comments are kept while the related page is published unless you ask us to remove them. Server logs are kept for a limited period for security. We delete or anonymise data when it is no longer needed.</p>
<h2>7. Your choices and rights</h2>
<p>Depending on where you live you may have the right to access, correct, delete, restrict or port your data, to object to processing, and to withdraw consent. Contact us to exercise these rights; we respond within the time required by law. You can also unsubscribe from any email using the link in it.</p>
<h2>8. Children</h2>
<p>The Site is not directed to children under 13 (or under 16 where local law requires), and we do not knowingly collect their personal information. If you believe a child has given us data, contact us and we will delete it.</p>
<h2>9. Security</h2>
<p>We use HTTPS, access controls and reputable infrastructure providers. No method of transmission or storage is completely secure, so we cannot guarantee absolute security.</p>
<h2>10. Third-party links</h2>
<p>The Site links to retailer and brand websites. We are not responsible for their privacy practices; please read their policies.</p>
<h2>11. Changes</h2>
<p>We may update this policy and will change the "Last updated" date above. Significant changes will be highlighted on the Site.</p>
<h2>12. Contact</h2>
${reach(c)}`,
  },
  {
    slug: 'terms-and-conditions',
    title: 'Terms and Conditions',
    group: 'Core',
    regions: 'All countries',
    description: 'Terms of use for visitors, comments and content.',
    build: (c) => `
${stamp(c)}
<p>By accessing or using ${host(c)} (the "Site") you agree to these Terms. If you do not agree, please do not use the Site.</p>
<h2>1. Use of the Site</h2>
<p>You may use the Site for lawful, personal and non-commercial purposes. You must not scrape or copy the Site at scale, interfere with its operation, attempt to gain unauthorised access, or use it to send spam or malicious content.</p>
<h2>2. Information only — no advice</h2>
<p>Prices, specifications and guides are provided for general information. They are not financial, legal or purchasing advice. See our <a href="/disclaimer">Disclaimer</a>. Prices change often and may differ from what a seller charges you.</p>
<h2>3. Intellectual property</h2>
<p>The Site's text, design, logo and compilation are owned by ${who(c)} or its licensors and protected by copyright and other laws. Product names, logos and images belong to their respective owners and are used for identification. Limited quotation with attribution and a link is welcome. For infringement concerns see our <a href="/dmca-copyright">Copyright / DMCA page</a>.</p>
<h2>4. User comments and reviews</h2>
<p>You are responsible for what you post. You grant us a non-exclusive, royalty-free licence to display it on the Site. Do not post unlawful, abusive, misleading or infringing content, or content containing personal data of others. We may moderate, edit, reject or remove comments at our discretion. Comments containing links may be held for review.</p>
<h2>5. Third-party links, ads and affiliates</h2>
<p>The Site contains links to third-party sites and may contain advertising and affiliate links (see our <a href="/affiliate-disclosure">Affiliate Disclosure</a>). We do not control and are not responsible for third-party content, products or services, and any purchase is a contract between you and the seller.</p>
<h2>6. Disclaimer of warranties</h2>
<p>The Site is provided "as is" and "as available" without warranties of any kind, express or implied, including accuracy, completeness, availability, or fitness for a particular purpose.</p>
<h2>7. Limitation of liability</h2>
<p>To the fullest extent permitted by law, ${who(c)} will not be liable for any indirect, incidental or consequential loss, or for loss arising from reliance on information on the Site. Nothing in these Terms excludes liability that cannot be excluded by law (for example for fraud, or for death or personal injury caused by negligence), and consumers keep their statutory rights.</p>
<h2>8. Changes and termination</h2>
<p>We may change the Site or these Terms at any time. Continued use after changes means you accept them. We may suspend access for anyone who breaches these Terms.</p>
<h2>9. Governing law</h2>
<p>These Terms are governed by the laws of ${c.country || 'our country of operation'}, without affecting any mandatory consumer-protection rights you have under the law of your country of residence.</p>
<h2>10. Contact</h2>
${reach(c)}`,
  },
  {
    slug: 'disclaimer',
    title: 'Disclaimer',
    group: 'Core',
    regions: 'All countries',
    description: 'Price accuracy, no-advice and external-link disclaimer.',
    build: (c) => `
${stamp(c)}
<h2>Price disclaimer</h2>
<p>Prices on ${host(c)} may go up or down over time because of market conditions, availability, seller pricing, taxes, import duties and currency movements. We work to keep information current and show when it was last reviewed, but prices may differ from the actual price a seller charges. Please check the price with an authorised seller before buying.</p>
<h2>Currency conversion</h2>
<p>Where a price is converted from another currency, rates are approximate and may not match your bank or card provider.</p>
<h2>No professional advice</h2>
<p>Content is general information, not financial, legal, tax or purchasing advice. You are responsible for your own decisions.</p>
<h2>Specifications &amp; availability</h2>
<p>Specifications come from manufacturers and public sources and may change by region or model variant. Availability, warranty and taxes vary by country.</p>
<h2>External links</h2>
<p>Links to other websites are for convenience; we do not endorse or control them. Some may be affiliate links — see our <a href="/affiliate-disclosure">Affiliate Disclosure</a>.</p>
<h2>Trademarks</h2>
<p>All product names, logos and brands are the property of their owners. Their use does not imply affiliation or endorsement.</p>
${reach(c)}`,
  },

  /* ──────────────── TRUST & EDITORIAL ──────────────── */
  {
    slug: 'editorial-policy',
    title: 'Editorial Policy',
    group: 'Trust & Editorial',
    regions: 'All countries (Google News / E-E-A-T)',
    description: 'Independence, sourcing and review standards — strengthens E-E-A-T and publisher approval.',
    build: (c) => `
${stamp(c)}
<p>${c.siteName} aims to publish accurate, useful and independent information. These are the standards we hold ourselves to.</p>
<h2>Independence</h2>
<p>Our rankings, comparisons and recommendations are not for sale. Advertising and affiliate relationships (see <a href="/affiliate-disclosure">Affiliate Disclosure</a>) never decide what we say about a product.</p>
<h2>Sources and accuracy</h2>
<ul>
<li>Prices and specifications are taken from official brand pages, authorised retailers and other reputable sources, described in our <a href="/price-methodology">price methodology</a>.</li>
<li>We state the date prices were last reviewed and the currency used.</li>
<li>Claims that matter are checked against more than one source where possible.</li>
</ul>
<h2>Use of AI</h2>
<p>We may use AI tools to help gather and draft information. Published content is reviewed by our editorial team before it goes live. See our <a href="/ai-content-disclosure">AI Content Disclosure</a>.</p>
<h2>Corrections</h2>
<p>If we get something wrong we correct it promptly and, for significant changes, note the update. See our <a href="/corrections-policy">Corrections Policy</a>.</p>
<h2>Conflicts of interest</h2>
<p>We disclose commercial relationships relevant to a page. Contributors must declare any personal interest in a product they cover.</p>
<h2>Comments and moderation</h2>
<p>We welcome constructive comments. We remove spam, abuse, unlawful content and unsolicited promotion.</p>
${reach(c)}`,
  },
  {
    slug: 'corrections-policy',
    title: 'Corrections Policy',
    group: 'Trust & Editorial',
    regions: 'All countries',
    description: 'How errors are reported and fixed.',
    build: (c) => `
${stamp(c)}
<p>Prices change quickly and mistakes happen. When you tell us about an error, we investigate and fix it.</p>
<h2>How to report an error</h2>
<p>Email <a href="mailto:${c.email}">${c.email}</a> with the page link, what is wrong, the correct information and, if possible, a source (for example a retailer link).</p>
<h2>What we do</h2>
<ul>
<li>We acknowledge reports, usually within 3 business days.</li>
<li>Factual errors are corrected as soon as they are verified.</li>
<li>For significant corrections we add a note describing what changed and when.</li>
<li>If we cannot verify a report we may leave the page unchanged and will say why when you ask.</li>
</ul>
<h2>Price changes are not errors</h2>
<p>A seller changing its price after our last review is not a mistake on our side, which is why each page shows when its prices were last reviewed. See our <a href="/disclaimer">Disclaimer</a>.</p>`,
  },
  {
    slug: 'price-methodology',
    title: 'How We Collect and Verify Prices',
    group: 'Trust & Editorial',
    regions: 'All countries',
    description: 'Methodology page — explains sources, currencies and freshness (E-E-A-T).',
    build: (c) => `
${stamp(c)}
<p>This page explains how ${c.siteName} aims to collect, check and present prices.</p>
<h2>Sources</h2>
<ul>
<li>Official manufacturer and brand websites.</li>
<li>Authorised retailers and marketplaces in each country.</li>
<li>Public price lists and reputable industry sources.</li>
</ul>
<h2>Local pricing</h2>
<p>We show prices in the local currency of the selected country, reflecting local taxes and availability where we can. Different countries can show very different prices for the same product.</p>
<h2>Freshness</h2>
<p>Each page shows when its prices were last reviewed. Prices older than a few days are marked as less recent. Fast-moving categories (for example phones) are reviewed more often.</p>
<h2>Currency conversion</h2>
<p>Where a price is available only in another currency, we convert it using a recent exchange rate and say so. Conversions are indicative.</p>
<h2>Limits</h2>
<p>We cannot see every seller or every promotion, and prices can change at any moment. Always confirm with the seller. See our <a href="/disclaimer">Disclaimer</a>.</p>
<h2>Report a problem</h2>
${reach(c)}`,
  },
  {
    slug: 'ai-content-disclosure',
    title: 'AI Content Disclosure',
    group: 'Trust & Editorial',
    regions: 'All countries (EU AI Act transparency, Google guidance)',
    description: 'Transparency about AI-assisted content.',
    build: (c) => `
${stamp(c)}
<p>${c.siteName} uses artificial-intelligence tools to help research, structure and draft some content, such as summaries of specifications and buying guides.</p>
<h2>How AI is used</h2>
<ul>
<li>AI helps collect and organise publicly available information and prepare first drafts.</li>
<li>Our editorial team reviews content before publication and is responsible for what is published.</li>
<li>AI is not used to create fake reviews, fake testimonials or fake user comments.</li>
</ul>
<h2>Limits</h2>
<p>AI can make mistakes. If you spot an error, please tell us — see our <a href="/corrections-policy">Corrections Policy</a>.</p>
<h2>Your data</h2>
<p>We do not send visitors' personal data (such as subscriber emails or comments) to AI tools for content generation.</p>
${reach(c)}`,
  },

  /* ───────────────────── DISCLOSURES ───────────────────── */
  {
    slug: 'affiliate-disclosure',
    title: 'Affiliate Disclosure',
    group: 'Disclosures',
    regions: 'USA (FTC), UK (ASA/CMA), EU, all countries',
    description: 'FTC / ASA compliant affiliate and sponsored-link disclosure.',
    build: (c) => `
${stamp(c)}
<p>${c.siteName} may contain affiliate links. If you click such a link and buy something, we may earn a commission <strong>at no extra cost to you</strong>.</p>
<h2>What this means</h2>
<ul>
<li>Affiliate links help fund the free information we publish.</li>
<li>Commissions do not change the price you pay.</li>
<li>Our assessments and rankings are not influenced by commissions — see our <a href="/editorial-policy">Editorial Policy</a>.</li>
<li>We are not responsible for the products, prices or policies of the retailers we link to.</li>
</ul>
<h2>Sponsored content</h2>
<p>If a page is sponsored or we received a free product, we say so clearly on that page.</p>
<p>This disclosure is provided in line with the U.S. Federal Trade Commission's Endorsement Guides (16 CFR Part 255), the UK Advertising Standards Authority / CMA guidance and EU consumer-protection rules.</p>
${reach(c)}`,
  },
  {
    slug: 'advertising-disclosure',
    title: 'Advertising Disclosure',
    group: 'Disclosures',
    regions: 'All countries (Google AdSense policy)',
    description: 'Describes advertising, third-party ad cookies and opt-out choices.',
    build: (c) => `
${stamp(c)}
<p>${c.siteName} may show advertising. Advertisements are clearly separated from editorial content, and paid or sponsored placements are labelled.</p>
<h2>Third-party advertising</h2>
<p>When advertising is enabled, third-party vendors, including Google, may use cookies or similar technologies to serve ads based on your prior visits to this and other websites. These vendors may collect information such as your IP address and browsing activity.</p>
<h2>Your choices</h2>
<ul>
<li>Manage Google ad personalisation at <a href="https://adssettings.google.com" rel="nofollow noopener" target="_blank">adssettings.google.com</a>.</li>
<li>Opt out of interest-based advertising from participating companies: <a href="https://optout.aboutads.info" rel="nofollow noopener" target="_blank">optout.aboutads.info</a> (USA), <a href="https://www.youronlinechoices.com" rel="nofollow noopener" target="_blank">youronlinechoices.com</a> (EU/UK), <a href="https://youradchoices.ca" rel="nofollow noopener" target="_blank">youradchoices.ca</a> (Canada).</li>
<li>Use your browser's cookie controls or a Global Privacy Control signal; see our <a href="/cookie-policy">Cookie Policy</a>.</li>
</ul>
<h2>Advertising with us</h2>
<p>For advertising and partnership enquiries contact <a href="mailto:${c.email}">${c.email}</a>. Advertisers do not influence our editorial content.</p>
<p>See also our <a href="/affiliate-disclosure">Affiliate Disclosure</a> and <a href="/privacy-policy">Privacy Policy</a>.</p>`,
  },
  {
    slug: 'cookie-policy',
    title: 'Cookie Policy',
    group: 'Disclosures',
    regions: 'EU / UK (ePrivacy), USA, all countries',
    description: 'Cookies and local storage actually used by the site.',
    build: (c) => `
${stamp(c)}
<p>This policy explains the cookies and similar technologies used on ${host(c)}.</p>
<h2>What we use</h2>
<table>
<thead><tr><th>Name</th><th>Purpose</th><th>Type</th><th>Duration</th></tr></thead>
<tbody>
<tr><td><code>user_country</code></td><td>Remembers your selected or detected country so prices show in your currency</td><td>Functional (first-party cookie)</td><td>1 year</td></tr>
<tr><td>Browser local storage (comment tokens, saved name/email, recently viewed items)</td><td>Lets you edit your own comment, pre-fills the comment form and shows items you viewed</td><td>Functional (stays in your browser)</td><td>Until you clear it</td></tr>
<tr><td>Security / network cookies from our CDN</td><td>Protect the Site from abuse and bots</td><td>Strictly necessary (third-party provider)</td><td>Session or short</td></tr>
</tbody>
</table>
<h2>Advertising and affiliate cookies</h2>
<p>If we enable advertising or affiliate links, the advertising or affiliate partner may set its own cookies. See our <a href="/advertising-disclosure">Advertising Disclosure</a> for details and opt-out options. Where the law requires consent for these cookies, we ask for it before they are used.</p>
<h2>Managing cookies</h2>
<p>You can block or delete cookies in your browser settings (see your browser's help pages). Blocking functional cookies may mean the Site shows the default country instead of yours. We honour Global Privacy Control signals where required by law.</p>
<h2>Contact</h2>
${reach(c)}`,
  },
  {
    slug: 'dmca-copyright',
    title: 'Copyright / DMCA Policy',
    group: 'Disclosures',
    regions: 'USA (DMCA), EU, all countries',
    description: 'How copyright owners can report infringement.',
    build: (c) => `
${stamp(c)}
<p>${c.siteName} respects intellectual-property rights. If you believe material on the Site infringes your copyright, send us a notice.</p>
<h2>Notice of infringement</h2>
<p>Email <a href="mailto:${c.email}">${c.email}</a> with:</p>
<ol>
<li>Your name, contact details and signature (electronic is fine).</li>
<li>A description of the copyrighted work you claim is infringed.</li>
<li>The exact URL(s) of the material on our Site.</li>
<li>A statement that you have a good-faith belief the use is not authorised by the owner, its agent or the law.</li>
<li>A statement that the information in your notice is accurate and, under penalty of perjury, that you are the owner or authorised to act for the owner.</li>
</ol>
<h2>Counter-notice</h2>
<p>If you believe material was removed by mistake, you may send a counter-notice with your contact details, the removed material and its former URL, a statement under penalty of perjury that you believe it was removed by mistake, and consent to the jurisdiction of the relevant court.</p>
<h2>Repeat infringers</h2>
<p>We may terminate access for users who repeatedly infringe copyright.</p>
<p>We act on valid notices promptly. Requests under EU and other national copyright laws can use the same address.</p>`,
  },

  /* ────────────────── PRIVACY — EU / UK ────────────────── */
  {
    slug: 'gdpr-privacy-rights',
    title: 'Privacy Rights for the EU, EEA, UK and Switzerland (GDPR)',
    group: 'Privacy — EU / UK',
    regions: 'EU, EEA, United Kingdom, Switzerland',
    description: 'GDPR / UK GDPR information: controller, legal bases and your rights.',
    build: (c) => `
${stamp(c)}
<p>This page supplements our <a href="/privacy-policy">Privacy Policy</a> for people in the European Union, European Economic Area, United Kingdom and Switzerland.</p>
<h2>Who is the controller</h2>
<p>${who(c)}${c.address ? `, ${c.address.replace(/\n/g, ', ')}` : ''}. Contact: <a href="mailto:${c.email}">${c.email}</a>.</p>
<h2>Purposes and legal bases</h2>
<table>
<thead><tr><th>Purpose</th><th>Data</th><th>Legal basis</th></tr></thead>
<tbody>
<tr><td>Send price-alert emails</td><td>Email address, country</td><td>Consent (Art. 6(1)(a))</td></tr>
<tr><td>Publish and moderate comments / reviews</td><td>Name, optional email, comment</td><td>Legitimate interests (Art. 6(1)(f)) — running a discussion and preventing abuse</td></tr>
<tr><td>Show local prices</td><td>Country (from IP), country cookie</td><td>Legitimate interests; the cookie is functional</td></tr>
<tr><td>Security and logs</td><td>IP address, request data</td><td>Legitimate interests — keeping the Site secure</td></tr>
<tr><td>Advertising / affiliate cookies (if enabled)</td><td>Cookie identifiers, browsing data</td><td>Consent (Art. 6(1)(a) and ePrivacy)</td></tr>
<tr><td>Legal compliance</td><td>As required</td><td>Legal obligation (Art. 6(1)(c))</td></tr>
</tbody>
</table>
<h2>Your rights</h2>
<ul>
<li>Access your personal data and receive a copy.</li>
<li>Rectification of inaccurate data.</li>
<li>Erasure ("right to be forgotten").</li>
<li>Restriction of processing.</li>
<li>Data portability.</li>
<li>Objection to processing based on legitimate interests.</li>
<li>Withdraw consent at any time (this does not affect earlier processing).</li>
<li>Lodge a complaint with your supervisory authority, for example your national data-protection authority, the UK Information Commissioner's Office (ICO), or the Swiss FDPIC.</li>
</ul>
<p>Email us to exercise any right. We may need to verify your identity and will respond within one month.</p>
<h2>International transfers</h2>
<p>Where data is transferred outside the EEA/UK, we use safeguards such as adequacy decisions or Standard Contractual Clauses.</p>
<h2>Retention</h2>
<p>See the retention section in our <a href="/privacy-policy">Privacy Policy</a>.</p>
<h2>No automated decision-making</h2>
<p>We do not make decisions about you based solely on automated processing that produces legal or similarly significant effects.</p>`,
  },

  /* ──────────────────── PRIVACY — USA ──────────────────── */
  {
    slug: 'us-privacy-rights',
    title: 'US State Privacy Rights and "Do Not Sell or Share" Notice',
    group: 'Privacy — USA',
    regions: 'USA — California (CCPA/CPRA), Colorado, Connecticut, Virginia, Texas, Oregon and other states',
    description: 'CCPA/CPRA and other US state privacy notice, including Do Not Sell or Share.',
    build: (c) => `
${stamp(c)}
<p>This notice supplements our <a href="/privacy-policy">Privacy Policy</a> for residents of California and other US states with consumer privacy laws (for example Colorado, Connecticut, Virginia, Utah, Texas, Oregon and Montana).</p>
<h2>Categories of personal information we collect</h2>
<ul>
<li><strong>Identifiers</strong> — email address, name entered in comments, IP address.</li>
<li><strong>Internet or network activity</strong> — pages viewed, device and browser data.</li>
<li><strong>Approximate geolocation</strong> — country derived from IP.</li>
<li><strong>User content</strong> — comments and reviews.</li>
</ul>
<p>We collect this directly from you and automatically through your use of the Site, for the purposes in our Privacy Policy. We do not collect sensitive personal information.</p>
<h2>Do Not Sell or Share My Personal Information</h2>
<p>We do <strong>not sell</strong> personal information for money. If advertising partners are enabled on the Site, their cookies may constitute "sharing" for cross-context behavioural advertising under California law. You can opt out by:</p>
<ul>
<li>Enabling a <strong>Global Privacy Control (GPC)</strong> signal in your browser, which we treat as a valid opt-out request where required;</li>
<li>Using the opt-out tools in our <a href="/advertising-disclosure">Advertising Disclosure</a>; or</li>
<li>Emailing <a href="mailto:${c.email}">${c.email}</a> with the subject "Do Not Sell or Share".</li>
</ul>
<h2>Your rights</h2>
<ul>
<li>Know / access the personal information we hold about you.</li>
<li>Delete your personal information.</li>
<li>Correct inaccurate information.</li>
<li>Opt out of sale, sharing and targeted advertising.</li>
<li>Not be discriminated against for exercising your rights.</li>
<li>Appeal a decision (in states that provide this right) by replying to our response.</li>
</ul>
<p>To make a request, email <a href="mailto:${c.email}">${c.email}</a>. You may use an authorised agent. We verify requests and respond within 45 days (extendable once where allowed).</p>
<h2>Retention</h2>
<p>See our Privacy Policy. We keep personal information only as long as needed for the purposes described.</p>
<h2>Children</h2>
<p>We do not knowingly collect personal information from children under 13 (or sell or share data of consumers under 16 without the required consent). See our Privacy Policy.</p>
<h2>California "Shine the Light"</h2>
<p>We do not disclose personal information to third parties for their own direct marketing purposes.</p>`,
  },

  /* ───────────────── PRIVACY — OTHER COUNTRIES ───────────────── */
  {
    slug: 'international-privacy-rights',
    title: 'Privacy Rights in Other Countries',
    group: 'Privacy — Other countries',
    regions: 'Canada, Brazil, Australia, India, UAE, Saudi Arabia, Pakistan, Singapore, South Africa, Japan, South Korea, Turkey and more',
    description: 'Country-by-country privacy information (PIPEDA, LGPD, DPDP, PDPL, POPIA, etc.).',
    build: (c) => `
${stamp(c)}
<p>${c.siteName} serves visitors in many countries. This page summarises how we handle privacy for the main laws that apply. It supplements our <a href="/privacy-policy">Privacy Policy</a>. For the EU/UK see <a href="/gdpr-privacy-rights">GDPR rights</a>; for the US see <a href="/us-privacy-rights">US privacy rights</a>.</p>
<h2>Canada — PIPEDA and provincial laws (including Quebec Law 25)</h2>
<p>We collect personal information with your consent and for the purposes in our Privacy Policy. You may access and correct your information, withdraw consent and complain to the Office of the Privacy Commissioner of Canada (or your provincial regulator).</p>
<h2>Brazil — LGPD</h2>
<p>You may request confirmation of processing, access, correction, anonymisation, portability, deletion, information about sharing, and revocation of consent. You may complain to the ANPD (Autoridade Nacional de Proteção de Dados).</p>
<h2>Australia — Privacy Act 1988 (APPs)</h2>
<p>You may request access to and correction of your personal information and make a complaint to us, and then to the Office of the Australian Information Commissioner (OAIC).</p>
<h2>India — Digital Personal Data Protection Act, 2023</h2>
<p>We process personal data with your consent or for permitted legitimate uses. You may request access, correction, erasure and grievance redressal, and nominate someone to exercise rights on your behalf. Contact us first; unresolved complaints may go to the Data Protection Board of India.</p>
<h2>Pakistan</h2>
<p>We handle personal data in line with applicable Pakistani law, including the Prevention of Electronic Crimes Act 2016, and will follow any comprehensive data-protection law once in force. You may ask us to access, correct or delete your data.</p>
<h2>United Arab Emirates — Federal Decree-Law No. 45 of 2021 (PDPL)</h2>
<p>You may request access, correction, deletion, restriction, portability and object to certain processing, and withdraw consent.</p>
<h2>Saudi Arabia — Personal Data Protection Law (PDPL)</h2>
<p>You may request information, access, correction and destruction of your personal data and withdraw consent. Data is processed in line with the PDPL and its regulations, including rules on transfers outside the Kingdom.</p>
<h2>Singapore — PDPA</h2>
<p>We collect, use and disclose personal data with consent or as permitted by the PDPA. You may request access and correction and withdraw consent.</p>
<h2>South Africa — POPIA</h2>
<p>You may request access, correction and deletion, object to processing and complain to the Information Regulator.</p>
<h2>Japan (APPI), South Korea (PIPA), Turkey (KVKK) and other countries</h2>
<p>We respect local data-protection laws. Where you have rights to access, correct, delete or object, email us and we will handle your request as the local law requires.</p>
<h2>How to exercise your rights</h2>
${reach(c)}
<p>Tell us your country and what you would like us to do. We may ask you to verify your identity.</p>`,
  },

  /* ──────────────────────── OTHER ──────────────────────── */
  {
    slug: 'accessibility-statement',
    title: 'Accessibility Statement',
    group: 'Other',
    regions: 'EU (European Accessibility Act), USA (ADA), UK (Equality Act)',
    description: 'Commitment to WCAG and how to report accessibility barriers.',
    build: (c) => `
${stamp(c)}
<p>${c.siteName} wants everyone to be able to use ${host(c)}. We aim to meet the Web Content Accessibility Guidelines (WCAG) 2.1 Level AA.</p>
<h2>What we do</h2>
<ul>
<li>Use semantic headings, descriptive links and text alternatives for meaningful images.</li>
<li>Support keyboard navigation and visible focus.</li>
<li>Keep text readable with sufficient contrast and resizable text, including a dark theme.</li>
<li>Make the layout work on phones, tablets and desktops.</li>
</ul>
<h2>Known limitations</h2>
<p>Some older pages, third-party embeds and product images supplied by others may not be fully accessible yet. We are working to improve them.</p>
<h2>Feedback</h2>
<p>If you have trouble using any part of the Site, email <a href="mailto:${c.email}">${c.email}</a> with the page and the problem. We aim to reply within 5 business days and to offer the information in another way where possible.</p>`,
  },
  {
    slug: 'impressum',
    title: 'Impressum (Legal Notice)',
    group: 'Other',
    regions: 'Germany, Austria, Switzerland (Impressum / § 5 DDG)',
    description: 'Mandatory provider identification for German-speaking countries. Needs your postal address.',
    needsAddress: true,
    build: (c) => `
<h2>Angaben gemäß § 5 DDG / Information pursuant to § 5 DDG</h2>
<p><strong>${who(c)}</strong><br>${c.address.replace(/\n/g, '<br>')}${c.country ? `<br>${c.country}` : ''}</p>
<h2>Kontakt / Contact</h2>
<p>E-Mail: <a href="mailto:${c.email}">${c.email}</a></p>
<h2>Verantwortlich für den Inhalt / Responsible for content</h2>
<p>${who(c)}, ${c.address.replace(/\n/g, ', ')}</p>
<h2>Haftung für Inhalte / Liability for content</h2>
<p>Wir sind für eigene Inhalte nach den allgemeinen Gesetzen verantwortlich. Preise und Angaben ohne Gewähr. / We are responsible for our own content under general law. Prices and details are provided without guarantee — see our <a href="/disclaimer">Disclaimer</a>.</p>
<h2>Haftung für Links / Liability for links</h2>
<p>Unser Angebot enthält Links zu externen Webseiten, auf deren Inhalte wir keinen Einfluss haben. / Our site contains links to external websites whose content we do not control.</p>
<h2>Urheberrecht / Copyright</h2>
<p>Die durch uns erstellten Inhalte unterliegen dem Urheberrecht. / Content created by us is protected by copyright. See our <a href="/dmca-copyright">Copyright page</a>.</p>`,
  },
]

export function buildPageHtml(slug: string, ctx: PageContext): string | null {
  const p = RECOMMENDED_PAGES.find((x) => x.slug === slug)
  return p ? p.build(ctx).trim() : null
}

/** An existing page counts as a placeholder (safe to replace) when it is tiny. */
export const STUB_MAX_LENGTH = 300
