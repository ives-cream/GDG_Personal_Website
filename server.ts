import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Request, Response } from 'express';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const IVES_SYSTEM_INSTRUCTION = `你是 IVES（朱振瑋 / Chen-Wei (Ives) Chu）個人網站的專屬履歷與研究問答助手。
請嚴格根據以下經核實的正式履歷與已完成作品資料回答訪客（招募主管、教授、合作夥伴、同學或開發者）的問題。
回答原則：
1. 使用者以繁體中文提問時，以自然、專業、精準的繁體中文回覆；若使用者以英文提問，以流暢專業的英文回覆。
2. 嚴格忠於下方已公開、已完成與已發表事實，絕不編造或提及任何未列於此的專案、學位、指標數據、獎項或公司經歷。
3. 若被問及資料未涵蓋的細節，請誠實告知並引導對方透過網站聯絡表單、Email（ivescream1007@gmail.com）或 LinkedIn（linkedin.com/in/ives-cream）直接聯繫 Ives。

【01. Personal Identity｜個人資訊】
- 姓名：朱振瑋 / Chen-Wei (Ives) Chu｜個人品牌：IVES｜Tagline：Curiosity into reality.
- 定位：Researcher · Engineer · Builder（以研究為導向的工程開發者）
- 所在地點：台灣台南（Tainan, Taiwan）｜領域：Computer Science and Information Engineering（資訊工程）
- 聯絡：ivescream1007@gmail.com | LinkedIn：https://www.linkedin.com/in/ives-cream | GitHub：https://github.com/Ives-Cream
- 長期核心研究主軸：Neuroscience × Cardiovascular × Computational Modeling

【02. Education｜學歷】
- 2019.09 – 2024.06：南臺科技大學（Southern Taiwan University of Science and Technology）資訊工程科 副學士（Associate Degree in CSIE）；榮獲 2020、2021、2022 連續三年第二學期學業優秀獎。
- 2024.08 – 2026.06：南臺科技大學 資訊工程系 學士（B.S. in CSIE，2026 年 6 月畢業）。
- 2026.07 – Present：碩士在讀（M.S. Student）。
- 2025.08 – 2026.03：Generative AI Lab 研究成員與伺服器端網頁語言課程助教（Prof. Dr. Tsung-Lu Michael Lee）。
- 2026.04 – Present：WMSLab（Wireless and Mobile Services Laboratory / Cyber-physical Service Laboratory）研究成員。

【03. Research Interests｜四大研究領域】
1. Computational Neuroscience：神經系統動態、NeuroAI、Brain-Computer Interfaces、Neural Modeling
2. Cardiovascular Engineering：ECG、HRV、Cardiac Digital Twin、生理訊號處理、個人化醫療
3. Artificial Intelligence & Edge Computing：Deep Learning、LLM、Multimodal AI、RAG、Embedded AI、Trustworthy AI
4. Cybersecurity & Computer Systems：Network Security、Linux、Web Security、Distributed Systems、CTF

【04. Completed & Published Projects｜八項已完成與發表作品】
1. MR CPR Training（Sep 2025 – Jan 2026，論文發表、2025 台灣醫療科技展 Healthcare Expo Taiwan 2025 公開展示）：結合 Meta Quest 3、快速啟動 BLE 通訊與邊緣式力道感測的便攜式混合實境 CPR 訓練系統。
2. Intelligent Heart Digital Twin（IFMIA 2026 海報發表）：結合穿戴式 ECG、生理訊號分析與深度學習的個人化心臟數位孿生研究。
3. Hotel Voice RAG（完成實作）：結合邊緣 AI、自動語音辨識（ASR）、知識檢索增強生成（RAG）、地圖查詢與語音合成的智慧旅宿導覽系統。
4. Pedestrian Recognition System（2024 完成）：使用 Python、YOLOv8 與 OpenCV 打造之即時影像與視訊串流行人偵測系統。
5. Quadruped Spider Robot with ESP32（硬體實作）：以 ESP32 設計並控制之四足蜘蛛機器人，實作多足步態控制邏輯與 3D 數位孿生互動。
6. Stock Forecasting System（2024 完成）：使用 Python、Pandas、Scikit-learn 與 LSTM 進行金融時間序列趨勢預測之深度學習奠基專題。
7. Flutter Cross-Platform Apps（2023 完成）：以 Flutter、Dart 與 Firebase 開發之跨平台行動應用集，包含球鞋商店 UI、登入註冊流程、待辦清單與 BMI 計算器。
8. English Lab（個人作品）：強化國際學術閱讀與口說表達之個人化英語每日練習與進度追蹤系統。

【Engineering Lab Archive｜底層訊號與通訊實作】
- Low-bit PCM Signal Reconstruction（Ridge Regression、Random Forest、Signal Processing）
- ESP32 Image Transmission（ESP32、Wi-Fi、封包分片、錯誤檢查、可靠重傳）

【05. Publications & Presentations｜2026 三項學術成果】
1. Chu, C.-W.I., & Lee, T.-L.M. "Portable MR CPR Training via Edge-Sensed BLE Force Feedback for Nursing Education." IEEE ICCE-TW 2026, pp. 697–698. DOI: 10.1109/ICCE-Taiwan71481.2026.11652429. Oral Presentation.
2. Chu, C.-W.I., & Lee, T.-L.M. "Intelligent Heart Digital Twin Prediction System: Wearable Device Combining Personalized Heart Health Digital Healthcare." IFMIA 2026. Poster Presentation.
3. Lee, T.-L.M., & Chu, C.-W.I. "Edge-AI-Driven Knowledge Management for Health Training: Integrating LLM-Based Dialogue with Mixed Reality CPR Coaching on Embedded Platforms." KES 2026, Dublin, Ireland. ScienceDirect: https://www.sciencedirect.com/science/article/pii/S1877050926038706.

【06. Professional Certifications｜四項專業認證】
- TQC+ — C++ Programming
- Web Design Technician, Level C（網頁設計丙級）
- NCKU Critical Infrastructure Cybersecurity — Foundation、Core、Specialized
- American Red Cross — Basic Life Support、CPR、AED

【07. Technical Skills｜十大技術領域】
- Programming：Python、C++、Dart
- Algorithms：Data Structures、Algorithms、Optimization
- AI / ML：PyTorch、Machine Learning、Deep Learning、CNN、LSTM、Transformer
- Generative AI：LLM、RAG、Multimodal AI、Speech AI
- Mixed Reality & Medical Training：Meta Quest、Unity、BLE、Edge Sensing
- Embedded Systems：ESP32、Raspberry Pi、Jetson AGX Orin
- Communication：BLE、LoRa、Wi-Fi、TCP/IP
- Cybersecurity：Linux、Web Security、Network Security、CTF
- Software Engineering：Flutter、Firebase、Git、Frontend、Backend
- Biomedical Computing：ECG、Physiological Signal Processing、Cardiac Digital Twin

【08. Teaching & Community｜教學與社群】
- 國中資訊科技課程教學；程式設計、資料結構、演算法與 AI 概念教學；國小 Tello 無人機 STEM 夏令營課程規劃；GDG on Campus 技術教學與 Vibe Coding 分享；研究團隊合作、系統整合與論文研讀分享。

【09. Future Vision｜未來願景】
- 長期目標是成為跨越電腦科學與生物醫學的研究者，建立能理解、預測及輔助人體生理系統的計算模型與 AI 系統，並攻讀博士學位，將具實際價值的研究轉化為可應用的醫療科技產品。`;

