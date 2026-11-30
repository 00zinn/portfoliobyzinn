/**
 * ============================================================================
 * HƯỚNG DẪN THÊM DỰ ÁN MỚI CHO NGUYỄN TÔ WIN
 * ============================================================================
 *
 * Chào Win! Bạn có thể thêm dự án mới vào Thư mục Dự án 3D (ProjectFolder) và
 * hộp thoại chi tiết (Modal) trên cả 2 ngôn ngữ Tiếng Việt (VI) và Tiếng Anh (EN)
 * chỉ bằng thao tác Copy - Paste ngay trong file này mà không cần sửa giao diện.
 *
 * CÁC BƯỚC THỰC HIỆN TỪNG BƯỚC:
 * Bước 1: Nếu có ảnh chụp màn hình dự án (ví dụ: `du-an-moi.png` hoặc `.jpg`, `.svg`),
 *         hãy chép file ảnh đó vào thư mục `public/` ở gốc dự án.
 *         Khi đó đường dẫn ảnh điền vào trường `image` là `'/du-an-moi.png'`.
 *
 * Bước 2: Sao chép (Copy) khối mẫu `{ ... },` bên dưới, đặt dấu phẩy `,` ở sau
 *         phần tử cuối cùng trong mảng `projectsData`, rồi dán (Paste) vào:
 *
 *   {
 *     id: 'ten-du-an-viet-lien',
 *     number: '05',
 *     title: 'Tên dự án mới bằng Tiếng Việt',
 *     titleEn: 'New Project Title in English',
 *     category: 'Ứng dụng AI, Web',
 *     categoryEn: 'AI Utility, Web App',
 *     description: 'Mô tả chi tiết dự án bằng Tiếng Việt (2 đến 3 câu ngắn gọn, rõ ràng).',
 *     descriptionEn: 'Detailed project description in English (2 to 3 concise sentences).',
 *     techStack: ['Python', 'AI Tools', 'HTML/CSS/JS'],
 *     repoUrl: 'https://github.com/username/ten-repo',
 *     image: '/du-an-moi.png',
 *     status: 'COMPLETED',
 *     statusEn: 'COMPLETED',
 *     isComingSoon: false,
 *   },
 *
 * GIẢI THÍCH CÁC TRƯỜNG (FIELDS):
 * - `id`            : Mã định danh duy nhất (viết thường, nối bằng dấu `-`).
 * - `number`        : Số thứ tự dự án (`'01'`, `'02'`, `'03'`, `'04'`).
 * - `title`         : Tên dự án hiển thị ở chế độ Tiếng Việt (VI).
 * - `titleEn`       : Tên dự án hiển thị ở chế độ Tiếng Anh (EN).
 * - `category`      : Thể loại dự án bằng Tiếng Việt.
 * - `categoryEn`    : Thể loại dự án bằng Tiếng Anh.
 * - `description`   : Mô tả dự án bằng Tiếng Việt.
 * - `descriptionEn` : Mô tả dự án bằng Tiếng Anh.
 * - `techStack`     : Mảng danh sách công nghệ, ngôn ngữ và công cụ AI sử dụng.
 * - `repoUrl`       : Link mã nguồn GitHub (để `'#'` nếu chưa công khai).
 * - `image`         : Đường dẫn ảnh trong thư mục `public/` hoặc để chuỗi rỗng `''`.
 * - `status`        : Nhãn trạng thái Tiếng Việt (`'COMPLETED'` hoặc `'COMING SOON'`).
 * - `statusEn`      : Nhãn trạng thái Tiếng Anh (`'COMPLETED'` hoặc `'COMING SOON'`).
 * - `isComingSoon`  : Đặt `false` nếu dự án đã hoàn thành (viền liền), hoặc `true` nếu
 *                     dự án đang cập nhật (thẻ tệp sẽ hiển thị viền nét đứt).
 * ============================================================================
 */

