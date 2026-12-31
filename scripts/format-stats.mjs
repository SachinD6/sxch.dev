export function countApkDownloads(releases) {
  let total = 0;
  for (const release of releases) {
    if (!release || !Array.isArray(release.assets)) continue;
    for (const asset of release.assets) {
      if (typeof asset?.name === "string" && /\.apk$/i.test(asset.name)) {
        total += Number(asset.download_count) || 0;
      }
    }
  }
  return total;
}

export function latestReleaseTag(releases) {
  const stable = releases.find((r) => r && !r.draft && !r.prerelease && r.tag_name);
  if (stable) return stable.tag_name;
  const any = releases.find((r) => r && !r.draft && r.tag_name);
  return any ? any.tag_name : "";
}

export function formatCount(value) {
  return new Intl.NumberFormat("en-US").format(value);
}

export function formatOrbitMeta({ tag, stars, downloads }) {
  const parts = [];
  if (tag) parts.push(tag);
  parts.push(`${formatCount(stars)} ${stars === 1 ? "star" : "stars"}`);
  parts.push(`${formatCount(downloads)} ${downloads === 1 ? "download" : "downloads"}`);
  return parts.join(" &middot; ");
}

export function formatOrbitKicker({ stars, downloads }) {
  return `${formatCount(stars)} ${stars === 1 ? "star" : "stars"} &middot; ${formatCount(downloads)} APK ${downloads === 1 ? "download" : "downloads"}`;
}

export function replaceAllMarkers(html, name, value, filePath = "<input>") {
  const startMarker = `<!-- ${name}:start -->`;
  const endMarker = `<!-- ${name}:end -->`;
  let cursor = 0;
  let count = 0;
  let out = "";

  while (true) {
    const start = html.indexOf(startMarker, cursor);
    if (start === -1) break;
    const end = html.indexOf(endMarker, start + startMarker.length);
    if (end === -1) {
      throw new Error(`missing ${endMarker} in ${filePath}`);
    }
    out += html.slice(cursor, start + startMarker.length) + value + endMarker;
    cursor = end + endMarker.length;
    count += 1;
  }

  if (count === 0) {
    throw new Error(`missing ${startMarker} in ${filePath}`);
  }

  return out + html.slice(cursor);
}
