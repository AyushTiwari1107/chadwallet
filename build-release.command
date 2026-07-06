#!/bin/bash

# ChadWallet Release APK Build Script
# Creates a signed release APK

SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$SCRIPT_DIR"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo ""
echo -e "${BLUE}╔═══════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║    ChadWallet RELEASE APK Build Script    ║${NC}"
echo -e "${BLUE}╚═══════════════════════════════════════════╝${NC}"
echo ""

export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
export ANDROID_HOME="$HOME/Library/Android/sdk"
export PATH="$ANDROID_HOME/tools:$ANDROID_HOME/tools/bin:$ANDROID_HOME/platform-tools:$PATH"

if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}Installing dependencies...${NC}"
    npm install
fi

echo -e "${YELLOW}Cleaning previous builds...${NC}"
rm -rf android/app/build/outputs/apk 2>/dev/null

echo ""
echo -e "${BLUE}Building Release APK...${NC}"
echo ""

cd android
./gradlew assembleRelease --warning-mode=none 2>&1

APK_PATH="app/build/outputs/apk/release/app-release.apk"
UNSIGNED_PATH="app/build/outputs/apk/release/app-release-unsigned.apk"

if [ -f "$APK_PATH" ]; then
    cp "$APK_PATH" "$SCRIPT_DIR/ChadWallet-release.apk"
    echo ""
    echo -e "${GREEN}BUILD SUCCESSFUL!${NC}"
    echo -e "${GREEN}APK: $SCRIPT_DIR/ChadWallet-release.apk${NC}"
    open -R "$SCRIPT_DIR/ChadWallet-release.apk"
elif [ -f "$UNSIGNED_PATH" ]; then
    cp "$UNSIGNED_PATH" "$SCRIPT_DIR/ChadWallet-release-unsigned.apk"
    echo ""
    echo -e "${YELLOW}BUILD SUCCESSFUL (unsigned)!${NC}"
    echo -e "${YELLOW}APK: $SCRIPT_DIR/ChadWallet-release-unsigned.apk${NC}"
    echo -e "${YELLOW}Note: This APK needs to be signed before installing.${NC}"
    open -R "$SCRIPT_DIR/ChadWallet-release-unsigned.apk"
else
    echo ""
    echo -e "${RED}BUILD FAILED!${NC}"
fi

echo ""
read -p "Press Enter to close..."
