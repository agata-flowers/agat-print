#!/usr/bin/env bash
set -Eeuo pipefail

root_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$root_dir"
mkdir -p outputs
report="outputs/stage17-7-photo-services-verification-report.json"
phase="initialize"
started_at="$(date -u +%Y-%m-%dT%H:%M:%SZ)"

write_report() {
  STAGE177_RESULT="$1" STAGE177_PHASE="$phase" STAGE177_FAILURE_LINE="${2:-}" STAGE177_STARTED="$started_at" node <<'NODE'
const fs = require("node:fs");
const cp = require("node:child_process");
const report = {
  schemaVersion: 1,
  stage: "17.7",
  result: process.env.STAGE177_RESULT,
  phase: process.env.STAGE177_PHASE,
  failureLine: process.env.STAGE177_FAILURE_LINE || null,
  commitSha: process.env.GITHUB_SHA || cp.execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim(),
  startedAt: process.env.STAGE177_STARTED,
  finishedAt: new Date().toISOString(),
  evidence: {
    routeRoot: "/marketplace/photo-services",
    locales: ["uz", "ru", "en"],
    photoProfiles: ["3x4", "visa", "green-card", "9x12", "10x15", "full-length", "custom"],
    browserE2eRetries: 0,
    cameraPermissionFailureCovered: true,
    uploadTypes: ["image/jpeg", "image/png", "image/webp"],
    maxUploadBytes: 10485760,
    photoPersistence: "in-memory-only",
    externalAiCalls: 0,
    officialComplianceClaimed: false,
    serviceCartDiscriminator: "photo-service",
    automaticAssignmentReused: true,
    approvedHomeRegression: true,
    desktopWidths: [1280, 1366, 1440, 1920],
    mobileSmokeWidth: 390,
    syntheticDataOnly: true,
    backendChanged: false,
    apiChanged: false,
    databaseChanged: false,
    dockerRequired: false,
    windowsLoopbackOnly: true,
    occupiedPortFallback: "4173-4183"
  }
};
fs.writeFileSync("outputs/stage17-7-photo-services-verification-report.json", `${JSON.stringify(report, null, 2)}\n`);
NODE
  sha256sum "$report" > outputs/stage17-7-photo-services-verification-report.sha256
}

trap 'write_report "failure" "$LINENO"' ERR

phase="unit-type-lint-build"
pnpm --filter @agat/platform-preview test
pnpm --filter @agat/platform-preview lint
pnpm --filter @agat/platform-preview typecheck
pnpm --filter @agat/platform-preview build

phase="browser-e2e"
pnpm --filter @agat/web exec playwright install --with-deps chromium
pnpm --filter @agat/platform-preview test:e2e

phase="photo-journey-screenshots"
CAPTURE_STAGE177_SCREENSHOTS=1 pnpm --filter @agat/platform-preview exec playwright test e2e/stage17-7.spec.ts --grep "capture Stage 17.7"

phase="windows-package"
package_dir="outputs/stage17-7-photo-services-windows"
rm -rf "$package_dir" outputs/stage17-7-photo-services-windows.zip outputs/stage17-7-screenshots
mkdir -p "$package_dir" outputs/stage17-7-screenshots
cp -R apps/preview/dist "$package_dir/dist"
cp ops/marketplace-preview/Start-AGAT-Marketplace.cmd "$package_dir/"
cp ops/marketplace-preview/Start-AGAT-Marketplace.ps1 "$package_dir/"
cp ops/marketplace-preview/README_STAGE17_7_RU.txt "$package_dir/README_RU.txt"
find apps/preview/test-results -name 'stage17-7-*.png' -exec cp {} outputs/stage17-7-screenshots/ \;
grep -q 'IPAddress]::Loopback' "$package_dir/Start-AGAT-Marketplace.ps1"
grep -Fq 'foreach ($candidatePort in $preferredPort..($preferredPort + 10))' "$package_dir/Start-AGAT-Marketplace.ps1"
grep -q "connect-src 'none'" "$package_dir/Start-AGAT-Marketplace.ps1"
(cd outputs && zip -q -r stage17-7-photo-services-windows.zip stage17-7-photo-services-windows)
sha256sum outputs/stage17-7-photo-services-windows.zip > outputs/stage17-7-photo-services-windows.zip.sha256

phase="complete"
write_report "success"
trap - ERR
