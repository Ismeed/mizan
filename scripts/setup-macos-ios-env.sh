#!/usr/bin/env bash
set -euo pipefail

# MIZAN — macOS + Google Antigravity + Xcode iOS Simulator Side-by-Side Setup
# Non-destructive: inspects tools, installs recommended React Native/Expo IDE extensions,
# boots iPhone 17 Pro Max (or latest compatible iPhone), tiles Antigravity (left) +
# Simulator (right), and starts Expo with Fast Refresh inside apps/mobile.

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
MOBILE_DIR="$REPO_ROOT/apps/mobile"

echo "============================================================"
echo "  MIZAN — macOS & iOS Simulator Environment Setup"
echo "============================================================"

if [[ "$(uname -s)" != "Darwin" ]]; then
  echo "❌ Error: This script must run on your macOS machine (detected: $(uname -s))."
  echo "   Open Terminal on your Mac inside the cloned 'mizan' folder and run:"
  echo "   bash scripts/setup-macos-ios-env.sh"
  exit 1
fi

echo ""
echo "1) Inspecting macOS, Node, Git, Xcode & Simulator..."
echo "macOS: $(sw_vers -productName) $(sw_vers -productVersion) ($(uname -m))"
echo "Node:  $(node -v 2>/dev/null || echo 'MISSING — install Node 20/22 LTS')"
echo "npm:   $(npm -v 2>/dev/null || echo 'MISSING')"
echo "Yarn:  $(yarn -v 2>/dev/null || echo 'MISSING (run: corepack enable)')"
echo "Git:   $(git --version 2>/dev/null || echo 'MISSING')"
echo "CocoaPods: $(pod --version 2>/dev/null || echo 'not installed (optional unless running npx expo run:ios)')"

XCODE_PATH="$(xcode-select -p 2>/dev/null || true)"
echo "xcode-select: ${XCODE_PATH:-NOT SET}"

if ! command -v xcodebuild >/dev/null 2>&1 || ! xcodebuild -version >/dev/null 2>&1; then
  echo ""
  echo "⚠️  Full Xcode is not active yet."
  echo "   1. Install Xcode from the Mac App Store (if not already installed)."
  echo "   2. Point Command Line Tools to Xcode:"
  echo "      sudo xcode-select -s /Applications/Xcode.app/Contents/Developer"
  echo "      sudo xcodebuild -runFirstLaunch"
  exit 1
fi
xcodebuild -version

echo ""
echo "2) Installing Antigravity IDE extensions (React Native, Expo, ESLint, Prettier)..."
IDE_CLI=""
for candidate in \
  "antigravity" \
  "/Applications/Antigravity.app/Contents/Resources/app/bin/antigravity" \
  "$HOME/Applications/Antigravity.app/Contents/Resources/app/bin/antigravity" \
  "code"; do
  if command -v "$candidate" >/dev/null 2>&1 || [[ -x "$candidate" ]]; then
    IDE_CLI="$candidate"
    break
  fi
done

EXTENSIONS=(
  "msjsdiag.vscode-react-native"
  "expo.vscode-expo-tools"
  "dbaeumer.vscode-eslint"
  "esbenp.prettier-vscode"
)

if [[ -n "$IDE_CLI" ]]; then
  INSTALLED_EXTS="$("$IDE_CLI" --list-extensions 2>/dev/null || true)"
  for ext in "${EXTENSIONS[@]}"; do
    if echo "$INSTALLED_EXTS" | grep -qi "^${ext}$"; then
      echo "  ✓ $ext (already installed)"
    else
      echo "  + Installing $ext..."
      "$IDE_CLI" --install-extension "$ext" || echo "  ⚠️ Could not auto-install $ext; install via Extensions panel."
    fi
  done
else
  echo "  ⚠️ Antigravity CLI not found on PATH. Open Antigravity → Cmd+Shift+P →"
  echo "     'Extensions: Show Recommended Extensions' to install the 4 workspace extensions."
fi

echo ""
echo "3) Checking project dependencies & Expo configuration..."
if [[ ! -d "$REPO_ROOT/node_modules" ]]; then
  echo "  Installing workspace dependencies via Yarn..."
  (cd "$REPO_ROOT" && yarn install)