const KAMELEO_PREVIEW_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" fill="none">
    <defs>
      <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
        <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="1"/>
      </pattern>
    </defs>
    <rect width="800" height="450" fill="#0a0a0a"/>
    <rect width="800" height="450" fill="url(#grid)"/>
    <rect x="48" y="46" width="430" height="358" rx="16" fill="#141414" stroke="rgba(255,255,255,0.16)" stroke-width="1.5"/>
    <circle cx="74" cy="72" r="5" fill="#3f3f46"/>
    <circle cx="92" cy="72" r="5" fill="#27272a"/>
    <circle cx="110" cy="72" r="5" fill="#27272a"/>
    <text x="134" y="76" fill="#e5e5e5" font-family="monospace" font-size="13" font-weight="600">Kameleo Batch Convert</text>
    <line x1="48" y1="96" x2="478" y2="96" stroke="rgba(255,255,255,0.1)"/>
    <rect x="72" y="118" width="382" height="62" rx="10" fill="#0d0d0d" stroke="rgba(255,255,255,0.12)"/>
    <text x="92" y="144" fill="#ffffff" font-family="monospace" font-size="13" font-weight="600">lecture_audio.mp4  ->  .srt + .txt</text>
    <text x="92" y="164" fill="#888888" font-family="monospace" font-size="11">whisper.cpp  |  100% Offline AI</text>
    <rect x="370" y="135" width="66" height="24" rx="12" fill="#ffffff"/>
    <text x="403" y="151" text-anchor="middle" fill="#0a0a0a" font-family="monospace" font-size="10" font-weight="700">DONE</text>
    <rect x="72" y="196" width="382" height="62" rx="10" fill="#0d0d0d" stroke="rgba(255,255,255,0.12)"/>
    <text x="92" y="222" fill="#ffffff" font-family="monospace" font-size="13" font-weight="600">studio_raw_set.psd  ->  .webp (Pro)</text>
    <text x="92" y="242" fill="#888888" font-family="monospace" font-size="11">Worker Pool  |  100+ Formats</text>
    <rect x="72" y="278" width="382" height="8" rx="4" fill="#222225"/>
    <rect x="72" y="278" width="318" height="8" rx="4" fill="#ffffff"/>
    <rect x="72" y="310" width="90" height="28" rx="8" fill="#1a1a1d" stroke="rgba(255,255,255,0.14)"/>
    <text x="117" y="328" text-anchor="middle" fill="#e5e5e5" font-family="monospace" font-size="11">Go</text>
    <rect x="172" y="310" width="118" height="28" rx="8" fill="#1a1a1d" stroke="rgba(255,255,255,0.14)"/>
    <text x="231" y="328" text-anchor="middle" fill="#e5e5e5" font-family="monospace" font-size="11">Lite ~30MB</text>
    <rect x="300" y="310" width="154" height="28" rx="8" fill="#1a1a1d" stroke="rgba(255,255,255,0.14)"/>
    <text x="377" y="328" text-anchor="middle" fill="#e5e5e5" font-family="monospace" font-size="11">No Admin Needed</text>
    <rect x="506" y="96" width="246" height="258" rx="14" fill="#18181b" stroke="rgba(255,255,255,0.24)" stroke-width="1.5"/>
    <text x="528" y="128" fill="#888888" font-family="monospace" font-size="11">WINDOWS CONTEXT MENU</text>
    <line x1="506" y1="142" x2="752" y2="142" stroke="rgba(255,255,255,0.1)"/>
    <rect x="520" y="156" width="218" height="38" rx="8" fill="#ffffff"/>
    <text x="536" y="180" fill="#0a0a0a" font-family="monospace" font-size="12" font-weight="700">Kameleo  1-Click Convert</text>
    <rect x="520" y="204" width="218" height="36" rx="8" fill="rgba(255,255,255,0.05)"/>
    <text x="536" y="227" fill="#e5e5e5" font-family="monospace" font-size="12">Compress (Custom Preset)</text>
    <rect x="520" y="248" width="218" height="36" rx="8" fill="rgba(255,255,255,0.05)"/>
    <text x="536" y="271" fill="#e5e5e5" font-family="monospace" font-size="12">AI Subtitle (.srt / .txt)</text>
    <rect x="520" y="298" width="218" height="38" rx="8" fill="#0d0d0d" stroke="rgba(255,255,255,0.14)"/>
    <text x="536" y="321" fill="#999999" font-family="monospace" font-size="11">Toast Notification Ready</text>
  </svg>`
)}`;

