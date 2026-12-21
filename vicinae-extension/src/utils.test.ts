import { describe, expect, it, vi } from "vitest";

vi.mock("@vicinae/api", () => ({
  Icon: {
    CheckCircle: "check-circle",
    Circle: "circle",
    Crown: "crown",
    Star: "star",
    QuestionMarkCircle: "question-mark-circle",
  },
}));

import {
  errorMessage,
  formatBitrate,
  formatFullFormat,
  getQualityIcon,
  getQualityLabel,
  isLosslessQuality,
} from "./utils";
import type { FormatItem } from "./types";

function makeFormatItem(overrides: Partial<FormatItem> = {}): FormatItem {
  return {
    title: "test",
    subtitle: "test",
    icon: "circle",
    type: "format",
    ...overrides,
  };
}

describe("formatBitrate", () => {
  it("returns N/A when sample rate or bit depth is missing or zero", () => {
    expect(formatBitrate(undefined, 24)).toBe("N/A");
    expect(formatBitrate(48000, undefined)).toBe("N/A");
    expect(formatBitrate(0, 24)).toBe("N/A");
    expect(formatBitrate(48000, 0)).toBe("N/A");
  });

  it("formats standard, hi-res, and MHz rates", () => {
    expect(formatBitrate(44100, 16)).toBe("44.1k/16");
    expect(formatBitrate(96000, 24)).toBe("96k/24");
    expect(formatBitrate(192000, 24)).toBe("192k/24");
    expect(formatBitrate(1000000, 32)).toBe("1M/32");
  });
});

describe("formatFullFormat", () => {
  it("returns Unknown format when sample rate or bit depth is missing", () => {
    expect(formatFullFormat(undefined, 24, 2)).toBe("Unknown format");
    expect(formatFullFormat(48000, undefined, 2)).toBe("Unknown format");
    expect(formatFullFormat(0, 24, 2)).toBe("Unknown format");
  });

  it("formats full format with optional channel count", () => {
    expect(formatFullFormat(96000, 24, 2)).toBe("96kHz 24-bit 2ch");
    expect(formatFullFormat(48000, 16, undefined)).toBe("48kHz 16-bit");
    expect(formatFullFormat(48000, 16, 0)).toBe("48kHz 16-bit");
  });
});

describe("errorMessage", () => {
  it("handles Error, string, plain objects, and primitives", () => {
    expect(errorMessage(new Error("boom"))).toBe("boom");
    expect(errorMessage("oops")).toBe("oops");
    expect(errorMessage({ code: 42 })).toBe('{"code":42}');
    expect(errorMessage(undefined)).toBe("undefined");
  });
});

describe("getQualityIcon & getQualityLabel", () => {
  it("classifies unknown, standard, high-quality, and lossless formats", () => {
    expect(getQualityIcon(undefined, 24)).toBe("question-mark-circle");
    expect(getQualityLabel(undefined, 24)).toBe("Unknown");

    expect(getQualityIcon(48000, 16)).toBe("circle");
    expect(getQualityLabel(48000, 16)).toBe("Standard");

    expect(getQualityIcon(96000, 24)).toBe("star");
    expect(getQualityLabel(96000, 24)).toBe("High Quality");

    expect(getQualityIcon(192000, 24)).toBe("crown");
    expect(getQualityLabel(192000, 24)).toBe("Lossless (Hi-Res)");
  });
});

describe("isLosslessQuality", () => {
  it("requires both >= 192kHz and >= 24-bit", () => {
    expect(isLosslessQuality(makeFormatItem({ sampleRate: 192000, bitDepth: 24 }))).toBe(true);
    expect(isLosslessQuality(makeFormatItem({ sampleRate: 192000, bitDepth: 16 }))).toBe(false);
    expect(isLosslessQuality(makeFormatItem({ sampleRate: 96000, bitDepth: 24 }))).toBe(false);
  });
});
