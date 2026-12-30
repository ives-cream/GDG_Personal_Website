import { type FormEvent, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Check, Copy, CornerDownLeft, RotateCcw } from 'lucide-react';
import {
  MASTER_IDENTITY,
  PUBLICATIONS,
  SELECTED_PROJECTS,
  SKILL_GROUPS,
  TEACHING_COMMUNITY,
  type Locale,
} from '../data/masterProfile';
import { HankoSeal } from './GhibliEditorialKit';
import { EDITORIAL_EASE, PointerSpotlightSurface } from './MotionPrimitives';

function buildStaticProfileReply(question: string, locale: Locale): string {
  const q = question.toLowerCase();

  if (/論文|publication|paper|icce|ifmia|kes|發表/.test(q)) {
    const items = PUBLICATIONS.map(
      (p) => `• ${p.venue} (${p.year} · ${p.outcome[locale]}) — ${p.title}\n  ${p.note[locale]}`
    ).join('\n\n');
    return locale === 'zh'
      ? `以下是朱振瑋（Ives）於 2026 年的國際研討會發表成果：\n\n${items}`
      : `Here are Chen-Wei (Ives) Chu’s 2026 international publications:\n\n${items}`;
  }

  if (/cpr|heart|digital twin|心臟|數位孿生|mr|架構|architecture/.test(q)) {
    const featured = SELECTED_PROJECTS.filter((p) =>
      ['mr-cpr-training', 'heart-digital-twin'].includes(p.id)
    );
    const details = featured
      .map(
        (p) =>
          `• ${p.name}（${p.status[locale]}）\n  ${p.summary[locale]}\n  ${locale === 'zh' ? '架構' : 'Architecture'}：${p.architecture[locale]}`
      )
      .join('\n\n');
    return details;
  }

  if (/neuroscience|cardiovascular|modeling|主軸|動機|願景|goal|focus/.test(q)) {
    return locale === 'zh'
      ? `核心研究主軸：${MASTER_IDENTITY.coreAxis}\n\n${MASTER_IDENTITY.intro.zh}\n\n長期願景：${MASTER_IDENTITY.futureVision.zh}`
      : `Core Axis: ${MASTER_IDENTITY.coreAxis}\n\n${MASTER_IDENTITY.intro.en}\n\nLong-Term Vision: ${MASTER_IDENTITY.futureVision.en}`;
  }

  if (/教學|gdg|社群|技能|skill|teaching|cert|證照/.test(q)) {
    const skills = SKILL_GROUPS.map(
      (g) => `• ${locale === 'zh' ? g.zhDomain : g.domain}：${g.skills.join(' · ')}`
    ).join('\n');
    const teaching = TEACHING_COMMUNITY.map(
      (t) => `• ${t.title[locale]} — ${t.detail[locale]}`
    ).join('\n');
    return locale === 'zh'
      ? `技術專長：\n${skills}\n\n教學與社群經歷：\n${teaching}`
      : `Technical Stack:\n${skills}\n\nTeaching & Community:\n${teaching}`;
  }

  return locale === 'zh'
    ? `${MASTER_IDENTITY.intro.zh}\n\n核心研究主軸為「${MASTER_IDENTITY.coreAxis}」，目前已於 IEEE ICCE-TW 2026、IFMIA 2026 與 KES 2026 發表研究成果，並完成 MR CPR Training、Intelligent Heart Digital Twin、Hotel Voice RAG 等跨領域系統實作。`
    : `${MASTER_IDENTITY.intro.en}\n\nHis core axis is "${MASTER_IDENTITY.coreAxis}", with 2026 publications across IEEE ICCE-TW, IFMIA, and KES alongside completed builds including MR CPR Training, Intelligent Heart Digital Twin, and Hotel Voice RAG.`;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

interface ResearchAssistantSectionProps {
  locale: Locale;
}

const SUGGESTED_QUESTIONS: Record<Locale, string[]> = {
  zh: [
    '介紹 2026 年 IEEE ICCE-TW、IFMIA 與 KES 三篇論文成果',
    'MR CPR Training 與心臟數位孿生系統的技術架構是什麼？',
    '為什麼核心研究主軸聚焦在 Neuroscience × Cardiovascular × Modeling？',
    '朱振瑋有哪些教學與 GDG on Campus 社群經歷？',
  ],
  en: [
    'Summarize Ives’s three 2026 publications across IEEE ICCE-TW, IFMIA, and KES',
    'How do MR CPR Training and Intelligent Heart Digital Twin work?',
    'What drives Ives’s Neuroscience × Cardiovascular × Computational Modeling focus?',
    'Share Ives’s technical skills, certifications, and teaching experience',
  ],
};

export function ResearchAssistantSection({ locale }: ResearchAssistantSectionProps) {
  const prefersReduced = useReducedMotion();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const logContainerRef = useRef<HTMLDivElement | null>(null);

  const scrollLogToBottom = () => {
    requestAnimationFrame(() => {
      const container = logContainerRef.current;
      if (container) {
        container.scrollTop = container.scrollHeight;
      }
    });
  };

  const sendQuestion = async (rawQuestion: string) => {
    const question = rawQuestion.trim();
    if (!question || isStreaming) return;

    setErrorText(null);
    setInputValue('');

    const priorHistory = messages
      .filter((m) => m.text.trim().length > 0)
      .slice(-8)
      .map((m) => ({ role: m.role, text: m.text }));

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: question,
    };
    const assistantMsgId = `assistant-${Date.now() + 1}`;
    const assistantPlaceholder: ChatMessage = {
      id: assistantMsgId,
      role: 'assistant',
      text: '',
    };

    setMessages((prev) => [...prev, userMsg, assistantPlaceholder]);
    setIsStreaming(true);
    scrollLogToBottom();

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: question, history: priorHistory }),
        signal: controller.signal,
      });

      if (!response.ok || !response.body) {
        const fallbackReply = buildStaticProfileReply(question, locale);
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantMsgId ? { ...m, text: fallbackReply } : m))
        );
        scrollLogToBottom();
        return;
      }

      const reader = response.body.getReader();

      const decoder = new TextDecoder();
      let buffer = '';
      let receivedAnyText = false;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() ?? '';

        for (const rawEvent of events) {
          const dataLine = rawEvent
            .split('\n')
            .find((line) => line.startsWith('data: '));
          if (!dataLine) continue;

          try {
            const payload = JSON.parse(dataLine.slice(6)) as {
              type: 'delta' | 'done' | 'error';
              text?: string;
              message?: string;
            };

            if (payload.type === 'delta' && payload.text) {
              receivedAnyText = true;
              const deltaChunk = payload.text;
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMsgId ? { ...m, text: m.text + deltaChunk } : m
                )
              );
              scrollLogToBottom();
            } else if (payload.type === 'error') {
              if (!receivedAnyText) {
                const fallbackReply = buildStaticProfileReply(question, locale);
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantMsgId ? { ...m, text: fallbackReply } : m
                  )
                );
              }
            }
          } catch {
            // Ignore malformed SSE lines
          }
        }
      }

      if (!receivedAnyText) {
        const fallbackReply = buildStaticProfileReply(question, locale);
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantMsgId ? { ...m, text: fallbackReply } : m))
        );
        scrollLogToBottom();
      }
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') {
        const fallbackReply = buildStaticProfileReply(question, locale);
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantMsgId ? { ...m, text: fallbackReply } : m))
        );
        scrollLogToBottom();
      }
    } finally {
      setIsStreaming(false);
      abortRef.current = null;
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void sendQuestion(inputValue);
  };

  const handleReset = () => {
    abortRef.current?.abort();
    setIsStreaming(false);
    setMessages([]);
    setErrorText(null);
  };

  const handleCopyReply = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <section
      id="assistant"
      className="py-20 sm:py-28 border-t border-[#3F5E4D]/20 ghibli-meadow-mist scroll-mt-16 print:hidden"
    >
      <div className="max-w-6xl mx-auto px-6 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left intro & starter prompts */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-4">
                <p className="text-xs font-mono tracking-[0.18em] text-[#A65B32]">
                  {locale === 'zh'
                    ? 'ROOM 07 · 工坊研究問答書齋'
                    : 'ROOM 07 · ATELIER RESEARCH GUIDE'}
                </p>
                <HankoSeal text="問答" size="sm" />
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight leading-[1.12] text-[#1D2B24]">
                {locale === 'zh'
                  ? '直接詢問 Ives 的研究、論文與工坊作品。'
                  : 'Ask anything about Ives’s research, papers, and builds.'}
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-[#45584E]">
                {locale === 'zh'
                  ? '由後端即時串接 Gemini API，完整依據 Master Profile 與新版 LaTeX 履歷作答，支援繁體中文與英文雙語查詢。'
                  : 'Powered server-side by the Gemini API and strictly grounded in Ives’s verified Master Profile and LaTeX CV across Traditional Chinese and English.'}
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <div className="text-xs font-mono tracking-wider text-[#607569]">
                {locale === 'zh' ? '手札提問索引 · SUGGESTED PROMPTS' : 'SUGGESTED PROMPTS'}
              </div>
              <div className="flex flex-col gap-2.5">
                {SUGGESTED_QUESTIONS[locale].map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={isStreaming}
                    onClick={() => void sendQuestion(prompt)}
                    className="text-left px-4 py-3 text-sm rounded-xl bg-[#FCF8F0] border border-[#3F5E4D]/22 text-[#26382F] hover:border-[#A65B32]/65 hover:bg-[#FFFDF8] hover:text-[#1D2B24] transition-colors duration-150 disabled:opacity-50 cursor-pointer shadow-[0_6px_20px_-14px_rgba(29,43,36,0.28)] focus-visible:outline-2 focus-visible:outline-[#345C4B]"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right interactive Q&A parchment desk */}
          <div className="lg:col-span-7">
            <PointerSpotlightSurface className="rounded-2xl bg-[#FCF8F0] border border-[#3F5E4D]/24 shadow-[0_20px_54px_-28px_rgba(29,43,36,0.28)] overflow-hidden flex flex-col">
              <div className="px-6 py-4 border-b border-[#3F5E4D]/18 bg-[#F5EEE0] flex items-center justify-between gap-4">
                <div className="text-xs font-mono tracking-[0.12em] text-[#4C6257]">
                  {locale === 'zh'
                    ? 'IVES 研究書齋問答錄 · 中英雙語'
                    : 'IVES ATELIER STUDY LOG · ZH / EN'}
                </div>
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#54685E] hover:text-[#1D2B24] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{locale === 'zh' ? '重新翻頁' : 'Reset'}</span>
                  </button>
                )}
              </div>

              <div
                ref={logContainerRef}
                className="p-6 min-h-[290px] max-h-[430px] overflow-y-auto space-y-5 bg-[#FAF5EB]"
                aria-live="polite"
              >
                {messages.length === 0 ? (
                  <div className="h-full min-h-[230px] flex flex-col justify-center space-y-2.5 text-sm text-[#4E6358]">
                    <p className="font-serif text-lg font-semibold text-[#1D2B24]">
                      {locale === 'zh'
                        ? '好奇某篇論文、專案架構或研究動機嗎？'
                        : 'Curious about a publication, project architecture, or research goal?'}
                    </p>
                    <p className="leading-relaxed">
                      {locale === 'zh'
                        ? '點選左側任一問題或直接輸入提問，所有回答均嚴格對應經核實的個人履歷、國際發表與已完成專案資料。'
                        : 'Select a starter question or ask directly below. Responses stay strictly faithful to Ives’s verified publications, CV, and completed engineering builds.'}
                    </p>
                  </div>
                ) : (
                  messages.map((msg) => (
                    <motion.div
                      key={msg.id}
                      initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                      className={
                        msg.role === 'user'
                          ? 'flex justify-end'
                          : 'flex flex-col items-start space-y-2'
                      }
                    >
                      {msg.role === 'user' ? (
                        <div className="max-w-[85%] px-4 py-2.5 rounded-xl bg-[#345C4B] text-[#FAF6EE] text-sm font-medium leading-relaxed shadow-sm">
                          {msg.text}
                        </div>
                      ) : (
                        <div className="w-full p-4 rounded-xl bg-[#FFFDF8] border border-[#3F5E4D]/20 space-y-3 shadow-[0_8px_24px_-18px_rgba(29,43,36,0.22)]">
                          <div className="flex items-center justify-between gap-2 text-xs text-[#5B7065]">
                            <span className="inline-flex items-center gap-2 font-mono text-[#A65B32] font-semibold">
                              <HankoSeal text="筆錄" size="sm" />
                              <span>IVES ATELIER GUIDE</span>
                            </span>
                            {msg.text && !isStreaming && (
                              <button
                                type="button"
                                onClick={() => void handleCopyReply(msg.id, msg.text)}
                                className="inline-flex items-center gap-1 hover:text-[#1D2B24] transition-colors cursor-pointer"
                              >
                                {copiedId === msg.id ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 text-[#345C4B]" />
                                    <span className="text-[#345C4B] font-medium">
                                      {locale === 'zh' ? '已複製' : 'Copied'}
                                    </span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5" />
                                    <span>{locale === 'zh' ? '複製回覆' : 'Copy'}</span>
                                  </>
                                )}
                              </button>
                            )}
                          </div>
                          <div className="text-sm leading-[1.8] text-[#26382F] whitespace-pre-wrap">
                            {msg.text ||
                              (isStreaming
                                ? locale === 'zh'
                                  ? '正在翻閱研究手札並整理回覆…'
                                  : 'Synthesizing response from profile…'
                                : '')}
                          </div>
                        </div>
                      )}
                    </motion.div>
                  ))
                )}
              </div>

              {errorText && (
                <div
                  role="alert"
                  className="mx-6 mt-4 px-3.5 py-2.5 rounded-lg text-xs font-medium text-[#9A3322] bg-[#FCEEEB] border border-[#B8462B]/35"
                >
                  {locale === 'zh' ? `錯誤：${errorText}` : `Error: ${errorText}`}
                </div>
              )}

              <form
                onSubmit={handleSubmit}
                className="p-4 sm:p-5 border-t border-[#3F5E4D]/18 flex items-center gap-3 bg-[#F5EEE0]"
              >
                <label htmlFor="assistant-question-input" className="sr-only">
                  {locale === 'zh' ? '輸入你想詢問的問題' : 'Ask a question'}
                </label>
                <input
                  id="assistant-question-input"
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  disabled={isStreaming}
                  placeholder={
                    locale === 'zh'
                      ? '輸入問題，例如：介紹 MR CPR Training 與 IEEE ICCE-TW 論文'
                      : 'Ask a question, e.g. Tell me about MR CPR Training and IEEE ICCE-TW'
                  }
                  className="flex-1 min-w-0 px-3.5 py-2.5 text-sm rounded-lg bg-[#FFFDF8] border border-[#3F5E4D]/25 text-[#1D2B24] placeholder:text-[#7A8C82] focus:outline-none focus:border-[#345C4B] transition-colors disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={isStreaming || inputValue.trim().length === 0}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium rounded-lg bg-[#345C4B] hover:bg-[#274739] text-[#FAF6EE] transition-colors duration-150 whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#345C4B]"
                >
                  <span>
                    {isStreaming
                      ? locale === 'zh'
                        ? '書寫中'
                        : 'Thinking'
                      : locale === 'zh'
                        ? '送出提問'
                        : 'Send'}
                  </span>
                  <CornerDownLeft className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </form>
            </PointerSpotlightSurface>
          </div>
        </div>
      </div>
    </section>
  );
}