const SNAPSPEND_PREVIEW_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" fill="none">
    <defs>
      <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
        <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="1"/>
      </pattern>
    </defs>
    <rect width="800" height="450" fill="#0a0a0a"/>
    <rect width="800" height="450" fill="url(#grid)"/>
    <rect x="52" y="48" width="696" height="354" rx="18" fill="#141414" stroke="rgba(255,255,255,0.16)" stroke-width="1.5"/>
    <circle cx="80" cy="76" r="5" fill="#3f3f46"/>
    <circle cx="98" cy="76" r="5" fill="#27272a"/>
    <circle cx="116" cy="76" r="5" fill="#27272a"/>
    <text x="142" y="80" fill="#e5e5e5" font-family="monospace" font-size="13" font-weight="600">SnapSpend  |  Savings &amp; Expense Tracker</text>
    <line x1="52" y1="102" x2="748" y2="102" stroke="rgba(255,255,255,0.1)"/>
    <rect x="82" y="128" width="310" height="140" rx="14" fill="#0d0d0d" stroke="rgba(255,255,255,0.14)"/>
    <text x="104" y="158" fill="#888888" font-family="monospace" font-size="11">SAVINGS GOAL PROGRESS</text>
    <text x="104" y="194" fill="#ffffff" font-family="monospace" font-size="24" font-weight="700">78%</text>
    <rect x="172" y="176" width="84" height="22" rx="11" fill="#ffffff"/>
    <text x="214" y="191" text-anchor="middle" fill="#0a0a0a" font-family="monospace" font-size="10" font-weight="700">ON TRACK</text>
    <rect x="104" y="218" width="266" height="10" rx="5" fill="#222225"/>
    <rect x="104" y="218" width="208" height="10" rx="5" fill="#ffffff"/>
    <text x="104" y="248" fill="#999999" font-family="monospace" font-size="11">Daily Habit Streak: 14 days</text>
    <rect x="82" y="286" width="310" height="88" rx="14" fill="#0d0d0d" stroke="rgba(255,255,255,0.12)"/>
    <text x="104" y="316" fill="#888888" font-family="monospace" font-size="11">QUICK TAGS</text>
    <rect x="104" y="330" width="96" height="26" rx="8" fill="#18181b" stroke="rgba(255,255,255,0.14)"/>
    <text x="152" y="347" text-anchor="middle" fill="#e5e5e5" font-family="monospace" font-size="11">Money Saving</text>
    <rect x="210" y="330" width="72" height="26" rx="8" fill="#18181b" stroke="rgba(255,255,255,0.14)"/>
    <text x="246" y="347" text-anchor="middle" fill="#e5e5e5" font-family="monospace" font-size="11">Finance</text>
    <rect x="292" y="330" width="76" height="26" rx="8" fill="#18181b" stroke="rgba(255,255,255,0.14)"/>
    <text x="330" y="347" text-anchor="middle" fill="#e5e5e5" font-family="monospace" font-size="11">Web App</text>
    <rect x="416" y="128" width="302" height="246" rx="14" fill="#0d0d0d" stroke="rgba(255,255,255,0.14)"/>
    <text x="438" y="158" fill="#888888" font-family="monospace" font-size="11">DAILY EXPENSE LOG</text>
    <rect x="438" y="176" width="258" height="50" rx="10" fill="#161618" stroke="rgba(255,255,255,0.1)"/>
    <text x="454" y="200" fill="#ffffff" font-family="monospace" font-size="12" font-weight="600">Study Supplies</text>
    <text x="454" y="216" fill="#888888" font-family="monospace" font-size="10">Education</text>
    <text x="680" y="206" text-anchor="end" fill="#e5e5e5" font-family="monospace" font-size="12">-45k</text>
    <rect x="438" y="238" width="258" height="50" rx="10" fill="#161618" stroke="rgba(255,255,255,0.1)"/>
    <text x="454" y="262" fill="#ffffff" font-family="monospace" font-size="12" font-weight="600">Weekly Savings Deposit</text>
    <text x="454" y="278" fill="#888888" font-family="monospace" font-size="10">Goal Fund</text>
    <text x="680" y="268" text-anchor="end" fill="#ffffff" font-family="monospace" font-size="12" font-weight="700">+150k</text>
    <rect x="438" y="300" width="258" height="50" rx="10" fill="#161618" stroke="rgba(255,255,255,0.1)"/>
    <text x="454" y="324" fill="#ffffff" font-family="monospace" font-size="12" font-weight="600">Breakfast &amp; Snacks</text>
    <text x="454" y="340" fill="#888888" font-family="monospace" font-size="10">Daily</text>
    <text x="680" y="330" text-anchor="end" fill="#e5e5e5" font-family="monospace" font-size="12">-25k</text>
  </svg>`
)}`;

