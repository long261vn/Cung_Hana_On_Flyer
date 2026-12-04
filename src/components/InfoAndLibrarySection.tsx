import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  Eye,
  FileAudio,
  FileImage,
  FileSpreadsheet,
  FileText,
  Folder,
  FolderOpen,
  Headphones,
  Info,
  LayoutGrid,
  Link2,
  List,
  Loader2,
  Mic,
  Presentation,
  RefreshCw,
  RotateCcw,
  Search,
  Shield,
  Sparkles,
  X,
} from 'lucide-react';
import {
  DEFAULT_DRIVE_FOLDER_ID,
  DEFAULT_DRIVE_FOLDER_URL,
  extractDriveFolderId,
} from '../utils/driveCategorizer';
import type { DriveExplorerEntry, DriveItemKind } from '../utils/driveHtmlParser';

interface InfoAndLibrarySectionProps {
  initialTab?: 'guide' | 'pdf';
}

interface BreadcrumbItem {
  id: string;
  name: string;
}

const CAMBRIDGE_LINKS = [
  {
    title: 'Trang chính thức A2 Flyers (Cambridge English)',
    desc: 'Tổng quan kỳ thi, giá trị bằng cấp và lợi ích cho học sinh tiểu học.',
    url: 'https://www.cambridgeenglish.org/exams-and-tests/qualifications/young-learners/paper/flyers/',
  },
  {
    title: 'Cấu trúc chi tiết từng Part (Exam Format)',
    desc: 'Thời gian làm bài, số câu hỏi và yêu cầu chấm điểm của cả 3 kỹ năng.',
    url: 'https://www.cambridgeenglish.org/exams-and-tests/qualifications/young-learners/paper/flyers/format/',
  },
  {
    title: 'Tài liệu luyện thi & Wordlist chính thức',
    desc: 'Danh sách từ vựng, đề mẫu và trò chơi tiếng Anh từ Cambridge.',
    url: 'https://www.cambridgeenglish.org/exams-and-tests/qualifications/young-learners/paper/flyers/preparation/',
  },
];

const EXAM_PAPERS = [
  {
    name: '1. Listening (Nghe)',
    time: 'Khoảng 25 phút',
    parts: '5 phần · 25 câu hỏi',
    maxShields: '5 Khiên',
    icon: Headphones,
    bg: 'bg-sky-50 border-sky-200',
    iconColor: 'text-sky-700',
    details: [
      'Part 1 (5 câu): Nghe hội thoại và nối tên 5 nhân vật với đúng người trong tranh.',
      'Part 2 (5 câu): Nghe thông báo và điền từ/số còn thiếu (luôn có 1 câu đánh vần tên riêng!).',
      'Part 3 (5 câu): Nối từng người/vật với bức tranh chữ cái A–H tương ứng.',
      'Part 4 (5 câu): Nghe 5 đoạn hội thoại ngắn và chọn đáp án đúng A, B hoặc C.',
      'Part 5 (5 câu): Nghe hướng dẫn tô màu 3 chi tiết và viết 2 chữ/từ vào bức tranh.',
    ],
  },
  {
    name: '2. Reading & Writing (Đọc & Viết)',
    time: '40 phút',
    parts: '7 phần · 44 câu hỏi',
    maxShields: '5 Khiên',
    icon: BookOpen,
    bg: 'bg-emerald-50 border-emerald-200',
    iconColor: 'text-emerald-700',
    details: [
      'Part 1 (10 câu): Đọc định nghĩa tiếng Anh và viết đúng từ trong khung 15 từ cho sẵn.',
      'Part 2 (5 câu): Hoàn thành hội thoại bằng cách chọn câu trả lời đúng (A–H).',
      'Part 3 (6 câu): Điền 5 từ vào truyện ngắn và chọn tên tiêu đề phù hợp nhất.',
      'Part 4 (10 câu): Đọc đoạn văn kiến thức và chọn đáp án ngữ pháp đúng (A, B, C).',
      'Part 5 (7 câu): Đọc truyện dài và hoàn thành câu bằng 1, 2, 3 hoặc 4 từ.',
      'Part 6 (5 câu): Tự nghĩ 1 từ duy nhất (không có từ gợi ý) điền vào nhật ký/thư.',
      'Part 7 (1 bài): Nhìn 3 bức tranh và tự viết một câu chuyện ngắn ít nhất 20 từ.',
    ],
  },
  {
    name: '3. Speaking (Nói trực tiếp 1–1)',
    time: '7 – 9 phút',
    parts: '4 phần trực quan',
    maxShields: '5 Khiên',
    icon: Mic,
    bg: 'bg-amber-50 border-amber-200',
    iconColor: 'text-amber-700',
    details: [
      'Part 1: Tìm và mô tả 6 điểm khác biệt giữa tranh của giám khảo và tranh của bé.',
      'Part 2: Trao đổi thông tin 2 chiều — trả lời câu hỏi và tự đặt câu hỏi dựa trên thẻ gợi ý.',
      'Part 3: Nghe giám khảo kể bức tranh 1, sau đó bé kể tiếp câu chuyện qua 4 bức tranh còn lại.',
      'Part 4: Trò chuyện tự nhiên về bản thân, gia đình, trường học và sở thích.',
    ],
  },
];

