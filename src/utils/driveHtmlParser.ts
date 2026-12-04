export type DriveItemKind = 'folder' | 'pdf' | 'image' | 'audio' | 'doc' | 'sheet' | 'slide' | 'file';

export interface DriveExplorerEntry {
  id: string;
  name: string;
  isFolder: boolean;
  kind: DriveItemKind;
  webViewUrl: string;
  previewUrl: string | null;
  thumbnailUrl: string | null;
  lastModified: string;
}

const DRIVE_ID_REGEX = /^[a-zA-Z0-9_-]{10,80}$/;

export function isValidDriveId(id: string): boolean {
  return DRIVE_ID_REGEX.test(id.trim());
}

export function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex: string) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/&#(\d+);/g, (_, dec: string) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/\u202f/g, ' ')
    .trim();
}

function inferFileKind(name: string, iconSrc: string, isFolder: boolean): DriveItemKind {
  if (isFolder) return 'folder';
  const lowerName = name.toLowerCase();
  const lowerIcon = iconSrc.toLowerCase();

  if (lowerName.endsWith('.pdf') || lowerIcon.includes('application/pdf')) return 'pdf';
  if (/\.(png|jpe?g|gif|webp|svg|bmp)$/.test(lowerName) || lowerIcon.includes('image/')) {
    return 'image';
  }
  if (/\.(mp3|wav|m4a|ogg|aac|flac)$/.test(lowerName) || lowerIcon.includes('audio/')) {
    return 'audio';
  }
  if (/\.(docx?|rtf|txt)$/.test(lowerName) || lowerIcon.includes('document') || lowerIcon.includes('wordprocessing')) {
    return 'doc';
  }
  if (/\.(xlsx?|csv)$/.test(lowerName) || lowerIcon.includes('spreadsheet')) {
    return 'sheet';
  }
  if (/\.(pptx?)$/.test(lowerName) || lowerIcon.includes('presentation')) {
    return 'slide';
  }
  return 'file';
}

function sanitizeThumbnailUrl(raw: string | null): string | null {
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

/**
 * Parses Google Drive's public `embeddedfolderview` HTML into structured folder & file entries.
 * Only constructs trusted `https://drive.google.com/...` URLs from validated Drive IDs.
 */
export function parseEmbeddedDriveFolderHtml(html: string): DriveExplorerEntry[] {
  if (!html) return [];

  const blocks = html.split('<div class="flip-entry"');
  if (blocks.length <= 1) return [];

  const entries: DriveExplorerEntry[] = [];
  const seenIds = new Set<string>();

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

  // Sort folders first, then files alphabetically (natural numeric sort so Volume 1 < Volume 2)
  entries.sort((a, b) => {
    if (a.isFolder !== b.isFolder) return a.isFolder ? -1 : 1;
    return a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' });
  });

  return entries;
}
