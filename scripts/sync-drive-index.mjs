import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

const ROOT_FOLDER_ID = process.env.DRIVE_FOLDER_ID || '10S633j4g7f4gX6DV35-JWzM-S9IiqCtF';
const MAX_DEPTH = 4;
const MAX_FOLDERS = 60;
const DRIVE_ID_REGEX = /^[a-zA-Z0-9_-]{10,80}$/;

function isValidDriveId(id) {
  return DRIVE_ID_REGEX.test(String(id || '').trim());
}

function decodeHtmlEntities(input) {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/\u202f/g, ' ')
    .trim();
}

function inferFileKind(name, iconSrc, isFolder) {
  if (isFolder) return 'folder';
  const lowerName = name.toLowerCase();
  const lowerIcon = iconSrc.toLowerCase();
  if (lowerName.endsWith('.pdf') || lowerIcon.includes('application/pdf')) return 'pdf';
  if (/\.(png|jpe?g|gif|webp|svg|bmp)$/.test(lowerName) || lowerIcon.includes('image/')) return 'image';
  if (/\.(mp3|wav|m4a|ogg|aac|flac)$/.test(lowerName) || lowerIcon.includes('audio/')) return 'audio';
  if (/\.(docx?|rtf|txt)$/.test(lowerName) || lowerIcon.includes('document') || lowerIcon.includes('wordprocessing')) return 'doc';
  if (/\.(xlsx?|csv)$/.test(lowerName) || lowerIcon.includes('spreadsheet')) return 'sheet';
  if (/\.(pptx?)$/.test(lowerName) || lowerIcon.includes('presentation')) return 'slide';
  return 'file';
}

function sanitizeThumbnailUrl(raw) {
  if (!raw) return null;
  const decoded = decodeHtmlEntities(raw);
  try {
    const parsed = new URL(decoded);
    if (
      parsed.protocol === 'https:' &&
      (parsed.hostname.endsWith('.googleusercontent.com') || parsed.hostname === 'drive.google.com')
    ) {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

function parseEmbeddedDriveFolderHtml(html) {
  if (!html) return [];
  const blocks = html.split('<div class="flip-entry"');
  if (blocks.length <= 1) return [];

  const entries = [];
  const seenIds = new Set();

  for (let i = 1; i < blocks.length; i += 1) {
    const block = blocks[i];
    const idMatch = block.match(/\bid="entry-([a-zA-Z0-9_-]{10,80})"/);
    const hrefMatch = block.match(/<a[^>]+href="([^"]+)"/);
    const titleMatch = block.match(/<div class="flip-entry-title">([\s\S]*?)<\/div>/);
    if (!titleMatch) continue;

    const href = hrefMatch ? decodeHtmlEntities(hrefMatch[1]) : '';
    let id = idMatch ? idMatch[1] : '';
    if (!id && href) {
      const folderHrefMatch = href.match(/\/folders\/([a-zA-Z0-9_-]{10,80})/);
      const fileHrefMatch = href.match(/\/file\/d\/([a-zA-Z0-9_-]{10,80})/);
      id = folderHrefMatch?.[1] || fileHrefMatch?.[1] || '';
    }
    if (!id || !isValidDriveId(id) || seenIds.has(id)) continue;
    seenIds.add(id);

    const name = decodeHtmlEntities(titleMatch[1].replace(/<[^>]+>/g, ''));
    if (!name) continue;

    const iconMatch = block.match(/<div class="flip-entry-list-icon">\s*<img[^>]+src="([^"]+)"/);
    const iconSrc = iconMatch ? decodeHtmlEntities(iconMatch[1]) : '';

    const isFolder =
      href.includes('/drive/folders/') ||
      href.includes('/folders/') ||
      iconSrc.includes('application/vnd.google-apps.folder');

    const thumbMatch = block.match(/<div class="flip-entry-thumb">\s*<img[^>]+src="([^"]+)"/);
    const thumbnailUrl = isFolder ? null : sanitizeThumbnailUrl(thumbMatch?.[1] ?? null);

    const modMatch = block.match(/<div class="flip-entry-last-modified">\s*<div>([\s\S]*?)<\/div>/);
    const lastModified = modMatch ? decodeHtmlEntities(modMatch[1].replace(/<[^>]+>/g, '')) : '';

    const kind = inferFileKind(name, iconSrc, isFolder);
    const encodedId = encodeURIComponent(id);

    entries.push({
      id,
      name,
      isFolder,
      kind,
      webViewUrl: isFolder
        ? `https://drive.google.com/drive/folders/${encodedId}`
        : `https://drive.google.com/file/d/${encodedId}/view`,
      previewUrl: isFolder ? null : `https://drive.google.com/file/d/${encodedId}/preview`,
      thumbnailUrl,
      lastModified,
    });
  }

  entries.sort((a, b) => {
    if (a.isFolder !== b.isFolder) return a.isFolder ? -1 : 1;
    return a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' });
  });

  return entries;
}

async function fetchFolder(folderId) {
  const url = `https://drive.google.com/embeddedfolderview?id=${encodeURIComponent(folderId)}#list`;
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; FlyersStaticSync/1.0)',
      Accept: 'text/html,application/xhtml+xml',
    },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for folder ${folderId}`);
  }
  const html = await res.text();
  return parseEmbeddedDriveFolderHtml(html);
}

async function main() {
  if (!isValidDriveId(ROOT_FOLDER_ID)) {
    throw new Error(`Invalid DRIVE_FOLDER_ID: ${ROOT_FOLDER_ID}`);
  }

  const folders = {};
  const queue = [{ id: ROOT_FOLDER_ID, depth: 0 }];
  const visited = new Set();

  while (queue.length > 0 && visited.size < MAX_FOLDERS) {
    const current = queue.shift();
    if (!current || visited.has(current.id)) continue;
    visited.add(current.id);

    try {
      const items = await fetchFolder(current.id);
      folders[current.id] = items;
      if (current.depth < MAX_DEPTH) {
        for (const item of items) {
          if (item.isFolder && !visited.has(item.id)) {
            queue.push({ id: item.id, depth: current.depth + 1 });
          }
        }
      }
    } catch (err) {
      console.warn(`Warning: failed to sync folder ${current.id}:`, err.message);
    }
  }

  const publicDir = path.resolve(process.cwd(), 'public');
  await fs.mkdir(publicDir, { recursive: true });
  await fs.writeFile(path.join(publicDir, '.nojekyll'), '', 'utf8');

  const outPath = path.join(publicDir, 'drive-index.json');
  const rootItems = folders[ROOT_FOLDER_ID] || [];

  if (rootItems.length === 0) {
    try {
      await fs.access(outPath);
      console.warn('Drive sync returned 0 root items; keeping existing public/drive-index.json.');
      return;
    } catch {
      // No existing index yet; proceed to write empty scaffold
    }
  }

  const payload = {
    generatedAt: new Date().toISOString(),
    rootFolderId: ROOT_FOLDER_ID,
    folders,
  };

  await fs.writeFile(outPath, JSON.stringify(payload, null, 2) + '\n', 'utf8');

  const totalFolders = Object.keys(folders).length;
  const totalFiles = Object.values(folders).reduce(
    (sum, list) => sum + list.filter((i) => !i.isFolder).length,
    0,
  );
  console.log(`Synced ${totalFolders} folders and ${totalFiles} files to public/drive-index.json`);
}

main().catch((err) => {
  console.warn('Drive sync skipped due to error:', err?.message || err);
});