export default function InfoAndLibrarySection({
  initialTab = 'guide',
}: InfoAndLibrarySectionProps) {
  const [activeTab, setActiveTab] = useState<'guide' | 'pdf'>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  return (
    <div className="space-y-3 sm:space-y-5">
      {/* Compact Header + Segmented Switch */}
      <div className="space-y-2.5 sm:space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <h1 className="font-display text-lg sm:text-3xl font-extrabold text-slate-900">
            Tài liệu & Cẩm nang
          </h1>
          <span className="text-xs font-semibold text-amber-700 shrink-0">A2 Flyers · 15 Khiên</span>
        </div>

        <div
          role="tablist"
          aria-label="Chọn mục cẩm nang hoặc thư mục PDF"
          className="grid grid-cols-2 gap-1.5 p-1 bg-amber-100/80 rounded-xl sm:rounded-2xl max-w-xl"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'guide'}
            onClick={() => setActiveTab('guide')}
            className={`px-3 py-2 sm:py-2.5 rounded-lg sm:rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'guide'
                ? 'bg-white text-sky-800 shadow-sm'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <Info className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Cấu trúc thi</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'pdf'}
            onClick={() => setActiveTab('pdf')}
            className={`px-3 py-2 sm:py-2.5 rounded-lg sm:rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'pdf'
                ? 'bg-white text-sky-800 shadow-sm'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <FolderOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Thư mục PDF</span>
          </button>
        </div>
      </div>

      {activeTab === 'guide' ? <FlyersExamInfoView /> : <DriveFolderExplorerView />}
    </div>
  );
}

