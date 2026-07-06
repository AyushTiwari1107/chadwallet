#!/bin/bash

# ChadWallet APK Build Script
# Double-click this file to build the APK automatically

# Set up colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Get the directory where this script is located
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$SCRIPT_DIR"

echo ""
echo -e "${BLUE}╔═══════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║       ChadWallet APK Build Script         ║${NC}"
echo -e "${BLUE}╚═══════════════════════════════════════════╝${NC}"
echo ""

# Set up comprehensive PATH for node and Android
export PATH="/opt/homebrew/bin:/usr/local/bin:/opt/homebrew/opt/node/bin:$HOME/.nvm/current/bin:$PATH"

# Set up Android SDK
export ANDROID_HOME="$HOME/Library/Android/sdk"
export ANDROID_SDK_ROOT="$ANDROID_HOME"
export PATH="$ANDROID_HOME/tools:$ANDROID_HOME/tools/bin:$ANDROID_HOME/platform-tools:$PATH"

# Set up Java
if [ -x "/usr/libexec/java_home" ]; then
    export JAVA_HOME=$(/usr/libexec/java_home 2>/dev/null)
fi

# Check for required tools
echo -e "${YELLOW}Checking requirements...${NC}"

NODE_PATH=$(which node 2>/dev/null)
if [ -z "$NODE_PATH" ]; then
    echo -e "${RED}Error: Node.js not found. Please install Node.js first.${NC}"
    read -p "Press Enter to exit..."
    exit 1
fi

if [ ! -d "$ANDROID_HOME" ]; then
    echo -e "${RED}Error: Android SDK not found at $ANDROID_HOME${NC}"
    read -p "Press Enter to exit..."
    exit 1
fi

echo -e "${GREEN}✓ Node.js found: $NODE_PATH ($(node -v))${NC}"
echo -e "${GREEN}✓ Android SDK found${NC}"
echo ""

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}Installing dependencies...${NC}"
    npm install
fi

# Clean previous APK from root
rm -f ChadWallet-debug.apk 2>/dev/null

# Build the APK
echo ""
echo -e "${BLUE}Building APK (this may take a few minutes)...${NC}"
echo ""

# Use login shell to properly inherit PATH for Gradle subprocess
/bin/bash -l -c "cd '$SCRIPT_DIR/android' && export PATH='/opt/homebrew/bin:\$PATH' && ./gradlew assembleDebug 2>&1" | while IFS= read -r line; do
    if [[ "$line" == *"BUILD SUCCESSFUL"* ]]; then
        echo -e "${GREEN}$line${NC}"
    elif [[ "$line" == *"BUILD FAILED"* ]] || [[ "$line" == *"FAILURE"* ]]; then
        echo -e "${RED}$line${NC}"
    elif [[ "$line" == *"> Task :app:"* ]]; then
        echo -e "${YELLOW}$line${NC}"
    fi
done

# Check if build was successful
APK_PATH="android/app/build/outputs/apk/debug/app-debug.apk"
if [ -f "$APK_PATH" ]; then
    # Copy APK to project root for easy access
    cp "$APK_PATH" "$SCRIPT_DIR/ChadWallet-debug.apk"

    echo ""
    echo -e "${GREEN}╔═══════════════════════════════════════════╗${NC}"
    echo -e "${GREEN}║          BUILD SUCCESSFUL! ✓              ║${NC}"
    echo -e "${GREEN}╚═══════════════════════════════════════════╝${NC}"
    echo ""
    echo -e "${GREEN}APK Location:${NC}"
    echo -e "${BLUE}$SCRIPT_DIR/ChadWallet-debug.apk${NC}"
    echo ""
    echo -e "${YELLOW}APK Size: $(du -h "$SCRIPT_DIR/ChadWallet-debug.apk" | cut -f1)${NC}"
    echo ""

    # Open Finder to show the APK
    open -R "$SCRIPT_DIR/ChadWallet-debug.apk"
else
    echo ""
    echo -e "${RED}╔═══════════════════════════════════════════╗${NC}"
    echo -e "${RED}║            BUILD FAILED! ✗                ║${NC}"
    echo -e "${RED}╚═══════════════════════════════════════════╝${NC}"
    echo ""
    echo -e "${RED}Check the error messages above for details.${NC}"
fi

echo ""
read -p "Press Enter to close this window..."
