#!/usr/bin/env python3
"""
One-click deploy script

Steps:
1. Copy Unity build output to public/unity
2. Run update_unity_config.py to update config
3. Run npm build for the frontend
4. Copy build output to nginx html directory

Usage:
    python scripts/deploy.py
"""

import os
import sys
import shutil
import subprocess
from pathlib import Path

# ============ Configuration ============

# Unity build output source directory
UNITY_SOURCE_DIR = Path(r"D:\project\MiniGame\pal\palminer-client\build\Prod\version1.61")

# Project paths
SCRIPT_DIR = Path(__file__).parent
PROJECT_ROOT = SCRIPT_DIR.parent

# Unity target directory
UNITY_TARGET_DIR = PROJECT_ROOT / "public" / "unity"

# Frontend build output directory
DIST_DIR = PROJECT_ROOT / "dist"

# Nginx html directory
NGINX_HTML_DIR = Path(r"D:\nginx-1.28.1\html")

# ============ Helpers ============

def print_step(step_num: int, message: str):
    """Print step message"""
    print()
    print("=" * 60)
    print(f"Step {step_num}: {message}")
    print("=" * 60)


def copy_directory(src: Path, dst: Path, description: str):
    """Copy directory contents"""
    print(f"[DIR] From: {src}")
    print(f"[DIR] To:   {dst}")
    
    if not src.exists():
        print(f"[X] Source directory does not exist: {src}")
        return False
    
    # Clear target directory if it exists
    if dst.exists():
        print(f"[DEL] Clearing target directory...")
        shutil.rmtree(dst)
    
    # Copy directory
    print(f"[COPY] Copying {description}...")
    shutil.copytree(src, dst)
    
    # Count files
    file_count = sum(1 for _ in dst.rglob("*") if _.is_file())
    print(f"[OK] Done, {file_count} files copied")
    return True


def run_command(cmd: list, cwd: Path = None, description: str = ""):
    """Run a command"""
    print(f"[RUN] {' '.join(cmd)}")
    if cwd:
        print(f"[DIR] Working directory: {cwd}")
    
    try:
        result = subprocess.run(
            cmd,
            cwd=cwd,
            shell=True,  # Windows needs shell=True
            capture_output=True,
            text=True,
            encoding='utf-8',
            errors='replace'
        )
        
        if result.stdout:
            print(result.stdout)
        
        if result.returncode != 0:
            print(f"[X] Command failed (exit code: {result.returncode})")
            if result.stderr:
                print(f"Error: {result.stderr}")
            return False
        
        print(f"[OK] {description} done")
        return True
        
    except Exception as e:
        print(f"[X] Error running command: {e}")
        return False


def main():
    print()
    print("+============================================================+")
    print("|              PalMiner Web One-Click Deploy                 |")
    print("+============================================================+")
    
    # ============ Step 1: Copy Unity build output ============
    print_step(1, "Copy Unity build output")
    
    if not copy_directory(UNITY_SOURCE_DIR, UNITY_TARGET_DIR, "Unity build output"):
        print("[X] Failed to copy Unity build output, aborting")
        return 1
    
    # ============ Step 2: Update Unity config ============
    print_step(2, "Update Unity config")
    
    update_config_script = SCRIPT_DIR / "update_unity_config.py"
    if not run_command(
        [sys.executable, str(update_config_script)],
        cwd=PROJECT_ROOT,
        description="Unity config update"
    ):
        print("[X] Failed to update Unity config, aborting")
        return 1
    
    # ============ Step 3: npm build ============
    print_step(3, "Build frontend (npm run build)")
    
    if not run_command(
        ["npm", "run", "build"],
        cwd=PROJECT_ROOT,
        description="Frontend build"
    ):
        print("[X] Frontend build failed, aborting")
        return 1
    
    # ============ Step 4: Copy to Nginx directory ============
    print_step(4, "Copy build output to Nginx directory")
    
    if not DIST_DIR.exists():
        print(f"[X] Build output directory does not exist: {DIST_DIR}")
        return 1
    
    # Ensure nginx html directory exists
    NGINX_HTML_DIR.mkdir(parents=True, exist_ok=True)
    
    # Clear nginx html directory (keep the directory itself)
    print(f"[DEL] Clearing Nginx html directory...")
    for item in NGINX_HTML_DIR.iterdir():
        if item.is_file():
            item.unlink()
        elif item.is_dir():
            shutil.rmtree(item)
    
    # Copy dist contents to nginx html
    print(f"[COPY] Copying build output...")
    for item in DIST_DIR.iterdir():
        dst = NGINX_HTML_DIR / item.name
        if item.is_file():
            shutil.copy2(item, dst)
        else:
            shutil.copytree(item, dst)
    
    file_count = sum(1 for _ in NGINX_HTML_DIR.rglob("*") if _.is_file())
    print(f"[OK] Done, {file_count} files copied")
    
    # ============ Done ============
    print()
    print("+============================================================+")
    print("|                    Deploy complete!                         |")
    print("+------------------------------------------------------------+")
    print(f"|  Nginx html directory: {NGINX_HTML_DIR}")
    print("|                                                            |")
    print("|  Ensure Nginx is running, then visit http://localhost        |")
    print("+============================================================+")
    print()
    
    return 0


if __name__ == "__main__":
    try:
        exit_code = main()
        sys.exit(exit_code)
    except KeyboardInterrupt:
        print("\n\n[!] Interrupted by user")
        sys.exit(1)
    except Exception as e:
        print(f"\n[X] Unexpected error: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
