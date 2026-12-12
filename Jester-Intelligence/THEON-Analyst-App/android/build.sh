#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
: "${BUILD_TOOLS:?SDK build-tools 35 directory}" "${ANDROID_JAR:?API 35 android.jar}" "${KEY_DIR:?External signing directory}"
export PATH="$BUILD_TOOLS:$PATH"
source_dir=../../ACED-Lifestyle
out="${OUT_DIR:-/tmp/theon-apk}"
mkdir -p "$out"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
mkdir -p "$work"/{classes,dex,assets,res/drawable-nodpi}
cp "$source_dir/shared/assets/logos/theon-analyst-512.png" "$work/res/drawable-nodpi/icon.png"
cp "$source_dir/theon-analyst.html" "$work/assets/"
aapt2 compile --dir "$work/res" -o "$work/res.zip"
aapt2 link -I "$ANDROID_JAR" --manifest AndroidManifest.xml -A "$work/assets" -o "$work/base.apk" "$work/res.zip"
java -m jdk.compiler/com.sun.tools.javac.Main -source 8 -target 8 -Xlint:-options -classpath "$ANDROID_JAR" -d "$work/classes" TheonActivity.java
d8 --min-api 26 --lib "$ANDROID_JAR" --output "$work/dex" "$work"/classes/com/holtron/theon/preview/*.class
(cd "$work/dex"; zip -q "$work/base.apk" classes.dex)
zipalign -f 4 "$work/base.apk" "$work/aligned.apk"
apk="$out/THEON-1.0-preview.apk"
apksigner sign --ks "$KEY_DIR/preview.p12" --ks-pass "file:$KEY_DIR/pass" --ks-key-alias theon --out "$apk" "$work/aligned.apk"
apksigner verify --verbose --print-certs "$apk"
zipalign -c 4 "$apk"
aapt dump permissions "$apk"
unzip -p "$apk" assets/theon-analyst.html | cmp - "$source_dir/theon-analyst.html"
sha256sum "$apk"
