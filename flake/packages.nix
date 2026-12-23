_: {
  perSystem = {pkgs, ...}: let
    # Use pkgs.lib rather than flake-parts' top-level lib (inputs.nixpkgs.lib):
    # nixpkgs-unstable dropped x86_64-darwin from lib.platforms.darwin, whereas
    # perSystem's pkgs is pinned to nixpkgs-2605 on x86_64-darwin.
    inherit (pkgs) lib;
  in {
    packages = lib.optionalAttrs pkgs.stdenv.isDarwin (
      let
        src = lib.fileset.toSource {
          root = ../vicinae-extension;
          fileset = lib.fileset.unions [
            ../vicinae-extension/package.json
            ../vicinae-extension/package-lock.json
            ../vicinae-extension/tsconfig.json
            ../vicinae-extension/assets/command-icon.png
            ../vicinae-extension/src
            ../vicinae-extension/swift
          ];
        };

        vicinae-extension = pkgs.buildNpmPackage {
          name = "audio-res-switcher";
          inherit src;

          npmDeps = pkgs.importNpmLock {
            npmRoot = ../vicinae-extension;
          };
          inherit (pkgs.importNpmLock) npmConfigHook;

          nativeBuildInputs = [
            pkgs.swift
          ];

          dontNpmInstall = true;

          buildPhase = ''
            runHook preBuild
            mkdir -p assets
            swiftc -O \
              -framework CoreAudio \
              -framework AudioToolbox \
              -framework Foundation \
              swift/AudioFormatsCLI.swift \
              -o assets/audio-formats-cli
            ./node_modules/.bin/vici build --out "$out"
            runHook postBuild
          '';

          meta = {
            description = "Vicinae extension for switching macOS CoreAudio formats and inspecting current bitrates";
            homepage = "https://github.com/DivitMittal/AudioResSwitcher-Launcher";
            license = lib.licenses.mit;
            platforms = lib.platforms.darwin;
          };
        };
      in {
        inherit vicinae-extension;
        default = vicinae-extension;
      }
    );
  };
}
