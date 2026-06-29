import { describe, expect, it } from "vitest";
import { hasTurkishSupport, turkishSupportFlags } from "./turkish-support";

describe("hasTurkishSupport", () => {
  it("returns true when only dubbing is Turkish", () => {
    expect(hasTurkishSupport({ audio: ["tr"], subtitles: ["en"] })).toBe(true);
  });

  it("returns true when only subtitles are Turkish", () => {
    expect(hasTurkishSupport({ audio: ["en"], subtitles: ["tr"] })).toBe(true);
  });

  it("returns true when both dubbing and subtitles are Turkish", () => {
    expect(hasTurkishSupport({ audio: ["tr"], subtitles: ["tr"] })).toBe(true);
  });

  it("returns false when neither dubbing nor subtitles are Turkish", () => {
    expect(hasTurkishSupport({ audio: ["en"], subtitles: ["de"] })).toBe(false);
  });
});

describe("turkishSupportFlags", () => {
  it("sets dubbing flag only", () => {
    expect(turkishSupportFlags({ audio: ["tr"], subtitles: ["en"] })).toEqual({
      turkishDubbing: true,
      turkishSubtitles: false,
    });
  });

  it("sets subtitle flag only", () => {
    expect(turkishSupportFlags({ audio: ["en"], subtitles: ["tr"] })).toEqual({
      turkishDubbing: false,
      turkishSubtitles: true,
    });
  });

  it("sets both flags", () => {
    expect(turkishSupportFlags({ audio: ["tr"], subtitles: ["tr"] })).toEqual({
      turkishDubbing: true,
      turkishSubtitles: true,
    });
  });

  it("sets neither flag", () => {
    expect(turkishSupportFlags({ audio: ["en"], subtitles: ["de"] })).toEqual({
      turkishDubbing: false,
      turkishSubtitles: false,
    });
  });
});