fi

echo "  Running expo-doctor..."
(cd "$MOBILE_DIR" && npx expo-doctor || true)

echo ""
echo "4) Finding and launching iOS Simulator (preferring iPhone 17 Pro Max)..."
SIM_DEVICES="$(xcrun simctl list devices available)"
SIM_UDID="$(echo "$SIM_DEVICES" | awk -F '[()]' '/iPhone 17 Pro Max/ {print $2; exit}')"
SIM_NAME="iPhone 17 Pro Max"

if [[ -z "$SIM_UDID" ]]; then
  # Fallback to latest available iPhone Pro Max, then any available iPhone
  SIM_LINE="$(echo "$SIM_DEVICES" | grep -E "iPhone .* Pro Max" | tail -n 1 || true)"
  if [[ -z "$SIM_LINE" ]]; then
    SIM_LINE="$(echo "$SIM_DEVICES" | grep -E "iPhone " | tail -n 1 || true)"
  fi
  if [[ -z "$SIM_LINE" ]]; then
    echo "❌ No available iPhone Simulator runtime found."
    echo "   Open Xcode → Settings → Components/Platforms → install an iOS Simulator runtime,"
    echo "   or run: xcodebuild -downloadPlatform iOS"
    exit 1
  fi
  SIM_NAME="$(echo "$SIM_LINE" | sed -E 's/^[[:space:]]+//; s/[[:space:]]*\([0-9A-F-]+\).*//')"
  SIM_UDID="$(echo "$SIM_LINE" | awk -F '[()]' '{print $2}')"
fi

echo "  Selected Simulator: $SIM_NAME ($SIM_UDID)"
xcrun simctl boot "$SIM_UDID" 2>/dev/null || true
open -a Simulator --args -CurrentDeviceUDID "$SIM_UDID"
xcrun simctl bootstatus "$SIM_UDID" -b

echo ""
echo "5) Arranging Google Antigravity (Left) & iPhone Simulator (Right)..."
osascript <<'APPLESCRIPT' 2>/dev/null || echo "  ℹ️ Grant Accessibility access to Terminal/Antigravity if auto-tiling was skipped."
tell application "Finder"
  set screenBounds to bounds of window of desktop
  set screenW to item 3 of screenBounds
  set screenH to item 4 of screenBounds
end tell
set splitX to round (screenW * 0.68)

tell application "System Events"
  if exists process "Antigravity" then
    tell process "Antigravity"
      set frontmost to true
      if (count of windows) > 0 then
        set position of window 1 to {0, 25}
        set size of window 1 to {splitX, screenH - 25}
      end if
    end tell
  end if
  if exists process "Simulator" then
    tell process "Simulator"
      set frontmost to true
      if (count of windows) > 0 then
        set position of window 1 to {splitX, 25}
        set size of window 1 to {screenW - splitX, screenH - 25}
      end if
    end tell
  end if
end tell
APPLESCRIPT

echo ""
echo "6) Starting MIZAN Expo dev server (Fast Refresh enabled) on $SIM_NAME..."
echo "   Tip: Press 'r' to reload, 'j' for JS Debugger, 'i' for iOS Simulator."
cd "$MOBILE_DIR"

if [[ "${1:-}" == "--dev-build" ]]; then
  echo "   Mode: Native Development Build (npx expo run:ios — enables Google OAuth & Face ID)"
  exec npx expo run:ios --device "$SIM_UDID"
elif xcrun simctl get_app_container "$SIM_UDID" com.mizan.app >/dev/null 2>&1; then
  echo "   Mode: MIZAN Dev Client detected on simulator (npx expo start --dev-client --ios)"
  exec npx expo start --dev-client --ios
else
  echo "   Mode: Expo Go (npx expo start --go --ios — instant Fast Refresh)"
  echo "   Note: Email OTP & all screens work in Expo Go. For Google OAuth/Face ID, run:"
  echo "         bash scripts/setup-macos-ios-env.sh --dev-build"
  exec npx expo start --go --ios
fi
