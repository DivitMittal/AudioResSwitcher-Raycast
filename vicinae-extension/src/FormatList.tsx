import { useCallback, useEffect, useState } from "react";
import { Action, ActionPanel, Icon, LaunchType, List, Toast, launchCommand, showToast } from "@vicinae/api";
import type { AudioFormatsResult, FormatChangeResult, FormatItem } from "./types";
import { errorMessage, getIcon, isLosslessQuality } from "./utils";

interface FormatListProps {
  deviceType: "input" | "output";
  loadFormats: () => Promise<AudioFormatsResult>;
  setFormat: (sampleRate: number, bitDepth: number, channels: number) => Promise<FormatChangeResult>;
}

export function FormatList({ deviceType, loadFormats, setFormat }: FormatListProps) {
  const directionLabel = deviceType === "input" ? "Input" : "Output";
  const otherCommand = deviceType === "input" ? "output-formats" : "input-formats";
  const otherLabel = deviceType === "input" ? "Output" : "Input";

  const [items, setItems] = useState<FormatItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const revalidate = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await loadFormats();
      setItems(result.items);
    } catch (error) {
      console.error(`Error loading ${deviceType} formats:`, error);
      await showToast({
        style: Toast.Style.Failure,
        title: "Error Loading Formats",
        message: errorMessage(error),
      });
    } finally {
      setIsLoading(false);
    }
  }, [deviceType, loadFormats]);

  useEffect(() => {
    void revalidate();
  }, [revalidate]);

  const setDeviceFormat = async (item: FormatItem) => {
    if (!item.sampleRate || !item.bitDepth || !item.channels) {
      await showToast({
        style: Toast.Style.Failure,
        title: "Invalid Format",
        message: "Missing format parameters",
      });
      return;
    }

    const toast = await showToast({
      style: Toast.Style.Animated,
      title: `Setting ${directionLabel} Format`,
      message: `Configuring to ${item.title}...`,
    });

    try {
      const result = await setFormat(item.sampleRate, item.bitDepth, item.channels);
      toast.style = Toast.Style.Success;
      toast.title = `${directionLabel} Format Updated`;
      toast.message = result.success;
      await revalidate();
    } catch (error) {
      console.error("Error setting format:", error);
      toast.style = Toast.Style.Failure;
      toast.title = "Failed to Set Format";
      toast.message = errorMessage(error);
    }
  };

  const pickHighestQualityFormat = (): FormatItem | undefined => {
    const losslessFormats = items.filter((item) => item.type === "format" && isLosslessQuality(item));
    if (losslessFormats.length === 0) {
      return undefined;
    }
    return losslessFormats.reduce((best, candidate) => {
      const bestScore = (best.sampleRate ?? 0) * (best.bitDepth ?? 0);
      const candidateScore = (candidate.sampleRate ?? 0) * (candidate.bitDepth ?? 0);
      return candidateScore > bestScore ? candidate : best;
    });
  };

  const setToHighestQuality = async () => {
    const highestQualityFormat = pickHighestQualityFormat();

    if (highestQualityFormat) {
      await setDeviceFormat(highestQualityFormat);
    } else {
      await showToast({
        style: Toast.Style.Failure,
        title: "No High Quality Format Found",
        message: "No 192kHz/24-bit+ format available",
      });
    }
  };

  const hasHighestQualityFormat = pickHighestQualityFormat() !== undefined;
  const formatItems = items.filter((item) => item.type === "format");
  const deviceInfo = items.find((item) => item.type === "info");

  return (
    <List
      isLoading={isLoading}
      searchBarPlaceholder={`Search ${deviceType} audio formats...`}
      navigationTitle={deviceInfo ? deviceInfo.title : `${directionLabel} Device Formats`}
    >
      <List.Section
        title={deviceInfo ? deviceInfo.title : `${directionLabel} Formats`}
        subtitle={deviceInfo?.subtitle}
      >
        {formatItems.map((item) => (
          <List.Item
            key={`${item.sampleRate}-${item.bitDepth}-${item.channels}-${item.subtitle}`}
            title={item.title}
            subtitle={item.subtitle}
            icon={getIcon(item.icon)}
            accessories={isLosslessQuality(item) ? [{ icon: Icon.Crown, tooltip: "Lossless Quality" }] : []}
            actions={
              <ActionPanel>
                {!item.isCurrent && (
                  <Action title="Set This Format" icon={Icon.Cog} onAction={() => void setDeviceFormat(item)} />
                )}
                {hasHighestQualityFormat && (
                  <Action
                    title="Set to Highest Quality"
                    icon={Icon.Crown}
                    onAction={() => void setToHighestQuality()}
                    shortcut={{ modifiers: ["cmd"], key: "h" }}
                  />
                )}
                <Action
                  title="Refresh Formats"
                  icon={Icon.ArrowClockwise}
                  onAction={() => void revalidate()}
                  shortcut={{ modifiers: ["cmd"], key: "r" }}
                />
                <Action.CopyToClipboard content={item.title} title="Copy Format Name" />
                {deviceInfo && (
                  <Action.CopyToClipboard
                    content={deviceInfo.title}
                    title="Copy Device Name"
                    shortcut={{ modifiers: ["cmd"], key: "d" }}
                  />
                )}
                <Action
                  title={`Switch to ${otherLabel} Formats`}
                  icon={deviceType === "input" ? Icon.Speaker : Icon.Microphone}
                  onAction={() => void launchCommand({ name: otherCommand, type: LaunchType.UserInitiated })}
                />
                <Action
                  title="View Audio Bitrate Status"
                  icon={Icon.Waveform}
                  onAction={() => void launchCommand({ name: "audio-status", type: LaunchType.UserInitiated })}
                />
              </ActionPanel>
            }
          />
        ))}
      </List.Section>
    </List>
  );
}
