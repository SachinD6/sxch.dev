import assert from "node:assert/strict";
import { test } from "node:test";

import {
  countApkDownloads,
  formatCount,
  formatOrbitKicker,
  formatOrbitMeta,
  latestReleaseTag,
  replaceAllMarkers,
} from "./format-stats.mjs";

test("countApkDownloads sums only .apk assets and ignores checksum files", () => {
  const releases = [
    {
      tag_name: "v0.34.0",
      assets: [
        { name: "Orbit.apk", download_count: 9 },
        { name: "Orbit.apk.sha256", download_count: 1 },
      ],
    },
    {
      tag_name: "v0.33.4",
      assets: [
        { name: "orbit-arm64.APK", download_count: 84 },
        { name: "notes.txt", download_count: 50 },
      ],
    },
    { tag_name: "v0.1.0" },
  ];
  assert.equal(countApkDownloads(releases), 93);
});

test("latestReleaseTag prefers the first stable non-draft release", () => {
  const releases = [
    { tag_name: "v0.35.0-rc1", draft: false, prerelease: true },
    { tag_name: "v0.34.1", draft: true, prerelease: false },
    { tag_name: "v0.34.0", draft: false, prerelease: false },
  ];
  assert.equal(latestReleaseTag(releases), "v0.34.0");
});

test("formatCount uses commas for thousands", () => {
  assert.equal(formatCount(728), "728");
  assert.equal(formatCount(1250), "1,250");
});

test("formatOrbitMeta and formatOrbitKicker format stars and downloads cleanly", () => {
  assert.equal(
    formatOrbitMeta({ tag: "v0.34.0", stars: 50, downloads: 728 }),
    "v0.34.0 &middot; 50 stars &middot; 728 downloads"
  );
  assert.equal(
    formatOrbitMeta({ tag: "v1.0.0", stars: 1, downloads: 1 }),
    "v1.0.0 &middot; 1 star &middot; 1 download"
  );
  assert.equal(
    formatOrbitKicker({ stars: 50, downloads: 728 }),
    "50 stars &middot; 728 APK downloads"
  );
});

test("replaceAllMarkers updates every occurrence and throws if missing", () => {
  const input = "a <!-- x:start -->1<!-- x:end --> b <!-- x:start -->2<!-- x:end --> c";
  assert.equal(
    replaceAllMarkers(input, "x", "42"),
    "a <!-- x:start -->42<!-- x:end --> b <!-- x:start -->42<!-- x:end --> c"
  );
  assert.throws(() => replaceAllMarkers("no marker here", "x", "42"), /missing <!-- x:start -->/);
});
