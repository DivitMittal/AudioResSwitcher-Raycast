import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { promisify } from "node:util";
import { environment } from "@vicinae/api";
import type { AudioBitrateData, AudioFormatsResult, FormatChangeResult } from "./types";

const execFileAsync = promisify(execFile);

const CLI_BINARY_NAME = "audio-formats-cli";
const CLI_TIMEOUT_MS = 10_000;

function resolveCliPath(): string {
  const cliPath = path.join(environment.assetsPath, CLI_BINARY_NAME);
  if (!existsSync(cliPath)) {
    throw new Error(
      `CoreAudio helper binary not found at ${cliPath}. Rebuild the extension with "npm run build" in vicinae-extension/.`,
    );
  }
  return cliPath;
}

async function runCli<T>(args: string[]): Promise<T> {
  const cliPath = resolveCliPath();

  try {
    const { stdout } = await execFileAsync(cliPath, args, {
      timeout: CLI_TIMEOUT_MS,
      maxBuffer: 1024 * 1024,
    });
    return JSON.parse(stdout) as T;
  } catch (error) {
    const stderr =
      typeof error === "object" && error !== null && "stderr" in error && typeof error.stderr === "string"
        ? error.stderr.trim()
        : "";
    if (stderr.length > 0) {
      throw new Error(stderr);
    }
    throw error;
  }
}

function validateFormatArgs(sampleRate: number, bitDepth: number, channels: number): void {
  if (!Number.isFinite(sampleRate) || sampleRate <= 0) {
    throw new Error(`Invalid sample rate: ${sampleRate}`);
  }
  if (!Number.isInteger(bitDepth) || bitDepth <= 0) {
    throw new Error(`Invalid bit depth: ${bitDepth}`);
  }
  if (!Number.isInteger(channels) || channels <= 0) {
    throw new Error(`Invalid channel count: ${channels}`);
  }
}

export function getOutputFormats(): Promise<AudioFormatsResult> {
  return runCli<AudioFormatsResult>(["get-output-formats"]);
}

export function getInputFormats(): Promise<AudioFormatsResult> {
  return runCli<AudioFormatsResult>(["get-input-formats"]);
}

export function setOutputFormat(sampleRate: number, bitDepth: number, channels: number): Promise<FormatChangeResult> {
  validateFormatArgs(sampleRate, bitDepth, channels);
  return runCli<FormatChangeResult>(["set-output-format", String(sampleRate), String(bitDepth), String(channels)]);
}

export function setInputFormat(sampleRate: number, bitDepth: number, channels: number): Promise<FormatChangeResult> {
  validateFormatArgs(sampleRate, bitDepth, channels);
  return runCli<FormatChangeResult>(["set-input-format", String(sampleRate), String(bitDepth), String(channels)]);
}

export function getAudioBitrate(): Promise<AudioBitrateData> {
  return runCli<AudioBitrateData>(["get-audio-bitrate"]);
}
