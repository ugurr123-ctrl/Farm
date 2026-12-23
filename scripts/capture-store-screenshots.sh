#!/usr/bin/env bash
set -euo pipefail
case "${1:-}" in iphone|ipad) family="$1";; *) echo "usage: $0 iphone|ipad" >&2; exit 1;; esac
app='build/store-screenshot/Build/Products/Debug-iphonesimulator/App.app'
bundle='com.ugurbilgin.famivelle'
output="screenshots/$family"
read -r -a languages <<< "${FV_CAPTURE_LANGUAGES:-en tr es de fr it pt ar}"
read -r -a screens <<< "${FV_CAPTURE_SCREENS:-onboarding today calendar settings}"
for language in "${languages[@]}"; do case "$language" in en|tr|es|de|fr|it|pt|ar) ;; *) exit 2;; esac; done
for screen in "${screens[@]}"; do case "$screen" in onboarding|today|calendar|settings) ;; *) exit 2;; esac; done
case_filter="${FV_CAPTURE_CASES:-}"
expected=$((${#languages[@]} * ${#screens[@]}))
if [[ -n "$case_filter" ]]; then
  read -r -a cases <<< "$case_filter"
  for case_id in "${cases[@]}"; do
    [[ "$case_id" =~ ^(en|tr|es|de|fr|it|pt|ar)/(onboarding|today|calendar|settings)$ ]] || exit 2
  done
  expected=${#cases[@]}
fi
test "$expected" -gt 0
mkdir -p "$output"
xcrun simctl list devices available -j > "$output/available-devices.json"
xcrun simctl list runtimes -j > "$output/available-runtimes.json"
xcrun simctl list devicetypes -j > "$output/available-device-types.json"
udid="$(python3 - "$family" "$output" <<'PY'
import json,re,sys,subprocess
from pathlib import Path
family,base=sys.argv[1],Path(sys.argv[2])
def supported(name):
    return ((bool(re.search(r'iPhone (?:1[6-9]|2\d) Pro Max',name))) if family=='iphone'
      else bool(re.search(r'iPad Pro.*(?:13-inch|13 inch|13-inch)',name,re.I)))
def version(name):
    return tuple(int(x) for x in re.findall(r'\d+',name))
devices=json.loads((base/'available-devices.json').read_text())['devices']
matches=[(runtime,d) for runtime,ds in devices.items() for d in ds if d.get('isAvailable') and supported(d['name'])]
if matches:
    runtime,d=max(matches,key=lambda x:(version(x[0]),version(x[1]['name']),x[1]['name']))
    print(d['udid'])
else:
    types=json.loads((base/'available-device-types.json').read_text())['devicetypes']
    runtimes=json.loads((base/'available-runtimes.json').read_text())['runtimes']
    types=[t for t in types if supported(t['name'])]
    runtimes=[r for r in runtimes if r.get('isAvailable') and r['identifier'].startswith('com.apple.CoreSimulator.SimRuntime.iOS')]
    if not types or not runtimes: raise SystemExit('No compatible simulator type or runtime found; do not substitute unsupported resolution')
    typ=max(types,key=lambda t:(version(t['name']),t['name']))
    runtime=max(runtimes,key=lambda r:version(r['version']))
    print(subprocess.check_output(['xcrun','simctl','create','Famivelle Capture '+family,typ['identifier'],runtime['identifier']],text=True).strip())
PY
)"
echo "Simulator $family: $udid"
xcrun simctl boot "$udid" || true
xcrun simctl bootstatus "$udid" -b
xcrun simctl status_bar "$udid" override --time '9:41' --dataNetwork wifi --wifiMode active --wifiBars 3 --batteryState charged --batteryLevel 100 || true
test -f "$app/public/index.html"
checker="$(mktemp -d)/check-capture"
swiftc scripts/check-store-capture.swift -o "$checker"
# Copy the original capture-only HTML once; each install gets one fixed explicit case.
template="$(mktemp)"
cp "$app/public/index.html" "$template"
trap 'rm -f "$template" "$checker"; rmdir "$(dirname "$checker")" || true; xcrun simctl shutdown "$udid" || true' EXIT
printf 'device_family,language,screen,width,height,filename\n' > "$output/manifest.csv"
for language in "${languages[@]}"; do
  mkdir -p "$output/$language"
  for screen in "${screens[@]}"; do
    if [[ -n "$case_filter" && " $case_filter " != *" $language/$screen "* ]]; then continue; fi
    python3 - "$template" "$app/public/index.html" "$language" "$screen" <<'PY'
import json,sys
from pathlib import Path
src,dst,language,screen=sys.argv[1:]
text=Path(src).read_text()
config=json.dumps({'language':language,'screen':screen})
assert '</head>' in text
Path(dst).write_text(text.replace('</head>','<script>window.__FV_SCREENSHOT_CASE__='+config+';</script></head>',1))
PY
    # Simulator-only local ad-hoc signature: no Apple signing material or store upload.
    codesign --force --deep --sign - --timestamp=none "$app"
    xcrun simctl uninstall "$udid" "$bundle" || true
    xcrun simctl install "$udid" "$app"
    raw="$output/$language/$screen.png"
    jpg="$output/$language/$screen.jpg"
    # Wait for the actual UI, retry blank/loading frames; never export a blank screen.
    rendered=false
    # A blank WebView can remain stuck after an install. Relaunch, and
    # reinstall on the third cycle, rather than only waiting on the same process.
    for cycle in 1 2 3; do
      xcrun simctl terminate "$udid" "$bundle" || true
      if [[ "$cycle" = 3 ]]; then
        xcrun simctl uninstall "$udid" "$bundle" || true
        xcrun simctl install "$udid" "$app"
      fi
      if ! xcrun simctl launch --terminate-running-process "$udid" "$bundle"; then continue; fi
      for attempt in 1 2 3 4 5; do
        sleep 6
        if xcrun simctl io "$udid" screenshot --type=png "$raw"; then
          if "$checker" "$raw"; then
            # A settings sheet can be in its entrance animation even after the
            # first nonblank frame. Allow the real modal to settle, then capture again.
            if [[ "$screen" = settings ]]; then
              sleep 15
              xcrun simctl io "$udid" screenshot --type=png "$raw" || continue
              "$checker" "$raw" || continue
            fi
            rendered=true; break
          fi
        fi
      done
      if [[ "$rendered" = true ]]; then break; fi
      echo "Retrying cold launch: $family/$language/$screen cycle $cycle"
    done
    if [[ "$rendered" != true ]]; then echo "UI did not render: $family/$language/$screen" >&2; exit 1; fi
    # Export RGB JPEG to satisfy App Store's no-alpha requirement; no crop/resizing/overlays.
    sips -s format jpeg -s formatOptions best "$raw" --out "$jpg" >/dev/null
    width="$(sips -g pixelWidth "$jpg" | awk '/pixelWidth/{print $2}')"
    height="$(sips -g pixelHeight "$jpg" | awk '/pixelHeight/{print $2}')"
    case "$family:$width:$height" in
      iphone:1320:2868|iphone:1290:2796|iphone:1260:2736|ipad:2064:2752|ipad:2048:2732) ;;
      *) echo "Unexpected store screenshot size $width x $height ($family)" >&2; exit 1;;
    esac
    printf '%s,%s,%s,%s,%s,%s\n' "$family" "$language" "$screen" "$width" "$height" "$language/$screen.jpg" >> "$output/manifest.csv"
    # Keep pristine native capture and derived no-alpha store JPEG.
    xcrun simctl terminate "$udid" "$bundle" || true
  done
done
test "$(find "$output" -name '*.jpg' | wc -l | tr -d ' ')" = "$expected"
