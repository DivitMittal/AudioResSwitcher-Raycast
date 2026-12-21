import { useCallback, useEffect, useState } from "react";
import { Action, ActionPanel, Icon, LaunchType, List, Toast, launchCommand, showToast } from "@vicinae/api";
import { getAudioBitrate } from "./audio-cli";
import type { AudioBitrateData } from "./types";
import { errorMessage, formatBitrate, formatFullFormat, getQualityIcon, getQualityLabel } from "./utils";

export default function Command() {
  const [data, setData] = useState<AudioBitrateData>({});
  const [isLoading, setIsLoading] = useState(true);

  const revalidate = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await getAudioBitrate();
      setData(result);
    } catch (error) {
      console.error("Error loading audio bitrate:", error);
      await showToast({
        style: Toast.Style.Failure,
        title: "Error Loading Audio Status",
        message: errorMessage(error),
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void revalidate();
  }, [revalidate]);

  const outputBitrate = formatBitrate(data.outputSampleRate, data.outputBitDepth);
  const inputBitrate = formatBitrate(data.inputSampleRate, data.inputBitDepth);
  const summary = `Out: ${outputBitrate} | In: ${inputBitrate}`;

  return (
    <List isLoading={isLoading} navigationTitle={`Audio Status — ${summary}`} searchBarPlaceholder="Filter audio status...">
      <List.Section title="Output Device">
        {data.outputDevice ? (
          <List.Item
            title={data.outputDevice}
            subtitle={formatFullFormat(data.outputSampleRate, data.outputBitDepth, data.outputChannels)}
            icon={Icon.Speaker}
            accessories={[
              {
                text: outputBitrate,
                icon: getQualityIcon(data.outputSampleRate, data.outputBitDepth),
                tooltip: getQualityLabel(data.outputSampleRate, data.outputBitDepth),
              },
            ]}
            actions={
              <ActionPanel>
                <Action
                  title="Configure Output Formats"
                  icon={Icon.Speaker}
                  onAction={() => void launchCommand({ name: "output-formats", type: LaunchType.UserInitiated })}
                />
                <Action
                  title="Refresh Status"
                  icon={Icon.ArrowClockwise}
                  onAction={() => void revalidate()}
                  shortcut={{ modifiers: ["cmd"], key: "r" }}
                />
                <Action.CopyToClipboard content={summary} title="Copy Audio Summary" />
                <Action.CopyToClipboard content={data.outputDevice} title="Copy Output Device Name" />
              </ActionPanel>
            }
          />
        ) : (
          <List.Item title="No output device detected" icon={Icon.XMarkCircle} />
        )}
      </List.Section>

      <List.Section title="Input Device">
        {data.inputDevice ? (
          <List.Item
            title={data.inputDevice}
            subtitle={formatFullFormat(data.inputSampleRate, data.inputBitDepth, data.inputChannels)}
            icon={Icon.Microphone}
            accessories={[
              {
                text: inputBitrate,
                icon: getQualityIcon(data.inputSampleRate, data.inputBitDepth),
                tooltip: getQualityLabel(data.inputSampleRate, data.inputBitDepth),
              },
            ]}
            actions={
              <ActionPanel>
                <Action
                  title="Configure Input Formats"
                  icon={Icon.Microphone}
                  onAction={() => void launchCommand({ name: "input-formats", type: LaunchType.UserInitiated })}
                />
                <Action
                  title="Refresh Status"
                  icon={Icon.ArrowClockwise}
                  onAction={() => void revalidate()}
                  shortcut={{ modifiers: ["cmd"], key: "r" }}
                />
                <Action.CopyToClipboard content={summary} title="Copy Audio Summary" />
                <Action.CopyToClipboard content={data.inputDevice} title="Copy Input Device Name" />
              </ActionPanel>
            }
          />
        ) : (
          <List.Item title="No input device detected" icon={Icon.XMarkCircle} />
        )}
      </List.Section>

      <List.Section title="Quality Guide">
        <List.Item
          title="Lossless (Hi-Res)"
          subtitle="192kHz / 24-bit and above"
          icon={Icon.Crown}
          actions={
            <ActionPanel>
              <Action
                title="Refresh Status"
                icon={Icon.ArrowClockwise}
                onAction={() => void revalidate()}
                shortcut={{ modifiers: ["cmd"], key: "r" }}
              />
              <Action.CopyToClipboard content={summary} title="Copy Audio Summary" />
            </ActionPanel>
          }
        />
        <List.Item
          title="High Quality"
          subtitle="96kHz / 24-bit and above"
          icon={Icon.Star}
          actions={
            <ActionPanel>
              <Action
                title="Refresh Status"
                icon={Icon.ArrowClockwise}
                onAction={() => void revalidate()}
                shortcut={{ modifiers: ["cmd"], key: "r" }}
              />
              <Action.CopyToClipboard content={summary} title="Copy Audio Summary" />
            </ActionPanel>
          }
        />
      </List.Section>
    </List>
  );
}
