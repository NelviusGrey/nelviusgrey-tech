export const workDemos: Record<string, {
  liveUrl: string;
  seoTitle: string;
  recordedAt: string;
  videos: { title: string; description: string; src: string; poster: string; captions: string; duration: string; portrait?: boolean }[];
}> = {
  "excel-expert-cleaning-services": {
    liveUrl: "https://eecs.com.ng/",
    seoTitle: "EECS Website Design and Launch Case Study",
    recordedAt: "2026-12-26",
    videos: [
      {
        title: "EECS desktop feature tour",
        description: "A recording of the live website: the wipe-clean hero, real job clips, an interactive before-and-after slider and the three-tap WhatsApp quote builder.",
        src: "/case-studies/eecs/feature-tour.mp4",
        poster: "/case-studies/eecs/hero-before.webp",
        captions: "/case-studies/eecs/feature-tour.vtt",
        duration: "PT36S",
      },
      {
        title: "EECS mobile hero animation",
        description: "The live mobile homepage at 390 pixels wide, showing the dust-clearing animation, compact navigation and quick-contact buttons.",
        src: "/case-studies/eecs/mobile-hero.mp4",
        poster: "/case-studies/eecs/mobile.webp",
        captions: "/case-studies/eecs/mobile-hero.vtt",
        duration: "PT7S",
        portrait: true,
      },
    ],
  },
};