const AUTOVIETSUB_PREVIEW_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" fill="none">
    <defs>
      <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
        <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="1"/>
      </pattern>
    </defs>
    <rect width="800" height="450" fill="#0a0a0a"/>
    <rect width="800" height="450" fill="url(#grid)"/>
    <rect x="48" y="44" width="704" height="362" rx="18" fill="#141414" stroke="rgba(255,255,255,0.16)" stroke-width="1.5"/>
    <circle cx="76" cy="72" r="5" fill="#3f3f46"/>
    <circle cx="94" cy="72" r="5" fill="#27272a"/>
    <circle cx="112" cy="72" r="5" fill="#27272a"/>
    <text x="138" y="76" fill="#e5e5e5" font-family="monospace" font-size="13" font-weight="600">AutoVietsub  |  AI Video Localization Pipeline</text>
    <rect x="614" y="59" width="112" height="24" rx="12" fill="#ffffff"/>
    <text x="670" y="75" text-anchor="middle" fill="#0a0a0a" font-family="monospace" font-size="10" font-weight="700">CAPCUT EXPORT</text>
    <line x1="48" y1="98" x2="752" y2="98" stroke="rgba(255,255,255,0.1)"/>
    <rect x="76" y="122" width="404" height="176" rx="14" fill="#0d0d0d" stroke="rgba(255,255,255,0.14)"/>
    <rect x="148" y="246" width="260" height="32" rx="8" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.35)" stroke-dasharray="4 3"/>
    <text x="278" y="266" text-anchor="middle" fill="#ffffff" font-family="monospace" font-size="11" font-weight="600">OCR Scan + Sub/Logo Blur Active</text>
    <text x="98" y="152" fill="#888888" font-family="monospace" font-size="11">FRAME PREVIEW  |  00:01:24.320</text>
    <circle cx="278" cy="196" r="22" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.28)"/>
    <polygon points="273,186 273,206 290,196" fill="#ffffff"/>
    <rect x="502" y="122" width="222" height="176" rx="14" fill="#0d0d0d" stroke="rgba(255,255,255,0.14)"/>
    <text x="522" y="150" fill="#888888" font-family="monospace" font-size="11">PIPELINE STAGES</text>
    <text x="522" y="180" fill="#ffffff" font-family="monospace" font-size="12">[x] Chinese Subtitle OCR</text>
    <text x="522" y="206" fill="#ffffff" font-family="monospace" font-size="12">[x] Sub &amp; Logo Blur</text>
    <text x="522" y="232" fill="#ffffff" font-family="monospace" font-size="12">[x] AI Multi-Lang Translate</text>
    <text x="522" y="258" fill="#ffffff" font-family="monospace" font-size="12">[x] ms-Sync TTS Dubbing</text>
    <text x="522" y="284" fill="#e5e5e5" font-family="monospace" font-size="12">-&gt; Direct CapCut PC Project</text>
    <rect x="76" y="316" width="648" height="64" rx="12" fill="#0d0d0d" stroke="rgba(255,255,255,0.12)"/>
    <text x="98" y="340" fill="#888888" font-family="monospace" font-size="10">TTS AUDIO TIMELINE (MILLISECOND SYNC)</text>
    <rect x="98" y="352" width="136" height="14" rx="4" fill="#ffffff"/>
    <rect x="244" y="352" width="182" height="14" rx="4" fill="#a1a1aa"/>
    <rect x="436" y="352" width="118" height="14" rx="4" fill="#ffffff"/>
    <rect x="564" y="352" width="138" height="14" rx="4" fill="#52525b"/>
  </svg>`
)}`;

