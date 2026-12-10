import { SUPPORT_EMAIL } from './site';

export interface LegalSection {
  id: string;
  heading: string;
  paragraphs?: string[];
  listItems?: string[];
}

export const LEGAL_UPDATED = '[EFFECTIVE DATE]';

export const LEGAL = {
  entityName: 'FOL Digital Library',
  address: '[REGISTERED ADDRESS]',
  governingLaw: '[GOVERNING COUNTRY/STATE]',
  minimumAge: '[MINIMUM AGE]',
  contactEmail: SUPPORT_EMAIL,
} as const;

export const TERMS_SECTIONS: LegalSection[] = [
  {
    id: 'about-these-terms',
    heading: '1. About these terms',
    paragraphs: [
      `These Terms of Use govern your use of the ${LEGAL.entityName} at foldigital.org (the "Library"), operated by ${LEGAL.entityName} ("FOL", "we", "us"). By creating an account or using the Library you agree to these terms. If you do not agree, please do not use the Library.`,
    ],
  },
  {
    id: 'eligibility-and-accounts',
    heading: '2. Eligibility and accounts',
    paragraphs: [
      `You must be at least ${LEGAL.minimumAge} years old to create an account. You agree to provide accurate information, keep your password confidential, and tell us promptly at ${LEGAL.contactEmail} if you suspect unauthorised use of your account. You are responsible for activity under your account.`,
    ],
  },
  {
    id: 'what-the-library-offers',
    heading: '3. What the Library offers',
    paragraphs: [
      'The Library provides books, teachings, audio, journals, courses and related resources. Some items are free, some are paid, and some are available to members only. Availability may change, and we may add, update or remove items at any time.',
    ],
  },
  {
    id: 'your-licence-to-use-content',
    heading: '4. Your licence to use content',
    paragraphs: [
      'When you access or download an item, we give you a personal, non-exclusive, non-transferable licence to use it for your own private study and reflection. Downloads are available only where an item allows them. You may not copy, resell, redistribute, publicly share, or publish any content from the Library without our written permission.',
    ],
  },
  {
    id: 'intellectual-property',
    heading: '5. Intellectual property',
    paragraphs: [
      'All content in the Library, including books, teachings, recordings, cover artwork, the FOL name and logo, and the design of the site, is owned by FOL, its author, or its licensors and is protected by copyright and other laws. These terms do not transfer any ownership to you.',
    ],
  },
  {
    id: 'acceptable-use',
    heading: '6. Acceptable use',
    paragraphs: [
      'You agree not to: share your account or its access with others; bypass or attempt to bypass access controls, download limits or security; copy or scrape the Library at scale; upload harmful or unlawful material; interfere with the operation of the Library; or use the Library to harass or harm others.',
    ],
  },
  {
    id: 'mentorship-requests',
    heading: '7. Mentorship requests',
    paragraphs: [
      'You may submit a mentorship request through the Library. Submitting a request does not guarantee a reply, a place or a mentoring relationship. We review requests at our discretion and respond as capacity allows.',
    ],
  },
  {
    id: 'paid-content-and-memberships',
    heading: '8. Paid content and memberships',
    paragraphs: [
      'Where paid items, subscriptions or memberships are offered, their price, billing period, and any renewal or refund terms will be shown before you pay and form part of these terms. [PAYMENT AND REFUND TERMS: to be completed when payments are introduced.]',
    ],
  },
  {
    id: 'third-party-services-and-links',
    heading: '9. Third-party services and links',
    paragraphs: [
      'The Library relies on third-party services (for example hosting and sign-in services) and may link to external websites. We are not responsible for the content or practices of third parties.',
    ],
  },
  {
    id: 'disclaimer',
    heading: '10. Disclaimer',
    paragraphs: [
      'The Library\'s content is provided for education and inspiration. It is not professional advice (legal, medical, financial or otherwise). The Library is provided "as is" and we do not guarantee that it will always be available, error-free or uninterrupted.',
    ],
  },
  {
    id: 'limitation-of-liability',
    heading: '11. Limitation of liability',
    paragraphs: [
      'To the fullest extent permitted by law, FOL is not liable for indirect or consequential loss arising from your use of the Library. Nothing in these terms limits liability that cannot be limited by law.',
    ],
  },
  {
    id: 'suspension-and-termination',
    heading: '12. Suspension and termination',
    paragraphs: [
      `We may suspend or close an account that breaks these terms or puts the Library or other users at risk. You may stop using the Library and ask us to close your account at any time by emailing ${LEGAL.contactEmail}.`,
    ],
  },
  {
    id: 'changes-to-these-terms',
    heading: '13. Changes to these terms',
    paragraphs: [
      'We may update these terms from time to time. The date at the top shows when they were last changed. If you keep using the Library after an update, you accept the updated terms.',
    ],
  },
  {
    id: 'governing-law',
    heading: '14. Governing law',
    paragraphs: [
      `These terms are governed by the laws of ${LEGAL.governingLaw}.`,
    ],
  },
  {
    id: 'contact',
    heading: '15. Contact',
    paragraphs: [
      `Questions about these terms? Email ${LEGAL.contactEmail}. Our address: ${LEGAL.address}.`,
    ],
  },
];

