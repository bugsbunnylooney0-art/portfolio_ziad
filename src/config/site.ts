/**
 * Personal details. Edit this file to update the site.
 * Text that changes per language uses { en, ar }.
 */
export const site = {
  name: { en: 'Ziad Karama', ar: 'زياد كرامة' },
  /** Name split over two lines in the hero. */
  heroName: { en: ['Ziad', 'Karama'], ar: ['زياد', 'كرامة'] },
  title: {
    en: 'Senior Motion Designer & Team Lead',
    ar: 'مصمم موشن جرافيك أول وقائد فريق',
  },
  location: { en: 'Cairo, Egypt', ar: 'القاهرة، مصر' },
  /** CV file in /public. Set to null to hide the download button. */
  cv: '/Ziad_Karama_CV.pdf' as string | null,

  /** Videos that play in the hero wall (ids from src/content/projects.json). */
  heroWall: [
    'eramex-gta-mission',
    'erammedia-cube-journey',
    'eramex-eid',
    'eramgroup-new-year-2027',
    'eramex-cross-section',
    'homeservice-gta-mission',
    'eramex-game',
    'eramex-national-day',
    'tbm-shapes-motion',
    'erammedia-grunge-intro',
    'eramex-window-to-window',
    'eurotec-saviola',
    'erammedia-egypt-branding',
    'homeservice-halloween',
    'eramex-cities-routes',
  ],

  contact: {
    email: 'ziadkarama2@gmail.com',
    /** International format, digits only, no + or spaces. */
    whatsapp: '201000164476',
    vimeo: 'user238977230',
    behance: 'ziadkarama379a',
  },

  /** Tool groups shown in the About section (from the CV). */
  toolGroups: [
    {
      label: { en: 'Motion & video', ar: 'موشن وفيديو' },
      items: ['After Effects', 'Premiere Pro', 'DaVinci Resolve', 'Final Cut Pro'],
    },
    { label: { en: 'Design', ar: 'تصميم' }, items: ['Photoshop', 'Illustrator', 'InDesign'] },
    { label: { en: 'AI generation', ar: 'التوليد بالذكاء الاصطناعي' }, items: ['Higgsfield', 'Magnific', 'Sequencer'] },
    {
      label: { en: 'Claude workflows', ar: 'سير عمل Claude' },
      items: ['AE scripting', 'Brand research', 'Color grading', 'Talking-head edits'],
    },
  ],

  /** Experience timeline (from the CV). */
  experience: [
    {
      role: { en: 'Senior Motion Designer & Team Lead', ar: 'مصمم موشن أول وقائد فريق' },
      company: 'Eram Group',
      period: { en: 'Jul 2025 – Present', ar: 'يوليو ٢٠٢٥ – الآن' },
      body: {
        en: 'Lead a team of four motion and graphic designers. Own the visual style and deadlines for every brand; the team delivers about 130 videos and posts a month. Built one production system: fixed project structure, scripted After Effects builds and monthly evaluations.',
        ar: 'أقود فريقًا من أربعة مصممي موشن وجرافيك، وأتولى الهوية البصرية والمواعيد لكل العلامات؛ يسلّم الفريق نحو ١٣٠ فيديو وتصميمًا شهريًا. بنيت نظام إنتاج موحّد: هيكل مشاريع ثابت، قوالب أفتر إفكتس مبرمجة، وتقييمات شهرية.',
      },
    },
    {
      role: { en: 'Freelance Motion & Video Editor', ar: 'موشن ومونتير مستقل' },
      company: 'TBM',
      period: { en: '2025 – Present', ar: '٢٠٢٥ – الآن' },
      body: {
        en: 'Ad videos, social reels and motion graphics from concept to final render.',
        ar: 'فيديوهات إعلانية وريلز وموشن جرافيك من الفكرة حتى الرندر النهائي.',
      },
    },
    {
      role: { en: 'Motion & Video Editor', ar: 'موشن ومونتير' },
      company: 'Elevate Construction',
      period: { en: '2024 – 2025', ar: '٢٠٢٤ – ٢٠٢٥' },
      body: {
        en: 'Lead editor for social media campaigns and marketing videos.',
        ar: 'المونتير الرئيسي لحملات السوشيال ميديا والفيديوهات التسويقية.',
      },
    },
    {
      role: { en: 'Motion & Video Editor', ar: 'موشن ومونتير' },
      company: 'AlAbbar Group',
      period: { en: '2024 – 2025', ar: '٢٠٢٤ – ٢٠٢٥' },
      body: {
        en: 'Video and motion content for four brands: Amr AlAbbar Properties, AlAbbar Capital Investments, El Zahab El Aswad Perfumes and Gyant Furniture.',
        ar: 'محتوى فيديو وموشن لأربع علامات: عمرو العبار للعقارات، العبار كابيتال للاستثمار، عطور الذهب الأسود، وجيانت للأثاث.',
      },
    },
    {
      role: { en: 'Motion & Video Editor', ar: 'موشن ومونتير' },
      company: 'Arcan Interior (US, remote)',
      period: { en: 'Sep 2023 – 2025', ar: 'سبتمبر ٢٠٢٣ – ٢٠٢٥' },
      body: {
        en: 'Brand videos, interior walkthrough edits and product animation.',
        ar: 'فيديوهات للعلامة، مونتاج جولات داخلية، وتحريك منتجات.',
      },
    },
    {
      role: { en: 'Video Editor', ar: 'مونتير' },
      company: 'Affquare Marketing Agency',
      period: { en: 'May – Sep 2023', ar: 'مايو – سبتمبر ٢٠٢٣' },
      body: {
        en: 'Edited video for performance-marketing campaigns across agency clients.',
        ar: 'مونتاج فيديوهات لحملات التسويق بالأداء لعملاء الوكالة.',
      },
    },
    {
      role: { en: 'Graphic & Motion Designer', ar: 'مصمم جرافيك وموشن' },
      company: 'Zarzour Group',
      period: { en: 'Sep 2020 – Jun 2021', ar: 'سبتمبر ٢٠٢٠ – يونيو ٢٠٢١' },
      body: {
        en: 'Social graphics and animated content for Diadora, Giant Bicycle and Starter.',
        ar: 'تصاميم سوشيال ومحتوى متحرك لديادورا وجاينت للدراجات وستارتر.',
      },
    },
    {
      role: { en: 'Freelance Graphic Designer', ar: 'مصمم جرافيك مستقل' },
      company: 'Self-employed',
      period: { en: '2018 – 2023', ar: '٢٠١٨ – ٢٠٢٣' },
      body: {
        en: 'Graphic design, explainers and brand reels for clients in Egypt and the Gulf.',
        ar: 'تصميم جرافيك وفيديوهات شرح وريلز لعملاء في مصر والخليج.',
      },
    },
  ],

  education: [
    {
      en: 'BA, Spanish Language · Ain Shams University, Faculty of Alsun · 2021',
      ar: 'ليسانس اللغة الإسبانية · جامعة عين شمس، كلية الألسن · ٢٠٢١',
    },
  ],
  languages: {
    en: 'Arabic (native) · English (proficient) · Spanish (intermediate)',
    ar: 'العربية (اللغة الأم) · الإنجليزية (متقدم) · الإسبانية (متوسط)',
  },

  /** Brands strip. To use real logos, add files to /public/clients/ and set `logo`. */
  clients: [
    { name: 'Eram Ex' },
    { name: 'Eram Group' },
    { name: 'Eram Media' },
    { name: 'Home Service' },
    { name: 'Eurotec' },
    { name: 'Eram Soft' },
    { name: 'Basic Cup' },
    { name: 'Dars Online' },
    { name: 'Al-Derweesh' },
    { name: 'TBM' },
    { name: 'Sukoon' },
    { name: 'Foodmatic' },
    { name: 'Steed' },
    { name: 'Elevate' },
    { name: 'AlAbbar Group' },
    { name: 'Arcan Interior' },
    { name: 'Burghr' },
    { name: 'Play It' },
    { name: 'Diadora' },
    { name: 'Giant' },
    { name: 'Starter' },
    { name: 'Maghrabi' },
    { name: 'Slip & Go' },
    { name: 'El Santo Tacos' },
    { name: 'Club 01' },
  ] as { name: string; logo?: string }[],

  stats: [
    { value: '8+', label: { en: 'Years in motion & video', ar: 'سنوات في الموشن والفيديو' } },
    { value: '130', label: { en: 'Videos & posts a month (team)', ar: 'فيديو وتصميم شهريًا (الفريق)' } },
    { value: '4', label: { en: 'Designers I lead', ar: 'مصممين أقودهم' } },
  ],
};
