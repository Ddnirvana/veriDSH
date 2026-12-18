#!/bin/sh
# Install the pinned release into a new directory. Never modify an existing copy.
set -eu
umask 077
unset CDPATH
if [ "$(uname -s)" != Darwin ]; then
  echo 'This installer is for macOS.' >&2
  exit 1
fi
node -e '
  const [major, minor, patch] = process.versions.node.split(".").map(Number)
  if (major === 24 && (minor > 22 || minor === 22 && patch >= 3)) process.exit(0)
  if (major > 26 || major === 26 && (minor > 13 || minor === 13 && patch >= 1)) process.exit(0)
  console.error("Install Node.js ^24.22.3 or >=26.13.1 first.")
  process.exit(1)'
tag=v0.3.0-rc.4-verified
arch=$(node -p 'process.arch')
case "$arch" in
  arm64) sha=d1beb3907789fffabf98e8a4765b42fe10b13f109263336849cdb73aa9a46e48 ;;
  x64)   sha=040690e0c1fcce6fdf4a534c15f2ed3f56e301e298fdd23593696b33093c8295 ;;
  *) exit 1 ;;
esac
mkdir veriDSH-rc4 || { echo "Use a directory without an existing veriDSH-rc4 folder." >&2; exit 1; }
cd veriDSH-rc4
file="veriDSH-$tag-darwin-$arch.tar.gz"
/usr/bin/curl -q -fL --retry 3 --proto '=https' "https://github.com/vharness/veriDSH/releases/download/$tag/$file" -o "$file"
printf '%s  %s\n' "$sha" "$file" | /usr/bin/shasum -a 256 -c -
/usr/bin/tar -xzf "$file"
rm "$file"
cd veriDSH
./bin/vdsh --vh-verify
# RC.4 verifies the kernel separately. Force the same lazy native load as a session write.
node --input-type=module -e '
  import { tryLockExclusive } from "@deepseek-ai/node-addon-system/flock"
  import { open, unlink } from "node:fs/promises"
  const handle = await open(".vdsh-lock-test", "wx")
  await unlink(".vdsh-lock-test")
  await tryLockExclusive(handle.fd)
  await handle.close()
  console.log("veriDSH native session lock OK")'
echo 'Start with ./veriDSH-rc4/veriDSH/bin/vdsh web'
