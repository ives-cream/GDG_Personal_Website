import { ArrowUpRight, Download, FileText, Printer } from 'lucide-react';
import { MASTER_IDENTITY, type Locale } from '../data/masterProfile';
import { ChapterReveal } from './MotionPrimitives';

interface LatexResumeSectionProps {
  locale: Locale;
  onOpenProject: (projectId: string) => void;
}

export function LatexResumeSection({ locale, onOpenProject }: LatexResumeSectionProps) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <section
      id="cv"
      className="py-20 sm:py-28 border-t border-[#3F5E4D]/20 scroll-mt-16"
    >
      <div className="max-w-6xl mx-auto px-6 sm:px-8 space-y-10">
        {/* Section Header + Print/Download Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 print:hidden">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-mono tracking-[0.18em] text-[#A65B32]">
              {locale === 'zh'
                ? 'ROOM 05 · 一頁式 LATEX 學術履歷'
                : 'ROOM 05 · ONE-PAGE LATEX ACADEMIC CV'}
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.1] text-[#1D2B24]">
              {locale === 'zh'
                ? '正式 LaTeX 規格履歷，支援 A4 列印與原檔下載。'
                : 'Typeset LaTeX academic CV, ready for A4 print and PDF download.'}
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-[#4A5E54]">
              {locale === 'zh'
                ? '完整還原最新版 LaTeX 單頁履歷結構，內建可點擊之 DOI / ScienceDirect 論文連結、專案詳情與一鍵 A4 列印排版。'
                : 'Faithfully structured after the latest single-page LaTeX CV with interactive DOI & ScienceDirect links, project drill-downs, and clean A4 print output.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-[#3F5E4D]/30 bg-[#FAF6EE] text-[#1D2B24] hover:border-[#A65B32] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{locale === 'zh' ? '列印 / 另存 PDF' : 'Print A4 CV'}</span>
            </button>

            <a
              href={MASTER_IDENTITY.cvPdfPath}
              download="Chen-Wei-Chu-Ives-CV.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-[#2D5242] text-[#FAF6EE] hover:bg-[#224033] transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{locale === 'zh' ? '下載新版 PDF' : 'Download PDF'}</span>
            </a>
          </div>
        </div>

        {/* Authentic One-Page LaTeX Academic Sheet */}
        <ChapterReveal y={26}>
          <article
            id="latex-resume-sheet"
            aria-label="Chen-Wei (Ives) Chu LaTeX Curriculum Vitae"
            className="mx-auto max-w-[860px] rounded-2xl border border-[#3F5E4D]/22 bg-[#FFFFFF] text-[#1D2B24] px-6 py-8 sm:px-12 sm:py-12 shadow-[0_24px_64px_-28px_rgba(29,43,36,0.28)]"
          >
            {/* LaTeX Header */}
            <header className="text-center pb-3.5 border-b border-[#1D2B24]/80">
              <h3 className="font-serif text-3xl sm:text-[34px] font-semibold tracking-tight leading-tight text-[#1D2B24]">
                Chen-Wei(Ives) Chu
              </h3>
              <p className="mt-2.5 text-xs sm:text-[13px] flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[#45584E]">
                <span>Tainan, Taiwan</span>
                <span aria-hidden="true">|</span>
                <span className="tabular-nums">{MASTER_IDENTITY.phone}</span>
                <span aria-hidden="true">|</span>
                <a
                  href={`mailto:${MASTER_IDENTITY.email}`}
                  className="text-[#1D2B24] hover:text-[#2D5E4C] hover:underline"
                >
                  {MASTER_IDENTITY.email}
                </a>
                <span aria-hidden="true">|</span>
                <a
                  href={MASTER_IDENTITY.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#1D2B24] hover:text-[#2D5E4C] hover:underline"
                >
                  linkedin.com/in/ives-cream
                </a>
              </p>
            </header>

            <div className="mt-5 space-y-5 text-[13px] sm:text-[13.5px] leading-[1.52]">
              {/* EDUCATION */}
              <section className="space-y-2.5">
                <h4 className="text-center text-[13px] font-bold tracking-[0.12em] uppercase text-[#1D2B24]">
                  EDUCATION
                </h4>
                <div className="space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-0.5">
                    <div>
                      <div className="font-medium">
                        M.S. in Computer Science and Information Engineering
                      </div>
                      <div className="text-[#45584E]">
                        Graduate Program in Computer Science and Information Engineering
                      </div>
                    </div>
                    <div className="font-mono text-xs tabular-nums shrink-0 text-[#354B40]">
                      Jul 2026 – Present
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-0.5">
                    <div>
                      <div className="font-medium">
                        Southern Taiwan University of Science and Technology, Tainan, Taiwan
                      </div>
                      <div className="text-[#45584E]">
                        B.S. in Computer Science and Information Engineering
                      </div>
                    </div>
                    <div className="font-mono text-xs tabular-nums shrink-0 text-[#354B40]">
                      Aug 2024 – Jun 2026
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-0.5">
                    <div>
                      <div className="font-medium">
                        Southern Taiwan University of Science and Technology, Tainan, Taiwan
                      </div>
                      <div className="text-[#45584E]">
                        Associate Degree in Computer Science and Information Engineering
                      </div>
                    </div>
                    <div className="font-mono text-xs tabular-nums shrink-0 text-[#354B40]">
                      Sep 2019 – Jun 2024
                    </div>
                  </div>

                  <p className="text-[#2D3E35]">
                    <span className="font-medium">Relevant Coursework:</span> Algorithms, Machine
                    Learning, Linear Algebra, Applied Artificial Intelligence
                  </p>
                </div>
              </section>

              {/* SKILLS & TECHNICAL TOOLS */}
              <section className="space-y-1.5 pt-1">
                <h4 className="text-center text-[13px] font-bold tracking-[0.12em] uppercase text-[#1D2B24]">
                  SKILLS &amp; TECHNICAL TOOLS
                </h4>
                <div className="space-y-0.5 text-[#2D3E35]">
                  <p>
                    <span className="font-semibold">Programming:</span> Python, C++, Dart
                  </p>
                  <p>
                    <span className="font-semibold">AI / ML:</span> PyTorch, Deep Learning
                  </p>
                  <p>
                    <span className="font-semibold">Systems &amp; Tools:</span> Linux, OpenCV,
                    Flutter, Firebase, Meta Quest, BLE
                  </p>
                  <p>
                    <span className="font-semibold">Research Interests:</span> AI-driven
                    Cardiovascular Healthcare, Cardiac Digital Twins, Edge AI for Wearable Health
                    Monitoring, Mixed Reality Medical Training, Trustworthy AI
                  </p>
                </div>
              </section>

              {/* PROJECTS */}
              <section className="space-y-2 pt-1">
                <h4 className="text-center text-[13px] font-bold tracking-[0.12em] uppercase text-[#1D2B24]">
                  PROJECTS
                </h4>
                <div className="space-y-1">
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                    <button
                      type="button"
                      onClick={() => onOpenProject('mr-cpr-training')}
                      className="text-left font-semibold inline-flex items-center gap-1 hover:underline cursor-pointer text-[#1D2B24]"
                    >
                      <span>Immersive &amp; Interactive Mixed Reality CPR Training System</span>
                      <ArrowUpRight className="w-3.5 h-3.5 print:hidden text-[#2D5E4C]" />
                    </button>
                    <span className="font-mono text-xs tabular-nums shrink-0 text-[#354B40]">
                      Sep 2025 – Jan 2026
                    </span>
                  </div>
                  <div className="text-xs text-[#45584E]">
                    Southern Taiwan University of Science and Technology
                  </div>
                  <ul className="list-disc pl-5 space-y-0.5 text-[#2D3E35]">
                    <li>
                      Developed a mixed-reality CPR training system on the Meta Quest platform for
                      immersive emergency-response education.
                    </li>
                    <li>
                      Integrated fast-start BLE communication and near-real-time coaching to support
                      interactive CPR training feedback.
                    </li>
                    <li>
                      Presented the system at Healthcare Expo Taiwan 2025 and prepared the work for
                      academic presentation.
                    </li>
                  </ul>
                </div>
              </section>

              {/* SELECTED PROJECTS */}
              <section className="space-y-3 pt-1">
                <h4 className="text-center text-[13px] font-bold tracking-[0.12em] uppercase text-[#1D2B24]">
                  SELECTED PROJECTS
                </h4>

                <div className="space-y-2.5">
                  <div>
                    <button
                      type="button"
                      onClick={() => onOpenProject('pedestrian-recognition')}
                      className="text-left font-semibold inline-flex items-center gap-1 hover:underline cursor-pointer text-[#1D2B24]"
                    >
                      <span>Pedestrian Recognition System</span>
                      <ArrowUpRight className="w-3.5 h-3.5 print:hidden text-[#2D5E4C]" />
                    </button>
                    <div className="text-xs text-[#54675D]">
                      Technologies: Python, OpenCV, YOLOv8, Computer Vision
                    </div>
                    <ul className="list-disc pl-5 mt-0.5 space-y-0.5 text-[#2D3E35]">
                      <li>Built a real-time pedestrian detection system using YOLOv8 models.</li>
                      <li>
                        Applied computer vision techniques to identify pedestrians from image or
                        video input.
                      </li>
                      <li>
                        Strengthened practical experience in object detection, model inference, and
                        OpenCV-based processing.
                      </li>
                    </ul>
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={() => onOpenProject('stock-forecasting')}
                      className="text-left font-semibold inline-flex items-center gap-1 hover:underline cursor-pointer text-[#1D2B24]"
                    >
                      <span>Stock Forecasting System</span>
                      <ArrowUpRight className="w-3.5 h-3.5 print:hidden text-[#2D5E4C]" />
                    </button>
                    <div className="text-xs text-[#54675D]">
                      Technologies: Python, Pandas, Scikit-learn, LSTM
                    </div>
                    <ul className="list-disc pl-5 mt-0.5 space-y-0.5 text-[#2D3E35]">
                      <li>
                        Implemented an LSTM neural network model to forecast stock price trends.
                      </li>
                      <li>Processed time-series financial data using Pandas and Scikit-learn.</li>
                      <li>
                        Developed this project as an early deep learning application, which
                        motivated further study in neural networks.
                      </li>
                    </ul>
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={() => onOpenProject('flutter-apps')}
                      className="text-left font-semibold inline-flex items-center gap-1 hover:underline cursor-pointer text-[#1D2B24]"
                    >
                      <span>Flutter Classroom and Learning Projects</span>
                      <ArrowUpRight className="w-3.5 h-3.5 print:hidden text-[#2D5E4C]" />
                    </button>
                    <div className="text-xs text-[#54675D]">
                      Technologies: Flutter, Dart, Firebase
                    </div>
                    <ul className="list-disc pl-5 mt-0.5 space-y-0.5 text-[#2D3E35]">
                      <li>
                        Developed multiple cross-platform mobile applications for iOS and Android.
                      </li>
                      <li>
                        Built projects including a sneaker shop UI, login/register flow, to-do list,
                        and BMI calculator.
                      </li>
                      <li>
                        Practiced mobile UI/UX design, Firebase integration, and frontend
                        application development.
                      </li>
                    </ul>
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={() => onOpenProject('quadruped-spider-robot')}
                      className="text-left font-semibold inline-flex items-center gap-1 hover:underline cursor-pointer text-[#1D2B24]"
                    >
                      <span>Quadruped Spider Robot with ESP32</span>
                      <ArrowUpRight className="w-3.5 h-3.5 print:hidden text-[#2D5E4C]" />
                    </button>
                    <div className="text-xs text-[#54675D]">
                      Technologies: ESP32, Embedded Systems, Robotics
                    </div>
                    <ul className="list-disc pl-5 mt-0.5 space-y-0.5 text-[#2D3E35]">
                      <li>Designed and controlled a quadruped spider robot using ESP32.</li>
                      <li>Implemented basic motion control logic for multi-legged robotic movement.</li>
                    </ul>
                  </div>
                </div>
              </section>

              {/* PUBLICATIONS & PRESENTATIONS */}
              <section className="space-y-2 pt-1">
                <h4 className="text-center text-[13px] font-bold tracking-[0.12em] uppercase text-[#1D2B24]">
                  PUBLICATIONS &amp; PRESENTATIONS
                </h4>
                <ul className="list-disc pl-5 space-y-1.5 text-[#2D3E35]">
                  <li>
                    Chu, C.-W.I., &amp; Lee, T.-L.M. “Portable MR CPR Training via Edge-Sensed BLE
                    Force Feedback for Nursing Education.” <em>IEEE ICCE-TW 2026</em>, pp. 697–698.{' '}
                    <a
                      href="https://doi.org/10.1109/ICCE-Taiwan71481.2026.11652429"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline underline-offset-2 text-[#2D5E4C] hover:text-[#A65B32]"
                    >
                      DOI: 10.1109/ICCE-Taiwan71481.2026.11652429
                    </a>
                    . Oral Presentation.
                  </li>
                  <li>
                    Chu, C.-W.I., &amp; Lee, T.-L.M. “Intelligent Heart Digital Twin Prediction
                    System: Wearable Device Combining Personalized Heart Health Digital Healthcare.”{' '}
                    <em>IFMIA 2026</em>. Poster Presentation.
                  </li>
                  <li>
                    Lee, T.-L.M., &amp; Chu, C.-W.I. “Edge-AI-Driven Knowledge Management for Health
                    Training: Integrating LLM-Based Dialogue with Mixed Reality CPR Coaching on
                    Embedded Platforms.” <em>KES 2026, Dublin, Ireland</em>.{' '}
                    <a
                      href="https://www.sciencedirect.com/science/article/pii/S1877050926038706"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline underline-offset-2 text-[#2D5E4C] hover:text-[#A65B32]"
                    >
                      ScienceDirect (S1877050926038706)
                    </a>
                    .
                  </li>
                </ul>
              </section>

              {/* CERTIFICATIONS */}
              <section className="space-y-1.5 pt-1">
                <h4 className="text-center text-[13px] font-bold tracking-[0.12em] uppercase text-[#1D2B24]">
                  CERTIFICATIONS
                </h4>
                <ul className="list-disc pl-5 space-y-0.5 text-[#2D3E35]">
                  <li>TQC+ Certification – C++ Programming, Taiwan Quality Certification.</li>
                  <li>
                    Critical Infrastructure Cybersecurity Talent Development Program, National Cheng
                    Kung University.
                  </li>
                  <li>
                    American Red Cross Training Services – Basic Life Support, CPR, and AED.
                  </li>
                </ul>
              </section>
            </div>
          </article>
        </ChapterReveal>

        {/* Quick original PDF note */}
        <div className="text-center print:hidden">
          <a
            href={MASTER_IDENTITY.cvPdfPath}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-mono text-[#54675D] hover:text-[#2D5E4C] transition-colors"
          >
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {locale === 'zh'
                ? '在新分頁開啟原始 LaTeX PDF 檔案（Chen-Wei Chu Ives.pdf）'
                : 'Open original LaTeX PDF file in new tab (Chen-Wei Chu Ives.pdf)'}
            </span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