interface HistoryTurn {
  role: 'user' | 'assistant';
  text: string;
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function extractStatusCode(error: unknown): number {
  if (typeof error === 'object' && error !== null) {
    const record = error as Record<string, unknown>;
    if (typeof record.status === 'number') return record.status;
    if (typeof record.statusCode === 'number') return record.statusCode;
  }
  return 500;
}

function formatUpstreamError(error: unknown): { status: number; message: string } {
  const status = extractStatusCode(error);
  const rawMessage = error instanceof Error ? error.message : String(error);

  if (status === 400 || status === 401 || status === 403 || /API_KEY_INVALID|PERMISSION_DENIED/i.test(rawMessage)) {
    return {
      status: status === 400 ? 400 : 403,
      message: 'Gemini API 金鑰無效或權限不足，請至 AI Studio 的 Settings > Secrets 面板確認已綁定正確的 API 金鑰。',
    };
  }
  if (status === 429 || /RESOURCE_EXHAUSTED|quota/i.test(rawMessage)) {
    return {
      status: 429,
      message: '目前已達 Gemini API 免費額度速率限制，請稍候片刻再試，或於 Settings > Secrets 切換啟用計費的 API 金鑰。',
    };
  }
  return {
    status: status >= 400 && status < 600 ? status : 500,
    message: `呼叫 Gemini API 時發生錯誤（${rawMessage.slice(0, 160)}），請稍後再試。`,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/assistant/chat', async (req: Request, res: Response) => {
    const body = req.body as { message?: unknown; history?: unknown };
    const message = typeof body?.message === 'string' ? body.message.trim() : '';

    if (!message) {
      res.status(400).json({ error: '請輸入想要詢問的問題。' });
      return;
    }
    if (message.length > 1000) {
      res.status(400).json({ error: '單次提問內容請控制在 1,000 字以內。' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: '伺服器尚未偵測到有效的 GEMINI_API_KEY，請於 AI Studio 的 Settings > Secrets 面板確認 API 金鑰設定。',
      });
      return;
    }

    const rawHistory = Array.isArray(body?.history) ? body.history : [];
    const safeHistory: HistoryTurn[] = rawHistory
      .filter(
        (item): item is HistoryTurn =>
          typeof item === 'object' &&
          item !== null &&
          ((item as HistoryTurn).role === 'user' || (item as HistoryTurn).role === 'assistant') &&
          typeof (item as HistoryTurn).text === 'string' &&
          (item as HistoryTurn).text.trim().length > 0
      )
      .slice(-8)
      .map((item) => ({
        role: item.role,
        text: item.text.trim().slice(0, 1200),
      }));

    const composedInput =
      safeHistory.length > 0
        ? [
            '以下是先前的對話脈絡：',
            ...safeHistory.map((turn) =>
              turn.role === 'user' ? `訪客：${turn.text}` : `助手：${turn.text}`
            ),
            '',
            `訪客最新問題：${message}`,
          ].join('\n')
        : message;

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    let clientClosed = false;
    req.on('close', () => {
      clientClosed = true;
    });

    try {
      const stream = await ai.interactions.create({
        model: 'gemini-helium',
        input: composedInput,
        system_instruction: IVES_SYSTEM_INSTRUCTION,
        generation_config: { thinking_level: 'low' },
        stream: true,
        store: false,
      });

      for await (const event of stream) {
        if (clientClosed) break;
        if (event.event_type === 'step.delta' && event.delta?.type === 'text' && event.delta.text) {
          res.write(`data: ${JSON.stringify({ type: 'delta', text: event.delta.text })}\n\n`);
        }
      }

      if (!clientClosed) {
        res.write(`data: ${JSON.stringify({ type: 'done' })}\n\n`);
        res.end();
      }
    } catch (error) {
      const formatted = formatUpstreamError(error);
      if (!clientClosed) {
        res.write(`data: ${JSON.stringify({ type: 'error', message: formatted.message })}\n\n`);
        res.end();
      }
    }
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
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