function FlyersExamInfoView() {
  return (
    <div className="space-y-3.5 sm:space-y-6">
      {/* Young Learners Pathway Ladder */}
      <section className="storybook-card p-3.5 sm:p-6 space-y-2.5 sm:space-y-4">
        <div>
          <h2 className="font-display text-base sm:text-xl font-bold text-slate-900">
            Lộ trình 3 cấp độ Cambridge
          </h2>
          <p className="hidden sm:block text-sm text-slate-600 mt-1">
            Bài thi A2 Flyers kế thừa toàn bộ từ vựng và ngữ pháp từ <strong>Starters</strong> và{' '}
            <strong>Movers</strong> — trong ứng dụng này, bạn có thể ôn lại cả 3 cấp độ thật chắc chắn!
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 sm:gap-4">
          <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-amber-50/80 border-2 border-amber-200 space-y-0.5 sm:space-y-1">
            <p className="text-[11px] sm:text-xs font-bold text-amber-800">Bậc 1 · Pre A1 Starters</p>
            <h3 className="font-display text-sm sm:text-lg font-bold text-slate-900">Khởi động nền tảng</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              6–8 tuổi · Từ vựng cơ bản, màu sắc, số đếm, Hiện tại đơn & tiếp diễn.
            </p>
          </div>
          <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-emerald-50/80 border-2 border-emerald-200 space-y-0.5 sm:space-y-1">
            <p className="text-[11px] sm:text-xs font-bold text-emerald-800">Bậc 2 · A1 Movers</p>
            <h3 className="font-display text-sm sm:text-lg font-bold text-slate-900">Tăng tốc phản xạ</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              8–10 tuổi · Quá khứ đơn, So sánh, Must/Have to, kể truyện tranh.
            </p>
          </div>
          <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-sky-50/90 border-2 border-sky-400 space-y-0.5 sm:space-y-1">
            <p className="text-[11px] sm:text-xs font-bold text-sky-800">Bậc 3 · A2 Flyers (Mục tiêu)</p>
            <h3 className="font-display text-sm sm:text-lg font-bold text-slate-900">Chinh phục 15 Khiên</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Trình độ A2 · Đọc hiểu, viết truyện 3 tranh và giao tiếp tự nhiên.
            </p>
          </div>
        </div>
      </section>

      {/* 3 Exam Papers Detailed Structure */}
      <section className="space-y-2.5 sm:space-y-4">
        <h2 className="font-display text-base sm:text-xl font-bold text-slate-900">
          3 bài thi A2 Flyers (~75 phút)
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-5">
          {EXAM_PAPERS.map((paper) => {
            const Icon = paper.icon;
            return (
              <article
                key={paper.name}
                className={`rounded-2xl border-2 p-4 sm:p-5 space-y-3.5 ${paper.bg}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-base sm:text-lg font-bold text-slate-900">{paper.name}</h3>
                    <p className="text-xs font-semibold text-slate-600 mt-0.5">
                      {paper.time} · {paper.parts}
                    </p>
                  </div>
                  <Icon className={`w-5 h-5 sm:w-6 sm:h-6 shrink-0 ${paper.iconColor}`} aria-hidden="true" />
                </div>

                <ul className="space-y-1.5 text-xs text-slate-700 leading-relaxed">
                  {paper.details.map((line, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${paper.iconColor}`} aria-hidden="true" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>

                <p className="pt-2 border-t border-slate-200/70 text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-amber-500 fill-amber-400" aria-hidden="true" />
                  <span>Điểm tối đa: {paper.maxShields}</span>
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* How Shields Work & Exam Day Tips */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
        <section className="storybook-card p-4 sm:p-6 space-y-2.5">
          <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
            <Shield className="w-5 h-5 text-amber-500 fill-amber-400 shrink-0" aria-hidden="true" />
            <span>Cách tính điểm Khiên (Không có Đậu / Rớt)</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Mọi thí sinh tham gia kỳ thi Cambridge A2 Flyers đều nhận được Chứng chỉ có in hình{' '}
            <strong>Khiên (Shields)</strong> — tối đa 5 khiên mỗi kỹ năng, tổng cộng <strong>15 Khiên</strong>:
          </p>
          <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700">
            <li>• <strong>13 – 15 Khiên:</strong> Xuất sắc, sẵn sàng tiến lên A2 Key (KET).</li>
            <li>• <strong>10 – 12 Khiên:</strong> Đạt ngưỡng tự tin, nắm chắc nền tảng A2 Flyers.</li>
            <li>• <strong>Dưới 10 Khiên:</strong> Nên củng cố thêm từ vựng, nghe đánh vần và viết truyện Part 7.</li>
          </ul>
        </section>

        <section className="storybook-card p-4 sm:p-6 space-y-2.5">
          <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-sky-600 shrink-0" aria-hidden="true" />
            <span>4 Mẹo vàng giúp bạn ghi trọn điểm ngày thi</span>
          </h2>
          <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700">
            <li>• <strong>Bút chì màu:</strong> Mang đầy đủ bút chì màu (đỏ, xanh dương, xanh lá, vàng, tím, cam, hồng, nâu) cho Listening Part 5.</li>
            <li>• <strong>Băng nghe 2 lần:</strong> Mỗi bài Listening đều được phát 2 lần — lần 1 làm chắc, lần 2 kiểm tra kỹ chính tả.</li>
            <li>• <strong>Chép đúng chính tả:</strong> Ở R&W Part 1, chép đúng từng chữ cái (kể cả số nhiều <em>-s</em> hoặc mạo từ nếu khung từ có).</li>
            <li>• <strong>Viết đủ 3 tranh ở Part 7:</strong> Viết ít nhất 20 từ (đẹp nhất 35–55 từ) bằng thì Quá khứ đơn hoặc Quá khứ tiếp diễn.</li>
          </ul>
        </section>
      </div>

      {/* Official Cambridge External Links */}
      <section className="storybook-card p-4 sm:p-6 space-y-3 sm:space-y-4">
        <div>
          <h2 className="font-display text-base sm:text-lg font-bold text-slate-900">
            Liên kết chính thức từ Cambridge English
          </h2>
          <p className="text-xs text-slate-600">
            Ba mẹ và bé có thể xem thêm thông tin cập nhật mới nhất trực tiếp từ trang chủ Hội đồng Khảo thí Cambridge:
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
          {CAMBRIDGE_LINKS.map((link) => (
            <a
              key={link.url}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-3.5 sm:p-4 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-sky-50 hover:border-sky-300 transition-colors flex flex-col justify-between gap-2.5 group"
            >
              <div className="space-y-1">
                <p className="font-display text-sm font-bold text-slate-900 group-hover:text-sky-800">
                  {link.title}
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">{link.desc}</p>
              </div>
              <span className="text-xs font-bold text-sky-700 inline-flex items-center gap-1">
                <span>Mở trang Cambridge</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}

function getKindMeta(kind: DriveItemKind) {
  switch (kind) {
    case 'folder':
      return {
        label: 'Thư mục',
        icon: Folder,
        iconBg: 'bg-amber-100 text-amber-700',
      };
    case 'pdf':
      return {
        label: 'PDF',
        icon: FileText,
        iconBg: 'bg-rose-100 text-rose-700',
      };
    case 'image':
      return {
        label: 'Hình ảnh',
        icon: FileImage,
        iconBg: 'bg-sky-100 text-sky-700',
      };
    case 'audio':
      return {
        label: 'Âm thanh',
        icon: FileAudio,
        iconBg: 'bg-violet-100 text-violet-700',
      };
    case 'sheet':
      return {
        label: 'Bảng tính',
        icon: FileSpreadsheet,
        iconBg: 'bg-emerald-100 text-emerald-700',
      };
    case 'slide':
      return {
        label: 'Trình chiếu',
        icon: Presentation,
        iconBg: 'bg-orange-100 text-orange-700',
      };
    case 'doc':
      return {
        label: 'Tài liệu',
        icon: FileText,
        iconBg: 'bg-blue-100 text-blue-700',
      };
    default:
      return {
        label: 'Tệp tin',
        icon: FileText,
        iconBg: 'bg-slate-100 text-slate-700',
      };
  }
}

interface StaticDriveIndexPayload {
  generatedAt?: string;
  rootFolderId?: string;
  folders?: Record<string, DriveExplorerEntry[]>;
}

function DriveFolderExplorerView() {
  const [folderInput, setFolderInput] = useState(DEFAULT_DRIVE_FOLDER_URL);
  const [breadcrumbs, setBreadcrumbs] = useState<BreadcrumbItem[]>([
    { id: DEFAULT_DRIVE_FOLDER_ID, name: 'Thư mục gốc' },
  ]);
  const [items, setItems] = useState<DriveExplorerEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fallbackEmbedFolderId, setFallbackEmbedFolderId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [showUrlBar, setShowUrlBar] = useState(false);
  const [selectedFile, setSelectedFile] = useState<DriveExplorerEntry | null>(null);
  const [failedThumbIds, setFailedThumbIds] = useState<Record<string, boolean>>({});

  const folderCacheRef = useRef<Map<string, DriveExplorerEntry[]>>(new Map());
  const staticIndexRef = useRef<Record<string, DriveExplorerEntry[]> | null>(null);
  const apiUnavailableRef = useRef(
    typeof window !== 'undefined' && window.location.hostname.endsWith('.github.io'),
  );

  const currentFolder = breadcrumbs[breadcrumbs.length - 1];
  const rootFolderId = breadcrumbs[0]?.id ?? DEFAULT_DRIVE_FOLDER_ID;

  const loadStaticIndex = useCallback(async (): Promise<Record<string, DriveExplorerEntry[]> | null> => {
    if (staticIndexRef.current) return staticIndexRef.current;
    try {
      const res = await fetch('./drive-index.json');
      if (!res.ok) return null;
      const payload = (await res.json()) as StaticDriveIndexPayload;
      if (payload.folders && typeof payload.folders === 'object') {
        staticIndexRef.current = payload.folders;
        return payload.folders;
      }
    } catch {
      return null;
    }
    return null;
  }, []);

  const fetchFolderItems = useCallback(
    async (folderId: string, forceRefresh = false) => {
      setFallbackEmbedFolderId(null);

      if (!forceRefresh) {
        const cached = folderCacheRef.current.get(folderId);
        if (cached) {
          setItems(cached);
          setLoading(false);
          setError(null);
          return;
        }
      }

      setLoading(true);
      setError(null);

      // 1) Try live backend API first when running with server.ts
      if (!apiUnavailableRef.current) {
        try {
          const res = await fetch(`./api/drive-folder?id=${encodeURIComponent(folderId)}`);
          const contentType = res.headers.get('content-type') || '';

          if (res.ok && contentType.includes('application/json')) {
            const data = (await res.json()) as { items?: DriveExplorerEntry[] };
            const nextItems = Array.isArray(data.items) ? data.items : [];
            folderCacheRef.current.set(folderId, nextItems);
            setItems(nextItems);
            setLoading(false);
            return;
          }

          if (res.status === 404 || !contentType.includes('application/json')) {
            // Static host (e.g., GitHub Pages) without Express backend
            apiUnavailableRef.current = true;
          } else {
            const data = (await res.json().catch(() => ({}))) as { error?: string };
            throw new Error(data.error || 'Không thể tải danh sách thư mục Google Drive.');
          }
        } catch (err) {
          if (err instanceof TypeError) {
            apiUnavailableRef.current = true;
          } else {
            setItems([]);
            setError(
              err instanceof Error
                ? err.message
                : 'Không thể tải danh sách tệp từ Google Drive lúc này.',
            );
            setLoading(false);
            return;
          }
        }
      }

      // 2) Static host fallback (GitHub Pages): read pre-synced ./drive-index.json
      const staticFolders = await loadStaticIndex();
      if (staticFolders && Array.isArray(staticFolders[folderId])) {
        const nextItems = staticFolders[folderId];
        folderCacheRef.current.set(folderId, nextItems);
        setItems(nextItems);
        setLoading(false);
        return;
      }

      // 3) Custom pasted Drive folder on static hosting: embed Google Drive's public folder view
      setItems([]);
      setFallbackEmbedFolderId(folderId);
      setLoading(false);
    },
    [loadStaticIndex],
  );

  useEffect(() => {
    fetchFolderItems(currentFolder.id);
    setSearchQuery('');
  }, [currentFolder.id, fetchFolderItems]);

  useEffect(() => {
    if (!selectedFile) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedFile(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedFile]);

  const handleLoadCustomFolder = (e: React.FormEvent) => {
    e.preventDefault();
    const extracted = extractDriveFolderId(folderInput);
    setSelectedFile(null);
    setBreadcrumbs([{ id: extracted, name: 'Thư mục gốc' }]);
  };

  const handleResetDefault = () => {
    setFolderInput(DEFAULT_DRIVE_FOLDER_URL);
    setSelectedFile(null);
    setBreadcrumbs([{ id: DEFAULT_DRIVE_FOLDER_ID, name: 'Thư mục gốc' }]);
  };

  const handleOpenFolder = (folder: DriveExplorerEntry) => {
    setSelectedFile(null);
    setBreadcrumbs((prev) => [...prev, { id: folder.id, name: folder.name }]);
  };

  const handleBreadcrumbClick = (index: number) => {
    setSelectedFile(null);
    setBreadcrumbs((prev) => prev.slice(0, index + 1));
  };

  const handleGoBack = () => {
    if (breadcrumbs.length <= 1) return;
    setSelectedFile(null);
    setBreadcrumbs((prev) => prev.slice(0, -1));
  };

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => item.name.toLowerCase().includes(q));
  }, [items, searchQuery]);

  const folderCount = useMemo(
    () => filteredItems.filter((item) => item.isFolder).length,
    [filteredItems],
  );
  const fileCount = filteredItems.length - folderCount;

  const directDriveUrl = `https://drive.google.com/drive/folders/${encodeURIComponent(currentFolder.id)}`;

  return (
    <div className="space-y-4">
      <section className="storybook-card overflow-hidden border-2 border-slate-200">
        {/* Explorer Top Bar */}
        <div className="px-3 sm:px-4 py-2.5 sm:py-3 bg-gradient-to-r from-sky-50 via-white to-amber-50 border-b border-slate-200 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <FolderOpen className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-sm sm:text-lg font-bold text-slate-900 truncate">
                Kho PDF<span className="hidden sm:inline"> Flyers</span>
              </h2>
              <p className="hidden sm:block text-xs text-slate-500">
                Bấm thư mục để mở · Bấm tệp PDF để đọc trực tiếp
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <div
              className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 border border-slate-200"
              role="group"
              aria-label="Chế độ hiển thị thư mục"
            >
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-pressed={viewMode === 'list'}
                title="Danh sách"
                className={`p-1.5 sm:px-2.5 sm:py-1.5 rounded-md text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                  viewMode === 'list'
                    ? 'bg-white text-sky-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <List className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Danh sách</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-pressed={viewMode === 'grid'}
                title="Lưới"
                className={`p-1.5 sm:px-2.5 sm:py-1.5 rounded-md text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-white text-sky-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Lưới</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowUrlBar((prev) => !prev)}
              aria-expanded={showUrlBar}
              title="Đổi link thư mục Google Drive"
              className={`p-1.5 sm:px-2.5 sm:py-1.5 rounded-lg border text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                showUrlBar || rootFolderId !== DEFAULT_DRIVE_FOLDER_ID
                  ? 'border-sky-300 bg-sky-50 text-sky-800'
                  : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
              }`}
            >
              <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Đổi link</span>
            </button>

            <button
              type="button"
              onClick={() => fetchFolderItems(currentFolder.id, true)}
              disabled={loading}
              title="Làm mới thư mục hiện tại"
              className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span className="hidden sm:inline">Làm mới</span>
            </button>

            <a
              href={directDriveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2 sm:px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Mở trên Drive</span>
              <span className="sm:hidden">Drive</span>
            </a>
          </div>
        </div>

        {/* Collapsible Custom Drive Folder Address Bar */}
        {(showUrlBar || rootFolderId !== DEFAULT_DRIVE_FOLDER_ID) && (
          <form
            onSubmit={handleLoadCustomFolder}
            className="px-3 sm:px-4 py-2 bg-slate-50 border-b border-slate-200 flex flex-wrap sm:flex-nowrap items-center gap-1.5 sm:gap-2"
          >
            <label htmlFor="drive-folder-explorer-url" className="text-xs font-bold text-slate-600 shrink-0">
              Link Drive:
            </label>
            <input
              id="drive-folder-explorer-url"
              type="text"
              value={folderInput}
              onChange={(e) => setFolderInput(e.target.value)}
              placeholder="Dán link thư mục Google Drive công khai..."
              className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-mono text-slate-700 focus:border-sky-500 focus:outline-none"
            />
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="submit"
                className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
              >
                Mở
              </button>
              {rootFolderId !== DEFAULT_DRIVE_FOLDER_ID && (
                <button
                  type="button"
                  onClick={handleResetDefault}
                  title="Quay lại thư mục mặc định"
                  className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Mặc định</span>
                </button>
              )}
            </div>
          </form>
        )}

        {/* Breadcrumb Navigation + Search Filter */}
        <div className="px-3 sm:px-4 py-2 sm:py-2.5 bg-white border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
            {breadcrumbs.length > 1 && (
              <button
                type="button"
                onClick={handleGoBack}
                className="px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 text-xs font-bold inline-flex items-center gap-1 cursor-pointer shrink-0 mr-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Quay lại</span>
              </button>
            )}

            <nav aria-label="Đường dẫn thư mục" className="flex items-center flex-wrap gap-1 text-xs min-w-0">
              {breadcrumbs.map((crumb, idx) => {
                const isLast = idx === breadcrumbs.length - 1;
                return (
                  <React.Fragment key={`${crumb.id}-${idx}`}>
                    {idx > 0 && (
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                    )}
                    {isLast ? (
                      <span className="font-bold text-slate-900 px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200/80 truncate max-w-[180px] sm:max-w-[260px]">
                        {crumb.name}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleBreadcrumbClick(idx)}
                        className="font-semibold text-sky-700 hover:text-sky-900 hover:underline px-1 py-0.5 rounded cursor-pointer truncate max-w-[140px] sm:max-w-[200px]"
                      >
                        {crumb.name}
                      </button>
                    )}
                  </React.Fragment>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="relative flex-1 sm:w-56">
              <Search
                className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm trong thư mục..."
                aria-label="Tìm tệp hoặc thư mục con"
                className="w-full pl-8 pr-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:border-sky-400 focus:outline-none text-xs text-slate-800"
              />
            </div>
            {!loading && !error && !fallbackEmbedFolderId && (
              <span className="text-[11px] font-semibold text-slate-500 whitespace-nowrap">
                {folderCount > 0 && `${folderCount} thư mục`}
                {folderCount > 0 && fileCount > 0 && ' · '}
                {fileCount > 0 && `${fileCount} tệp`}
                {folderCount === 0 && fileCount === 0 && '0 mục'}
              </span>
            )}
          </div>
        </div>

        {/* Explorer Content Area */}
        <div className="bg-white min-h-[340px] p-3 sm:p-4">
          {loading ? (
            <div className="py-16 flex flex-col items-center justify-center gap-2.5 text-slate-500">
              <Loader2 className="w-7 h-7 text-sky-600 animate-spin" aria-hidden="true" />
              <p className="text-xs sm:text-sm font-semibold">Đang mở thư mục "{currentFolder.name}"...</p>
            </div>
          ) : error ? (
            <div className="py-10 px-4 text-center max-w-md mx-auto space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
                <AlertCircle className="w-6 h-6" aria-hidden="true" />
              </div>
              <p className="text-sm font-bold text-slate-900">Không đọc được thư mục này</p>
              <p className="text-xs text-slate-600 leading-relaxed">{error}</p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => fetchFolderItems(currentFolder.id, true)}
                  className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer"
                >
                  Thử tải lại
                </button>
                <a
                  href={directDriveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <span>Mở trên Google Drive</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          ) : fallbackEmbedFolderId ? (
            <div className="h-[520px] w-full rounded-xl overflow-hidden border border-slate-200">
              <iframe
                key={`${fallbackEmbedFolderId}-${viewMode}`}
                title="Thư mục Google Drive công khai"
                src={`https://drive.google.com/embeddedfolderview?id=${encodeURIComponent(fallbackEmbedFolderId)}#${viewMode}`}
                className="w-full h-full border-0"
              />
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="py-14 text-center space-y-2 text-slate-500">
              <FolderOpen className="w-9 h-9 mx-auto text-slate-300" aria-hidden="true" />
              <p className="text-sm font-bold text-slate-700">
                {searchQuery.trim()
                  ? `Không tìm thấy mục nào khớp "${searchQuery}"`
                  : 'Thư mục này hiện đang trống'}
              </p>
              {breadcrumbs.length > 1 && !searchQuery.trim() && (
                <button
                  type="button"
                  onClick={handleGoBack}
                  className="mt-1 px-3.5 py-1.5 rounded-lg bg-sky-50 text-sky-800 border border-sky-200 text-xs font-bold cursor-pointer"
                >
                  Quay lại thư mục trước
                </button>
              )}
            </div>
          ) : viewMode === 'list' ? (
            <div className="divide-y divide-slate-100 border border-slate-200/80 rounded-xl overflow-hidden">
              {filteredItems.map((item) => {
                const meta = getKindMeta(item.kind);
                const Icon = meta.icon;
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 px-2.5 sm:px-4 py-2 sm:py-3 hover:bg-sky-50/60 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => (item.isFolder ? handleOpenFolder(item) : setSelectedFile(item))}
                      className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1 text-left cursor-pointer group"
                    >
                      <div
                        className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl flex items-center justify-center shrink-0 ${meta.iconBg}`}
                      >
                        <Icon className="w-4 h-4 sm:w-4.5 sm:h-4.5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-sky-800 truncate">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
                          <span>{item.isFolder ? 'Thư mục' : meta.label}</span>
                          {item.lastModified && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{item.lastModified}</span>
                            </>
                          )}
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {item.isFolder ? (
                        <button
                          type="button"
                          onClick={() => handleOpenFolder(item)}
                          className="px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <span>Mở</span>
                          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => setSelectedFile(item)}
                            className="px-2.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Xem</span>
                          </button>
                          <a
                            href={item.webViewUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Mở tệp trên Google Drive"
                            className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600"
                          >
                            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                          </a>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {filteredItems.map((item) => {
                const meta = getKindMeta(item.kind);
                const Icon = meta.icon;
                const showThumb = Boolean(item.thumbnailUrl) && !failedThumbIds[item.id];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => (item.isFolder ? handleOpenFolder(item) : setSelectedFile(item))}
                    className="group text-left rounded-2xl border-2 border-slate-200 hover:border-sky-400 bg-white hover:bg-sky-50/40 overflow-hidden transition-all cursor-pointer flex flex-col"
                  >
                    <div className="aspect-[4/3] w-full bg-slate-50 border-b border-slate-100 flex items-center justify-center overflow-hidden">
                      {showThumb && item.thumbnailUrl ? (
                        <img
                          src={item.thumbnailUrl}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedThumbIds((prev) => ({ ...prev, [item.id]: true }))
                          }
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${meta.iconBg}`}>
                          <Icon className="w-6 h-6" aria-hidden="true" />
                        </div>
                      )}
                    </div>
                    <div className="p-2.5 sm:p-3 space-y-1 flex-1 flex flex-col justify-between">
                      <p className="text-xs font-bold text-slate-900 group-hover:text-sky-800 line-clamp-2 break-words">
                        {item.name}
                      </p>
                      <p className="text-[11px] font-semibold text-slate-500">
                        {item.isFolder ? 'Thư mục · Bấm để mở' : meta.label}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Inline File Preview Modal */}
      {selectedFile && selectedFile.previewUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Xem tài liệu ${selectedFile.name}`}
          className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs p-2 sm:p-5 flex items-center justify-center"
        >
          <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-2xl w-full max-w-5xl h-[88vh] flex flex-col overflow-hidden">
            <div className="px-3.5 sm:px-5 py-3 bg-gradient-to-r from-sky-50 to-amber-50 border-b border-slate-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <FileText className="w-5 h-5 text-rose-600 shrink-0" aria-hidden="true" />
                <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 truncate">
                  {selectedFile.name}
                </h3>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={selectedFile.webViewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 sm:px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Mở trên Drive</span>
                  <span className="sm:hidden">Drive</span>
                </a>
                <button
                  type="button"
                  onClick={() => setSelectedFile(null)}
                  className="p-1.5 sm:px-3 sm:py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  aria-label="Đóng xem trước"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Đóng</span>
                </button>
              </div>
            </div>

            <div className="flex-1 bg-slate-100 relative">
              <iframe
                key={selectedFile.id}
                title={`Xem trước ${selectedFile.name}`}
                src={selectedFile.previewUrl}
                allow="autoplay"
                className="w-full h-full border-0"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

