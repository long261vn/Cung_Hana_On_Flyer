import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  decodeHtmlEntities,
  isValidDriveId,
  parseEmbeddedDriveFolderHtml,
} from './driveHtmlParser.ts';

describe('driveHtmlParser', () => {
  it('validates Google Drive IDs strictly', () => {
    assert.equal(isValidDriveId('10S633j4g7f4gX6DV35-JWzM-S9IiqCtF'), true);
    assert.equal(isValidDriveId('short'), false);
    assert.equal(isValidDriveId('../etc/passwd'), false);
    assert.equal(isValidDriveId('https://evil.example/foo'), false);
  });

  it('parses subfolders and PDF files, sorting folders before files', () => {
    const sampleHtml = `
      <div class="flip-entry" id="entry-1rrBumdpclf4ioRvb3W7w8ujrA_EsB0_0">
        <div class="flip-entry-info">
          <a href="https://drive.google.com/file/d/1rrBumdpclf4ioRvb3W7w8ujrA_EsB0_0/view?usp=drive_web">
            <div class="flip-entry-thumb"><img src="https://lh3.googleusercontent.com/drive-storage/thumb1=s190" alt="PDF"/></div>
            <div class="flip-entry-list-icon"><img src="https://drive-thirdparty.googleusercontent.com/16/type/application/pdf" alt=""/></div>
            <div class="flip-entry-title">149681-yle-flyers-word-list.pdf</div>
          </a>
        </div>
        <div class="flip-entry-last-modified"><div>6:11&#8239;pm</div></div>
      </div>
      <div class="flip-entry" id="entry-1ozeWWLc4tpHkASkmaWW3oynShyBYcPfi">
        <div class="flip-entry-info">
          <a href="https://drive.google.com/drive/folders/1ozeWWLc4tpHkASkmaWW3oynShyBYcPfi?usp=drive_web">
            <div class="flip-entry-list-icon"><img src="https://drive-thirdparty.googleusercontent.com/16/type/application/vnd.google-apps.folder" alt=""/></div>
            <div class="flip-entry-title">Sample_Papers &amp; Tests</div>
          </a>
        </div>
        <div class="flip-entry-last-modified"><div>Yesterday</div></div>
      </div>
    `;

    const items = parseEmbeddedDriveFolderHtml(sampleHtml);
    assert.equal(items.length, 2);

    // Folder sorted first
    assert.equal(items[0].isFolder, true);
    assert.equal(items[0].id, '1ozeWWLc4tpHkASkmaWW3oynShyBYcPfi');
    assert.equal(items[0].name, 'Sample_Papers & Tests');
    assert.equal(items[0].kind, 'folder');
    assert.equal(items[0].previewUrl, null);

    // PDF file second
    assert.equal(items[1].isFolder, false);
    assert.equal(items[1].id, '1rrBumdpclf4ioRvb3W7w8ujrA_EsB0_0');
    assert.equal(items[1].kind, 'pdf');
    assert.equal(
      items[1].previewUrl,
      'https://drive.google.com/file/d/1rrBumdpclf4ioRvb3W7w8ujrA_EsB0_0/preview',
    );
    assert.equal(
      items[1].thumbnailUrl,
      'https://lh3.googleusercontent.com/drive-storage/thumb1=s190',
    );
    assert.equal(items[1].lastModified, '6:11 pm');
  });

  it('rejects untrusted thumbnail URLs and decodes entities safely', () => {
    assert.equal(decodeHtmlEntities('A &amp; B &#39;Flyers&#39;'), "A & B 'Flyers'");
    const htmlWithBadThumb = `
      <div class="flip-entry" id="entry-1gl6o-UlEcqLn-uKYVjVEQVTUhOheQLvQ">
        <a href="https://drive.google.com/file/d/1gl6o-UlEcqLn-uKYVjVEQVTUhOheQLvQ/view">
          <div class="flip-entry-thumb"><img src="javascript:alert(1)" /></div>
          <div class="flip-entry-title">test-doc.pdf</div>
        </a>
      </div>
    `;
    const items = parseEmbeddedDriveFolderHtml(htmlWithBadThumb);
    assert.equal(items.length, 1);
    assert.equal(items[0].thumbnailUrl, null);
  });
});