export const PRIVACY_SECTIONS: LegalSection[] = [
  {
    id: 'who-we-are',
    heading: '1. Who we are',
    paragraphs: [
      `This Privacy Policy explains how ${LEGAL.entityName} ("FOL", "we", "us") collects, uses and protects personal information when you use the ${LEGAL.entityName} at foldigital.org.`,
    ],
  },
  {
    id: 'information-we-collect',
    heading: '2. Information we collect',
    listItems: [
      'Account information: your email address and a password (stored in protected form by our sign-in provider) and [OTHER PROFILE FIELDS, e.g. name].',
      'Mentorship requests: the details you enter in the request form, [LIST THE EXACT FORM FIELDS].',
      'Usage information: basic technical data such as device and browser type, and your access to items you open or download, where the Library records it.',
      `Messages: anything you send to ${LEGAL.contactEmail}.`,
    ],
  },
  {
    id: 'how-we-use-information',
    heading: '3. How we use information',
    paragraphs: [
      'To create and secure your account; to provide access to the Library and its content; to respond to mentorship requests and support messages; to keep the Library safe and prevent misuse; to improve the Library; and to send service messages such as account confirmations. We do not sell your personal information.',
    ],
  },
  {
    id: 'our-lawful-basis',
    heading: '4. Our lawful basis',
    paragraphs: [
      'We process personal information to perform our agreement with you (providing your account and access), with your consent where required, to meet legal obligations, and for our legitimate interests in running and protecting the Library. [CONFIRM APPLICABLE DATA PROTECTION LAWS, e.g. the Nigeria Data Protection Act 2023.]',
    ],
  },
  {
    id: 'who-we-share-it-with',
    heading: '5. Who we share it with',
    paragraphs: [
      'We use trusted service providers to run the Library: Supabase (database, sign-in and file storage) and Vercel (website hosting). [ADD EMAIL SERVICE PROVIDER WHEN INTRODUCED.] They process data on our behalf and only as needed to provide their service. We may also disclose information if the law requires it or to protect rights and safety.',
    ],
  },
  {
    id: 'where-data-is-stored',
    heading: '6. Where data is stored',
    paragraphs: [
      'Our providers may store and process data in countries other than your own. We take reasonable steps to make sure your information stays protected wherever it is processed.',
    ],
  },
  {
    id: 'cookies-and-local-storage',
    heading: '7. Cookies and local storage',
    paragraphs: [
      'The Library uses essential browser storage to keep you signed in and remember basic preferences. We do not use advertising cookies. [UPDATE IF ANALYTICS ARE ADDED.]',
    ],
  },
  {
    id: 'how-long-we-keep-it',
    heading: '8. How long we keep it',
    paragraphs: [
      `We keep your information while your account is active and for as long as needed to provide the Library and meet legal duties. You can ask us to delete your account and associated personal data by emailing ${LEGAL.contactEmail}, subject to any legal retention requirements. [RETENTION PERIODS]`,
    ],
  },
  {
    id: 'security',
    heading: '9. Security',
    paragraphs: [
      "We use access controls and encrypted connections, and we restrict who can manage the Library's content and data. No system is completely secure, so we cannot guarantee absolute security.",
    ],
  },
  {
    id: 'your-rights',
    heading: '10. Your rights',
    paragraphs: [
      `Depending on where you live, you may have the right to access, correct, delete or restrict the use of your personal information, to object to certain processing, and to withdraw consent. To make a request, email ${LEGAL.contactEmail}. You may also complain to your local data protection authority.`,
    ],
  },
  {
    id: 'children',
    heading: '11. Children',
    paragraphs: [
      `The Library is not intended for people under ${LEGAL.minimumAge}. If you believe a child has given us personal information, contact us and we will delete it.`,
    ],
  },
  {
    id: 'changes-to-this-policy',
    heading: '12. Changes to this policy',
    paragraphs: [
      'We may update this policy. The date at the top shows when it was last changed.',
    ],
  },
  {
    id: 'contact',
    heading: '13. Contact',
    paragraphs: [
      `Questions about privacy? Email ${LEGAL.contactEmail}. Our address: ${LEGAL.address}.`,
    ],
  },
];
