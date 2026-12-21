# Audio Resolution Switcher (Vicinae Extension)

Native [Vicinae](https://vicinae.com) extension for macOS to inspect and switch CoreAudio sample rates, bit depths, and channel configurations for input and output devices.

## Commands

| Command | Mode | Description |
|---------|------|-------------|
| **Output Device Formats** | `view` | List and switch hardware-supported formats for the default output device |
| **Input Device Formats** | `view` | List and switch hardware-supported formats for the default input device |
| **Audio Bitrate Status** | `view` | Inspect current input and output device formats with quick jump actions |

> **Note:** Vicinae does not currently render macOS `menu-bar` commands, so **Audio Bitrate Status** provides a native view for checking both devices at a glance and jumping directly to format switching.

## Installation

### Local Build (`vici`)

Prerequisites: macOS 12+, Node.js 22+, Xcode Command Line Tools (`swiftc`), and Vicinae.

```bash
cd vicinae-extension
npm install
npm run build
```

This compiles `swift/AudioFormatsCLI.swift` into `assets/audio-formats-cli` and builds the extension into `~/.local/share/vicinae/extensions/audio-res-switcher`.

### Development Mode

```bash
cd vicinae-extension
npm run dev
```

### Nix / Home Manager

Add this repository as a flake input and include `vicinae-extension` in `programs.vicinae.extensions`:

```nix
{
  inputs.audio-res-switcher.url = "github:DivitMittal/AudioResSwitcher-Launcher";

  # In your Home Manager configuration:
  programs.vicinae.extensions = [
    inputs.audio-res-switcher.packages.${pkgs.stdenv.hostPlatform.system}.vicinae-extension
  ];
}
```
