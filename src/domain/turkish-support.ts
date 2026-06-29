export type LanguageCodes = {
  audio: string[];
  subtitles: string[];
};

export function hasTurkishSupport(languages: LanguageCodes): boolean {
  return languages.audio.includes("tr") || languages.subtitles.includes("tr");
}

export function turkishSupportFlags(languages: LanguageCodes): {
  turkishDubbing: boolean;
  turkishSubtitles: boolean;
} {
  return {
    turkishDubbing: languages.audio.includes("tr"),
    turkishSubtitles: languages.subtitles.includes("tr"),
  };
}

export function languagesFromStoreProduct(spokenLanguages: string[], screenLanguages: string[]): LanguageCodes {
  return {
    audio: spokenLanguages,
    subtitles: screenLanguages,
  };
}
