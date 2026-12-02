export type LanguageMode = 'en' | 'ar';

export interface CelebrationConfig {
  lang: LanguageMode;
  passcode: string;
  celebrantName: string;
  celebrantNameAr: string;
  dateLabel: string;
  dateLabelAr: string;
  heroGreeting: string;
  heroGreetingAr: string;
  letterTitle: string;
  letterTitleAr: string;
  letterBody: string;
  letterBodyAr: string;
  letterSender: string;
  letterSenderAr: string;
  youtubeUrl: string;
  songTitle: string;
  songArtist: string;
}

export interface MemoryPhoto {
  id: string;
  imageSrc: string;
  titleEn: string;
  titleAr: string;
  captionEn: string;
  captionAr: string;
  tagEn: string;
  tagAr: string;
  featured?: boolean;
  isCutout?: boolean;
}
