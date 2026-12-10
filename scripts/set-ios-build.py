#!/usr/bin/env python3
"""Set the iOS target build number from Codemagic without changing bundle ID."""
import re
import sys
from pathlib import Path

if len(sys.argv) != 2 or not re.fullmatch(r"[1-9][0-9]{0,8}", sys.argv[1]):
    raise SystemExit("Expected a positive, up to nine digit PROJECT_BUILD_NUMBER")

project = Path(__file__).resolve().parents[1] / "ios/App/App.xcodeproj/project.pbxproj"
content = project.read_text(encoding="utf-8")
if len(re.findall(r"PRODUCT_BUNDLE_IDENTIFIER = com\.ugurbilgin\.famivelle;", content)) != 2:
    raise SystemExit("Unexpected bundle identifier or number of target configurations")

replacement = f"CURRENT_PROJECT_VERSION = {sys.argv[1]};"
updated, matches = re.subn(r"CURRENT_PROJECT_VERSION = [0-9]+;", replacement, content)
if matches != 2:
    raise SystemExit(f"Expected to find Debug and Release build numbers, found {matches}")

project.write_text(updated, encoding="utf-8")
print(f"Famivelle iOS build number: {sys.argv[1]}")
