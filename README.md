# Audio Resolution Switcher

[![Extension tests](https://github.com/DivitMittal/AudioResSwitcher-Launcher/actions/workflows/extensions-test.yml/badge.svg)](https://github.com/DivitMittal/AudioResSwitcher-Launcher/actions/workflows/extensions-test.yml)
[![Flake check](https://github.com/DivitMittal/AudioResSwitcher-Launcher/actions/workflows/flake-check.yml/badge.svg)](https://github.com/DivitMittal/AudioResSwitcher-Launcher/actions/workflows/flake-check.yml)

Change the sample rate, bit depth, and channel count of your Mac’s default input or output device from **Raycast** or **Vicinae**. Both extensions list the formats that Core Audio reports for the selected device.

[Install for Raycast](#raycast) · [Install for Vicinae](#vicinae) · [Use Home Manager](#vicinae-with-home-manager)

## Change a format

1. Select the device you want to use in macOS Sound settings.
2. Open your launcher and search for **Output Device Formats** for speakers or headphones, or **Input Device Formats** for a microphone.
3. Select a format and press Return. To verify the change, open **Audio MIDI Setup** and check the device’s **Format** field.

If a format is missing, check that the intended device is still the default. A device may offer different sample rates at different bit depths or channel counts.

## Check the current format

| Launcher | Command | What you’ll see |
| --- | --- | --- |
| Raycast | **Audio Bitrate Monitor** | Input and output formats in the menu bar. Click for device details and shortcuts. |
| Vicinae | **Audio Bitrate Status** | Both devices in one view, with actions to open their format lists. |

For example, `Out: 96k/24` means the output device is set to 96 kHz and 24 bits per sample. These values describe the device configuration, not the bitrate of a song or whether playback is lossless.

## Installation

### Raycast

Install [Audio Resolution Switcher from the Raycast Store](https://www.raycast.com/divm/audio-res-switcher). To keep the current formats visible, enable **Audio Bitrate Monitor** in Raycast’s extension settings.

### Vicinae

For a local build, install Vicinae, Node.js 22.14 or later, and the Xcode Command Line Tools. The build uses `swiftc` to compile the Core Audio helper.

```sh
git clone https://github.com/DivitMittal/AudioResSwitcher-Launcher.git
cd AudioResSwitcher-Launcher/vicinae-extension
npm ci
npm run build
```

This installs the extension in `~/.local/share/vicinae/extensions/audio-res-switcher`. Use `npm run build:dist` instead to build into `dist/` without installing.

### Vicinae with Home Manager

The Nix package supports Intel (`x86_64-darwin`) and Apple silicon (`aarch64-darwin`). Add this input to your `flake.nix`:

```nix
inputs.audio-res-switcher.url = "github:DivitMittal/AudioResSwitcher-Launcher";
```

Then add the extension to your macOS Home Manager module. This example assumes you pass `inputs` through `extraSpecialArgs`.

```nix
{ inputs, pkgs, ... }:
{
  programs.vicinae = {
    enable = true;
    extensions = [
      inputs.audio-res-switcher.packages.${pkgs.stdenv.hostPlatform.system}.vicinae-extension
    ];
  };
}
```

Apply your Home Manager configuration. To build the package separately from a checkout, run `nix build .#vicinae-extension` at the repository root.

## Development

Both extensions use TypeScript for the launcher interface and Swift for Core Audio. [Raycast](raycast-extension/) calls [Swift functions](raycast-extension/swift/Sources/AudioFormats.swift) through generated bindings. [Vicinae](vicinae-extension/) runs a [standalone Swift helper](vicinae-extension/swift/AudioFormatsCLI.swift) that returns JSON.

Install Node.js 22.14 or later and the launcher you’re developing for. Use Xcode for Raycast or the Xcode Command Line Tools for Vicinae. From the repository root:

```sh
cd raycast-extension  # or vicinae-extension
npm ci
npm test
npm run lint
npm run dev
```

## License

The [Raycast extension](raycast-extension/LICENSE) and [Vicinae extension](vicinae-extension/LICENSE) are each licensed under MIT. The rest of the repository is licensed under [HONCL-1.0](LICENSE).
