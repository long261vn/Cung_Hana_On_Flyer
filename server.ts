import express from 'express';
import path from 'node:path';
import process from 'node:process';
import { createServer as createViteServer } from 'vite';
import {
  isValidDriveId,
  parseEmbeddedDriveFolderHtml,
} from './src/utils/driveHtmlParser.ts';

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.disable('x-powered-by');

  app.get('/api/drive-folder', async (req, res) => {
    const rawId = typeof req.query.id === 'string' ? req.query.id.trim() : '';

    if (!rawId || !isValidDriveId(rawId)) {
      res.status(400).json({
        error: 'Mã thư mục Google Drive không hợp lệ.',
      });
      return;
    }

    // Hardcoded trusted Google Drive host with strictly validated ID prevents SSRF.
    const driveUrl = `https://drive.google.com/embeddedfolderview?id=${encodeURIComponent(rawId)}#list`;

    try {
      const upstream = await fetch(driveUrl, {
        method: 'GET',
        redirect: 'follow',
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; FlyersExplorer/1.0)',
          Accept: 'text/html,application/xhtml+xml',
        },
        signal: AbortSignal.timeout(10000),
      });

      const finalUrl = new URL(upstream.url || driveUrl);
      if (finalUrl.hostname === 'accounts.google.com') {
        res.status(403).json({
          error:
            'Thư mục này đang ở chế độ riêng tư. Hãy bật quyền chia sẻ "Bất kỳ ai có đường liên kết đều có thể xem" trên Google Drive.',
        });
        return;
      }

      if (finalUrl.hostname !== 'drive.google.com') {
        res.status(502).json({
          error: 'Không thể kết nối đúng địa chỉ Google Drive.',
        });
        return;
      }

      if (!upstream.ok) {
        res.status(upstream.status === 404 ? 404 : 502).json({
          error:
            upstream.status === 404
              ? 'Không tìm thấy thư mục Google Drive này.'
              : 'Google Drive tạm thời không phản hồi. Vui lòng thử lại sau.',
        });
        return;
      }

      const html = await upstream.text();
      const items = parseEmbeddedDriveFolderHtml(html);

      res.setHeader('Cache-Control', 'public, max-age=120');
      res.json({
        folderId: rawId,
        items,
      });
    } catch {
      res.status(502).json({
        error: 'Không thể tải danh sách tệp từ Google Drive lúc này. Vui lòng thử lại.',
      });
    }
  });

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
