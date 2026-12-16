import { SUPPORT_EMAIL } from './site';

export interface LegalSection {
  id: string;
  heading: string;
  paragraphs?: string[];
  listItems?: string[];
}

export const LEGAL_UPDATED = 'December 2026';

export const LEGAL = {
  entityName: 'FOL Digital Library',
  address: 'Lagos, Nigeria',
  governingLaw: 'the Federal Republic of Nigeria',
  minimumAge: '16',
  retentionPeriod:
    'When you delete your account, we delete your personal data from our live systems. Copies held in backups are removed within 90 days. We keep only what the law requires us to keep.',
  contactEmail: SUPPORT_EMAIL,
} as const;

export const TERMS_SECTIONS: LegalSection[] = [
  {
    id: 'about-these-terms',
    heading: '1. About these terms',
    paragraphs: [
      `These Terms of Use govern your use of the ${LEGAL.entityName} website at foldigital.org and the ${LEGAL.entityName} Android app (together, the "Library"), operated by ${LEGAL.entityName} ("FOL", "we", "us"). By creating an account or using the Library you agree to these terms. If you do not agree, please do not use the Library.`,
    ],
  },
  {
    id: 'eligibility-and-accounts',
    heading: '2. Eligibility and accounts',
    paragraphs: [
      `You must be at least ${LEGAL.minimumAge} years old to create an account. The Library is not intended for people under ${LEGAL.minimumAge}. You agree to provide accurate information, keep your password confidential, and tell us promptly at ${LEGAL.contactEmail} if you suspect unauthorised use of your account. You are responsible for activity under your account.`,
    ],
  },
  {
    id: 'what-the-library-offers',
    heading: '3. What the Library offers',
    paragraphs: [
      `The Library (across the website and the ${LEGAL.entityName} Android app) provides books, teachings, audio, study journals, quizzes, courses and related resources. Many titles are free; some titles are marked paid or for members and will be available later. Availability may change, and we may add, update or remove items at any time.`,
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
      'All content in the Library, including books, teachings, recordings, cover artwork, the FOL name and logo, and the design of the site and app, is owned by FOL, its author, or its licensors and is protected by copyright and other laws. These terms do not transfer any ownership to you.',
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
    id: 'your-notes-and-learning-activity',
    heading: '7. Your notes and learning activity',
    paragraphs: [
      'Journal notes you write in the Library are your own content, private to you, and you are responsible for what you write. Quizzes, Growth Points, badges and levels are for personal learning only and have no cash value. Points, badges and levels may be changed or reset at our discretion.',
    ],
  },
  {
    id: 'mentorship-requests',
    heading: '8. Mentorship requests',
    paragraphs: [
      'You may submit a mentorship request through the Library. Submitting a request does not guarantee a reply, a place or a mentoring relationship. We review requests at our discretion and respond as capacity allows.',
    ],
  },
  {
    id: 'paid-content-and-memberships',
    heading: '9. Paid content and memberships',
    paragraphs: [
      'Paid items, subscriptions and memberships are not yet available. Where paid items, subscriptions or memberships are offered in the future, their price, billing period, and any renewal or refund terms will be shown before you pay and form part of these terms.',
    ],
  },
  {
    id: 'third-party-services-and-links',
    heading: '10. Third-party services and links',
    paragraphs: [
      'The Library relies on third-party services (for example hosting and sign-in services) and may link to external websites. We are not responsible for the content or practices of third parties.',
    ],
  },
  {
    id: 'disclaimer',
    heading: '11. Disclaimer',
    paragraphs: [
      'The Library\'s content is provided for education and inspiration. It is not professional advice (legal, medical, financial or otherwise). The Library is provided "as is" and we do not guarantee that it will always be available, error-free or uninterrupted.',
    ],
  },
  {
    id: 'limitation-of-liability',
    heading: '12. Limitation of liability',
    paragraphs: [
      'To the fullest extent permitted by law, FOL is not liable for indirect or consequential loss arising from your use of the Library. Nothing in these terms limits liability that cannot be limited by law.',
    ],
  },
  {
    id: 'suspension-and-termination',
    heading: '13. Suspension and termination',
    paragraphs: [
      `We may suspend or close an account that breaks these terms or puts the Library or other users at risk. You may stop using the Library and delete your account yourself in Account settings (or at /delete-account), or ask us to close your account at any time by emailing ${LEGAL.contactEmail}.`,
    ],
  },
  {
    id: 'changes-to-these-terms',
    heading: '14. Changes to these terms',
    paragraphs: [
      'We may update these terms from time to time. The date at the top shows when they were last changed. If you keep using the Library after an update, you accept the updated terms.',
    ],
  },
  {
    id: 'governing-law',
    heading: '15. Governing law',
    paragraphs: [
      `These terms are governed by the laws of ${LEGAL.governingLaw}, and disputes are heard in the courts of Lagos State.`,
    ],
  },
  {
    id: 'contact',
    heading: '16. Contact',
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
      `This Privacy Policy explains how ${LEGAL.entityName} ("FOL", "we", "us") collects, uses and protects personal information when you use the ${LEGAL.entityName} website at foldigital.org and the ${LEGAL.entityName} Android app.`,
    ],
  },
  {
    id: 'information-we-collect',
    heading: '2. Information we collect',
    listItems: [
      'Account: your email address, password (stored in protected form by our sign-in provider) and your full name.',
      'Profile photo (optional): if you choose to upload a photo, we store it privately so that only you can see it in your account. You can remove it at any time, and it is deleted when you delete your account.',
      'Mentorship requests: your full name, email address, phone number, your message and your consent.',
      'Learning activity: titles you save, titles you open, listen to or download, quiz attempts and results, points, badges and level.',
      'Journal notes: notes you write in your Study Journal (private to you; not visible to other users or administrators through the app).',
      'Technical data: device and browser type.',
      `Support messages: messages you send to ${LEGAL.contactEmail}.`,
    ],
    paragraphs: [
      `The same information is used by the ${LEGAL.entityName} Android app.`,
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
      'We handle personal information in line with the Nigeria Data Protection Act 2023 and, where it applies, other data protection laws such as the EU and UK GDPR. We process personal information to perform our agreement with you (providing your account and access), with your consent where required, to meet legal obligations, and for our legitimate interests in running and protecting the Library.',
    ],
  },
  {
    id: 'who-we-share-it-with',
    heading: '5. Who we share it with',
    paragraphs: [
      'We use trusted service providers to run the Library: Supabase (database, sign-in and file storage) and Vercel (website hosting). They process data on our behalf and only as needed to provide their service. We may also disclose information if the law requires it or to protect rights and safety.',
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
      'The Library uses essential browser storage to keep you signed in and remember basic preferences. We do not use advertising cookies.',
    ],
  },
  {
    id: 'how-long-we-keep-it',
    heading: '8. How long we keep it',
    paragraphs: [
      `We keep your information while your account is active and for as long as needed to provide the Library and meet legal duties. You can delete your account yourself in the website or app (Account, Delete account) or through /delete-account, or ask us to delete it by emailing ${LEGAL.contactEmail}. Deleting your account removes the personal data listed above. ${LEGAL.retentionPeriod}`,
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
      `The Library is not intended for people under ${LEGAL.minimumAge}. If you believe a child under ${LEGAL.minimumAge} has given us personal information, contact us at ${LEGAL.contactEmail} and we will delete it.`,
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
