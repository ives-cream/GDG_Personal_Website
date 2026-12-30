import { type FormEvent, useEffect, useState } from 'react';
import { ArrowUpRight, Check, Copy, FileText, Send, Trash2 } from 'lucide-react';
import { MASTER_IDENTITY, type Locale } from '../data/masterProfile';
import { HankoSeal } from './GhibliEditorialKit';
import { PointerSpotlightSurface } from './MotionPrimitives';

interface SavedInquiry {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  createdAt: string;
}

interface ContactSectionProps {
  locale: Locale;
}

const STORAGE_KEY = 'ives-portfolio-inquiries';

const INQUIRY_TOPICS: Record<Locale, readonly string[]> = {
  zh: ['學術研究交流', '醫療 AI 與數位孿生合作', 'XR / 工程開發專案', '實習與職涯洽談'],
  en: ['Research Collaboration', 'Biomedical AI & Digital Twin', 'XR & Systems Engineering', 'Internship / Career'],
};

export function ContactSection({ locale }: ContactSectionProps) {
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topicIndex, setTopicIndex] = useState(0);
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedNote, setSubmittedNote] = useState<string | null>(null);
  const [inquiries, setInquiries] = useState<SavedInquiry[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SavedInquiry[];
        if (Array.isArray(parsed)) setInquiries(parsed);
      }
    } catch {
      // Ignore storage read errors
    }
  }, []);

  const persistInquiries = (next: SavedInquiry[]) => {
    setInquiries(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage write errors
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(MASTER_IDENTITY.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = MASTER_IDENTITY.email;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setSubmittedNote(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName) {
      setErrorMessage(locale === 'zh' ? '請填寫您的姓名或稱呼。' : 'Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMessage(
        locale === 'zh' ? '請輸入有效的電子郵件信箱。' : 'Please enter a valid email address.'
      );
      return;
    }
    if (trimmedMessage.length < 10) {
      setErrorMessage(
        locale === 'zh'
          ? '訊息內容請至少輸入 10 個字，簡述交流主題或合作方向。'
          : 'Please write at least 10 characters describing your inquiry.'
      );
      return;
    }

    const now = new Date();
    const timestamp = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${String(
      now.getDate()
    ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;

    const newEntry: SavedInquiry = {
      id: `${Date.now()}`,
      name: trimmedName,
      email: trimmedEmail,
      topic: INQUIRY_TOPICS[locale][topicIndex] ?? INQUIRY_TOPICS[locale][0],
      message: trimmedMessage,
      createdAt: timestamp,
    };

    persistInquiries([newEntry, ...inquiries].slice(0, 5));
    setName('');
    setEmail('');
    setMessage('');
    setSubmittedNote(
      locale === 'zh'
        ? '信箋已成功保存於本機紀錄，您也可以直接寄信或透過 LinkedIn 與我聯繫。'
        : 'Your correspondence has been recorded locally. Feel free to email or connect on LinkedIn directly as well.'
    );
  };

  const topics = INQUIRY_TOPICS[locale];

  return (
    <section
      id="contact"
      className="py-20 sm:py-28 border-t border-[#3F5E4D]/22 ghibli-linen scroll-mt-16 print:hidden"
    >
      <div className="max-w-6xl mx-auto px-6 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left column: Correspondence details */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-4">
                <p className="text-xs font-mono tracking-[0.18em] text-[#A65B32]">
                  {locale === 'zh' ? 'ROOM 08 · 聯絡與合作信箋' : 'ROOM 08 · CORRESPONDENCE'}
                </p>
                <HankoSeal text="信箋" size="sm" />
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight leading-[1.12] text-[#1D2B24]">
                {locale === 'zh'
                  ? '歡迎展開研究交流、技術合作與對話。'
                  : 'Let’s connect on research, engineering, and new ideas.'}
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-[#45584E]">
                {locale === 'zh'
                  ? '無論是計算神經科學、心血管數位孿生、混合實境醫療訓練、邊緣 AI 系統開發，或是演講教學與社群合作，都很期待與你交流。'
                  : 'Open to discussions across computational neuroscience, cardiovascular digital twins, mixed reality medical training, edge AI systems, workshops, and research collaborations.'}
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#FCF8F0] border border-[#3F5E4D]/22 shadow-[0_12px_32px_-22px_rgba(29,43,36,0.28)] space-y-4">
              <div>
                <div className="text-[11px] font-mono tracking-wider text-[#62776C]">
                  DIRECT EMAIL
                </div>
                <div className="mt-1 font-mono text-base font-medium text-[#1D2B24] break-all">
                  {MASTER_IDENTITY.email}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => void handleCopyEmail()}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-[#345C4B] hover:bg-[#274739] text-[#FAF6EE] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#345C4B]"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{locale === 'zh' ? '已複製信箱' : 'Email Copied'}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{locale === 'zh' ? '一鍵複製信箱' : 'Copy Email'}</span>
                    </>
                  )}
                </button>

                <a
                  href={`mailto:${MASTER_IDENTITY.email}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border border-[#3F5E4D]/30 bg-[#FFFDF8] text-[#1D2B24] hover:border-[#A65B32] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{locale === 'zh' ? '開啟郵件程式' : 'Open Mail App'}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            <dl className="divide-y divide-[#3F5E4D]/20 text-sm border-y border-[#3F5E4D]/20">
              <div className="py-3.5 flex items-center justify-between gap-4">
                <dt className="text-[#54685E]">
                  {locale === 'zh' ? '所在地點' : 'Location'}
                </dt>
                <dd className="font-medium text-[#1D2B24]">
                  {MASTER_IDENTITY.location[locale]}
                </dd>
              </div>
              <div className="py-3.5 flex items-center justify-between gap-4">
                <dt className="text-[#54685E]">LinkedIn</dt>
                <dd>
                  <a
                    href={MASTER_IDENTITY.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[#2D5E4C] hover:text-[#A65B32] hover:underline transition-colors"
                  >
                    <span>linkedin.com/in/ives-cream</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </dd>
              </div>
              <div className="py-3.5 flex items-center justify-between gap-4">
                <dt className="text-[#54685E]">GitHub</dt>
                <dd>
                  <a
                    href={MASTER_IDENTITY.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[#1D2B24] hover:text-[#A65B32] transition-colors"
                  >
                    <span>@Ives-Cream</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </dd>
              </div>
              <div className="py-3.5 flex items-center justify-between gap-4">
                <dt className="text-[#54685E]">
                  {locale === 'zh' ? '正式履歷' : 'Curriculum Vitae'}
                </dt>
                <dd>
                  <a
                    href={MASTER_IDENTITY.cvPdfPath}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-[#2D5E4C] hover:text-[#A65B32] hover:underline transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{locale === 'zh' ? '檢視原始 CV (PDF)' : 'View Original CV (PDF)'}</span>
                  </a>
                </dd>
              </div>
            </dl>
          </div>

          {/* Right column: Atelier Postcard Inquiry Form */}
          <div className="lg:col-span-7 space-y-6">
            <PointerSpotlightSurface className="rounded-2xl">
              <form
                onSubmit={handleSubmit}
                noValidate
                className="p-6 sm:p-8 rounded-2xl bg-[#FCF8F0] border border-[#3F5E4D]/24 shadow-[0_20px_54px_-28px_rgba(29,43,36,0.28)] space-y-5"
              >
                <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#3F5E4D]/18">
                  <div className="space-y-0.5">
                    <div className="text-[10px] font-mono tracking-[0.2em] text-[#A65B32]">
                      ATELIER POSTCARD · TAINAN, TAIWAN
                    </div>
                    <div className="font-serif text-lg font-semibold text-[#1D2B24]">
                      {locale === 'zh' ? '寄出一封工坊交流信箋' : 'Write a Note to the Atelier'}
                    </div>
                  </div>
                  <HankoSeal text="振瑋" size="sm" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-medium text-[#354B40] mb-2"
                    >
                      {locale === 'zh' ? '姓名或稱呼' : 'Name'}
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={locale === 'zh' ? '例如：林先生 / Prof. Chen' : 'e.g. Alex Chen'}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#FFFDF8] border border-[#3F5E4D]/25 text-[#1D2B24] placeholder:text-[#7F9187] focus:outline-none focus:border-[#345C4B] transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-medium text-[#354B40] mb-2"
                    >
                      {locale === 'zh' ? '電子郵件' : 'Email'}
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#FFFDF8] border border-[#3F5E4D]/25 text-[#1D2B24] placeholder:text-[#7F9187] focus:outline-none focus:border-[#345C4B] transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-medium text-[#354B40] mb-2">
                    {locale === 'zh' ? '交流主題' : 'Topic'}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {topics.map((item, idx) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setTopicIndex(idx)}
                        className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#345C4B] ${
                          topicIndex === idx
                            ? 'bg-[#345C4B] text-[#FAF6EE] border-[#345C4B]'
                            : 'bg-[#FFFDF8] text-[#45584E] border-[#3F5E4D]/24 hover:border-[#A65B32]/65 hover:text-[#1D2B24]'
                        }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-medium text-[#354B40] mb-2"
                  >
                    {locale === 'zh' ? '訊息內容' : 'Message'}
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={
                      locale === 'zh'
                        ? '請簡述想討論的研究題目、專案構想或合作機會...'
                        : 'Tell me about your research topic, project idea, or opportunity...'
                    }
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#FFFDF8] border border-[#3F5E4D]/25 text-[#1D2B24] placeholder:text-[#7F9187] focus:outline-none focus:border-[#345C4B] transition-colors resize-y"
                  />
                </div>

                {errorMessage && (
                  <p
                    role="alert"
                    className="text-xs font-medium text-[#9A3322] bg-[#FCEEEB] border border-[#B8462B]/35 rounded-lg px-3.5 py-2.5"
                  >
                    {errorMessage}
                  </p>
                )}

                {submittedNote && (
                  <p
                    role="status"
                    className="text-xs font-medium text-[#24584C] bg-[#E8F1EC] border border-[#345C4B]/30 rounded-lg px-3.5 py-2.5"
                  >
                    {submittedNote}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                  <span className="text-xs text-[#607569]">
                    {locale === 'zh'
                      ? '送出紀錄將保存在本機瀏覽器中'
                      : 'Submitted notes are stored locally in this browser'}
                  </span>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-[#345C4B] hover:bg-[#274739] text-[#FAF6EE] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#345C4B]"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span>{locale === 'zh' ? '送出信箋' : 'Send Note'}</span>
                  </button>
                </div>
              </form>
            </PointerSpotlightSurface>

            {inquiries.length > 0 && (
              <div className="p-5 rounded-2xl bg-[#FCF8F0] border border-[#3F5E4D]/22 space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="text-xs font-semibold text-[#1D2B24]">
                    {locale === 'zh'
                      ? `最近送出的信箋紀錄（${inquiries.length}）`
                      : `Recent sent notes (${inquiries.length})`}
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      persistInquiries([]);
                      setSubmittedNote(null);
                    }}
                    className="inline-flex items-center gap-1 text-xs text-[#54685E] hover:text-[#1D2B24] transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{locale === 'zh' ? '清除紀錄' : 'Clear'}</span>
                  </button>
                </div>
                <ul className="divide-y divide-[#3F5E4D]/18">
                  {inquiries.map((entry) => (
                    <li key={entry.id} className="py-3 first:pt-1 last:pb-0 text-xs space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[#5E7368]">
                        <span className="font-medium text-[#1D2B24]">
                          {entry.name} · {entry.topic}
                        </span>
                        <span className="font-mono tabular-nums">{entry.createdAt}</span>
                      </div>
                      <p className="text-[#45584E] line-clamp-2">{entry.message}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
