#!/usr/bin/env python3
"""
Unity WebGL config auto-update script

Usage:
1. Copy Unity build output to public/unity/Build/
2. Run: python scripts/update_unity_config.py
3. Script scans Build/ and updates config.json
"""

import os
import json
import re
from pathlib import Path

# Project root
SCRIPT_DIR = Path(__file__).parent
PROJECT_ROOT = SCRIPT_DIR.parent
BUILD_DIR = PROJECT_ROOT / "public" / "unity" / "Build"
CONFIG_FILE = BUILD_DIR / "config.json"

# URL prefix (relative path, works for any deployment path)
URL_PREFIX = "unity/Build"


def find_unity_files(build_dir: Path) -> dict:
    """Scan Build directory for Unity build files"""
    result = {
        "loaderUrl": None,
        "dataUrl": None,
        "frameworkUrl": None,
        "codeUrl": None,
    }
    
    if not build_dir.exists():
        print(f"[X] Build directory does not exist: {build_dir}")
        return result
    
    for file in build_dir.iterdir():
        if not file.is_file():
            continue
            
        name = file.name.lower()
        
        # loader.js (usually not minified)
        if name.endswith(".loader.js"):
            result["loaderUrl"] = file.name
            print(f"  [OK] Found loader: {file.name}")
            
        # data file
        elif ".data" in name and (name.endswith(".unityweb") or name.endswith(".br") or name.endswith(".gz") or name.endswith(".data")):
            result["dataUrl"] = file.name
            print(f"  [OK] Found data: {file.name}")
            
        # framework.js file
        elif ".framework.js" in name:
            result["frameworkUrl"] = file.name
            print(f"  [OK] Found framework: {file.name}")
            
        # wasm file
        elif ".wasm" in name:
            result["codeUrl"] = file.name
            print(f"  [OK] Found wasm: {file.name}")
    
    return result


def generate_config(files: dict) -> dict:
    """Build config object"""
    config = {}
    
    for key, filename in files.items():
        if filename:
            config[key] = f"{URL_PREFIX}/{filename}"
        else:
            config[key] = ""
    
    # Add StreamingAssets path (relative)
    config["streamingAssetsUrl"] = "unity/StreamingAssets"
    
    return config


def main():
    print("=" * 50)
    print("Unity WebGL Config Auto-Update")
    print("=" * 50)
    print()
    print(f"Scanning: {BUILD_DIR}")
    print()
    
    # Scan files
    files = find_unity_files(BUILD_DIR)
    print()
    
    # Check for missing required files
    missing = [key for key, value in files.items() if value is None]
    if missing:
        print(f"[!] Warning: missing files: {', '.join(missing)}")
        print()
    
    # Generate config
    config = generate_config(files)
    
    # Show config
    print("Generated config:")
    print("-" * 40)
    print(json.dumps(config, indent=2))
    print("-" * 40)
    print()
    
    # Write config file
    try:
        with open(CONFIG_FILE, "w", encoding="utf-8") as f:
            json.dump(config, f, indent=2)
        print(f"[OK] Config saved to: {CONFIG_FILE}")
    except Exception as e:
        print(f"[X] Failed to save config: {e}")
        return 1
    
    print()
    print("Done. Refresh the browser to load the new version.")
    return 0


if __name__ == "__main__":
    exit(main())
