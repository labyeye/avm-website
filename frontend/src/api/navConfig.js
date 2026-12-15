// Main navigation — edit freely. Each item: { label, to, children?: [...] }; children can nest (submenus).
// Child links are /<parent-slug>/<child-slug>; each one becomes a CMS page with that full slug.
const sub = (parent, items) =>
  items.map(([label, slug, children]) => ({
    label,
    to: `/${parent}/${slug}`,
    ...(children ? { children: sub(`${parent}/${slug}`, children) } : {}),
  }));

export const NAV = [
  { label: 'Home', to: '/' },
  {
    label: 'About Us', to: '/about-us',
    // `adminLabel`: name in the admin sidebar. `hidden`: editable in admin, but not in the website menu.
    children: sub('about-us', [
      ['About AVM', 'about-avm'],
      ['Welcome Message', 'principals-welcome'],
      ["Vice Principal's Message", 'vice-principals-message'],
      ['Virtual Tour', 'virtual-tour'],
      ['Working Committee', 'working-committee'],
    ]).map((c) => {
      if (c.to === '/about-us/principals-welcome') return { ...c, adminLabel: "Principal's Message" };
      if (c.to === '/about-us/vice-principals-message') return { ...c, hidden: true };
      return c;
    }),
  },
  {
    label: 'Admission', to: '/admission',
    children: sub('admission', [
      ['Procedure', 'procedure'],
      ['Admission Enquiry', 'enquiry'],
      ['Online Registration', 'online-registration'],
      ['Fee Structure', 'fee-structure'],
    ]).concat([{ label: 'Transfer Certificate', to: '/transfer-certificate' }]),
  },
  {
    label: 'Academics', to: '/academics',
    children: sub('academics', [
      ['Curriculum', 'curriculum'],
      ['Approach to Learning', 'approach-to-learning'],
      ['Facilities', 'facilities'],
      ['Faculty', 'faculty'],
    ]).concat([{ label: 'Sample Papers', to: '/sample-papers' }]),
  },
  {
    label: 'Sports & Events', to: '/sports-and-activities',
    children: sub('sports-and-activities', [
      ['Sports Overview', 'sports-overview'],
      ['Student Leadership', 'student-leadership'],
      ['Achievements', 'achievements'],
    ]).concat([{ label: 'Events', to: '/events' }]),
  },
  {
    label: 'House System', to: '/pastoral',
    children: sub('pastoral/house-system', [
      ['Knowledge House', 'knowledge-house'],
      ['Wisdom House', 'wonder-house'],
      ['Intelligence House', 'intelligent-house'],
      ['Confidence House', 'confidence-house'],
    ]),
  },
  { label: 'Public Disclosure', to: '/public-disclosure' },
  { label: 'Alumni', to: '/alumni' },
  { label: 'Contact Us', to: '/contact-us' },
];