export const projectsData = [
  {
    id: 'kameleo',
    number: '01',
    title: 'Kameleo',
    titleEn: 'Kameleo',
    category: 'Công cụ Windows, AI Offline',
    categoryEn: 'Windows Utility, Offline AI',
    description:
      'Công cụ chuyển đổi định dạng tệp siêu nhẹ cho Windows viết bằng Go (cài đặt không cần quyền Admin), tích hợp thẳng vào menu chuột phải. Hỗ trợ đổi định dạng & nén 1 chạm chạy ngầm kèm thông báo Windows Toast, chuyển đổi hàng loạt (Worker Pool chống lag CPU & Batch Convert UI Dark Tech), tạo phụ đề .srt / chép lời thoại .txt 100% Offline bằng AI (whisper.cpp), 2 phiên bản Lite (~30MB) & Pro (100+ định dạng gồm RAW, PSD, SVG) cùng Custom Presets.',
    descriptionEn:
      'Ultra-lightweight Windows file converter written in Go (no Admin rights required), integrated directly into the right-click context menu. Features 1-click background conversion & compression with Windows Toast notifications, Batch Convert (CPU-safe Worker Pool & Dark Tech UI), 100% offline AI transcription/subtitles (.srt/.txt) via whisper.cpp, Lite (~30MB) & Pro (100+ formats including RAW, PSD, SVG) editions, and Custom Presets.',
    techStack: ['Go', 'Windows', 'whisper.cpp', 'Context Menu', 'AI Offline'],
    repoUrl: 'https://github.com/00zinn/Kameleo/',
    image: KAMELEO_PREVIEW_SVG,
    status: 'COMPLETED',
    statusEn: 'COMPLETED',
    isComingSoon: false,
  },
  {
    id: 'snapspend',
    number: '02',
    title: 'SnapSpend',
    titleEn: 'SnapSpend',
    category: 'Quản lý Chi tiêu, Web App',
    categoryEn: 'Personal Finance, Web App',
    description:
      'Ứng dụng hỗ trợ quản lý chi tiêu và tiết kiệm tiền nhanh gọn, trực quan, giúp theo dõi mục tiêu tiết kiệm và thói quen chi tiêu hằng ngày.',
    descriptionEn:
      'A clean, intuitive money-saving and expense-tracking web app built to monitor daily spending habits and savings goals.',
    techStack: ['Money Saving', 'Finance', 'Web App'],
    repoUrl: 'https://github.com/00zinn/SnapSpend/',
    image: SNAPSPEND_PREVIEW_SVG,
    status: 'COMPLETED',
    statusEn: 'COMPLETED',
    isComingSoon: false,
  },
  {
    id: 'autovietsub',
    number: '03',
    title: 'AutoVietsub',
    titleEn: 'AutoVietsub',
    category: 'Tự động hóa Video, AI & OCR',
    categoryEn: 'Video Localization, AI & OCR',
    description:
      'Công cụ tự động hóa trọn gói quy trình Việt hóa & xử lý video: Quét OCR phụ đề tiếng Trung, làm mờ Sub/Logo, dịch thuật đa ngôn ngữ bằng AI, lồng tiếng đồng bộ từng mili-giây và xuất thẳng dự án sang CapCut PC.',
    descriptionEn:
      'End-to-end automated video localization pipeline: Chinese subtitle OCR scanning, subtitle/logo blurring, AI multi-language translation, millisecond-accurate voice dubbing, and direct export to CapCut PC.',
    techStack: ['AI', 'OCR', 'TTS', 'CapCut PC', 'Automation'],
    repoUrl: 'https://github.com/00zinn/AutoVietsub',
    image: AUTOVIETSUB_PREVIEW_SVG,
    status: 'COMPLETED',
    statusEn: 'COMPLETED',
    isComingSoon: false,
  },
  {
    id: 'zinn-portfolio',
    number: '04',
    title: 'Zinn Portfolio',
    titleEn: 'Zinn Portfolio',
    category: 'Website Cá Nhân, Tương Tác 3D',
    categoryEn: 'Personal Portfolio, Interactive Web',
    description: 'Website portfolio cá nhân của To Zinn.',
    descriptionEn: 'To Zinn’s personal portfolio website.',
    techStack: ['React', 'Vite', 'Tailwind CSS', 'GSAP', 'WebGL'],
    repoUrl: 'https://github.com/00zinn/portfoliobyzinn',
    image: '/project-portfolio.svg',
    status: 'COMPLETED',
    statusEn: 'COMPLETED',
    isComingSoon: false,
  },
];

export default projectsData;
