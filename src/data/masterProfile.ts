export type Locale = 'zh' | 'en';
export type LabFocus = 'overview' | 'cardiac' | 'console' | 'spatial';
export type ProjectFilter = 'all' | 'biomedical' | 'spatial-xr' | 'ai-systems';

export interface BilingualText {
  zh: string;
  en: string;
}

export interface ResearchDomain {
  id: string;
  index: string;
  title: string;
  zhTitle: string;
  labFocus: LabFocus;
  coreAxis?: boolean;
  keywords: string[];
  description: BilingualText;
}

export interface SelectedProject {
  id: string;
  name: string;
  zhSubtitle: string;
  enSubtitle: string;
  category: Exclude<ProjectFilter, 'all'>;
  status: BilingualText;
  stageKind: 'published' | 'accepted' | 'completed';
  labFocus: LabFocus;
  featured?: boolean;
  summary: BilingualText;
  motivation: BilingualText;
  architecture: BilingualText;
  technologies: string[];
  deliverables: BilingualText[];
  referenceLink?: {
    label: BilingualText;
    href: string;
  };
  secondaryReferenceLink?: {
    label: BilingualText;
    href: string;
  };
}

export interface EarlierProject {
  name: string;
  zhDescription: string;
  enDescription: string;
  technologies: string[];
}

export interface PublicationItem {
  id: string;
  year: string;
  title: string;
  venue: string;
  outcome: BilingualText;
  doi?: string;
  doiUrl?: string;
  linkLabel?: string;
  linkUrl?: string;
  note: BilingualText;
}

export interface EducationItem {
  period: string;
  school: BilingualText;
  degree: BilingualText;
  highlights?: BilingualText;
}

export interface SkillGroup {
  domain: string;
  zhDomain: string;
  skills: string[];
}

export interface CertificationItem {
  title: string;
  issuer: BilingualText;
  detail: BilingualText;
}

export interface TeachingItem {
  index: string;
  title: BilingualText;
  detail: BilingualText;
}

export const MASTER_IDENTITY = {
  brand: 'IVES',
  englishName: 'Chen-Wei (Ives) Chu',
  chineseName: '朱振瑋',
  tagline: 'Curiosity into reality.',
  identity: 'Researcher · Engineer · Builder',
  location: { zh: '台灣台南', en: 'Tainan, Taiwan' },
  field: {
    zh: '資訊工程系（CSIE）',
    en: 'Computer Science & Information Engineering',
  },
  coreAxis: 'Neuroscience × Cardiovascular × Computational Modeling',
  email: 'ivescream1007@gmail.com',
  phone: '0909321186',
  linkedin: 'https://www.linkedin.com/in/ives-cream',
  github: 'https://github.com/Ives-Cream',
  cvPdfPath: `${import.meta.env.BASE_URL}assets/aistudio/Chen-Wei_Chu_Ives_18a58dc2.pdf?v=2`,
  intro: {
    zh: '我是 Ives（朱振瑋），一位以研究為導向的工程開發者，專注於人工智慧、生醫工程與數位孿生技術的交集。我對透過計算建模理解複雜的人體生理系統充滿好奇，並希望將研究成果轉化為能解決真實問題的技術。',
    en: 'I’m Ives, a research-oriented engineer exploring the intersection of artificial intelligence, biomedical engineering, and digital twin technologies. I’m particularly interested in understanding complex human physiological systems through computational modeling and transforming research into meaningful technological solutions.',
  },
  futureVision: {
    zh: '我的長期目標是成為一位跨越電腦科學與生物醫學的研究者，建立能夠理解、預測及輔助人體生理系統的計算模型與人工智慧系統。未來希望進一步攻讀博士學位，並將具有實際價值的研究成果轉化為可應用的醫療科技產品。',
    en: 'My long-term goal is to become a researcher bridging computer science and biomedical science—building computational models and AI systems capable of understanding, predicting, and supporting human physiological systems, while pursuing a PhD to translate meaningful research into real-world medical technologies.',
  },
  aboutStory: {
    zh: '從對程式設計的廣泛好奇起步，在接觸深度學習與生醫訊號建模後找到全心投入的研究方向。過往五年校隊棒球的訓練，也讓我養成把每一次實驗挫敗視為成長迭代的紀律，持續在演算法基礎、跨領域實作與學術發表之間穩步推進。',
    en: 'Starting from a broad curiosity in programming, I discovered my calling at the intersection of deep learning and physiological modeling. Five years on the school baseball team instilled the resilience to treat iterative setbacks as essential steps toward meaningful breakthroughs.',
  },
};

export const HERO_FACTS: { value: BilingualText; label: BilingualText }[] = [
  {
    value: { zh: '3 篇國際論文', en: '3 Papers (2026)' },
    label: {
      zh: 'IEEE ICCE-TW 口頭發表、IFMIA 海報發表與 KES Dublin 刊登',
      en: 'IEEE ICCE-TW Oral, IFMIA Poster & KES Dublin Published',
    },
  },
  {
    value: { zh: '8 項完成作品', en: '8 Completed Works' },
    label: {
      zh: '涵蓋混合實境 CPR、心臟數位孿生、邊緣 AI、電腦視覺與四足機器人',
      en: 'Spanning MR CPR, Cardiac Digital Twin, Edge AI, Computer Vision & Robotics',
    },
  },
  {
    value: { zh: '4 大研究主軸', en: '4 Research Areas' },
    label: {
      zh: '以 Neuroscience × Cardiovascular × Computational Modeling 為核心',
      en: 'Anchored in Neuroscience × Cardiovascular × Computational Modeling',
    },
  },
  {
    value: { zh: '4 項專業認證', en: '4 Certifications' },
    label: {
      zh: '紅十字會 BLS/CPR/AED、成大關鍵基礎設施資安、TQC+ C++ 與網頁丙級',
      en: 'Red Cross BLS/CPR/AED, NCKU Cybersecurity, TQC+ C++ & Web Design',
    },
  },
];

export const RESEARCH_DOMAINS: ResearchDomain[] = [
  {
    id: 'neuroscience',
    index: '01.',
    title: 'Computational Neuroscience',
    zhTitle: '計算神經科學',
    labFocus: 'console',
    coreAxis: true,
    keywords: ['神經系統動態', 'NeuroAI', 'Brain-Computer Interfaces', 'Neural Modeling'],
    description: {
      zh: '探索神經系統動態與計算表徵，研究大腦訊號建模、腦機介面（BCI）與具生物啟發性的人工智慧架構。',
      en: 'Investigating neural system dynamics, NeuroAI, brain-computer interfaces, and computational neural modeling.',
    },
  },
  {
    id: 'cardiovascular',
    index: '02.',
    title: 'Cardiovascular Engineering',
    zhTitle: '心血管工程',
    labFocus: 'cardiac',
    coreAxis: true,
    keywords: ['ECG', 'HRV', 'Cardiac Digital Twin', '生理訊號處理', '個人化醫療'],
    description: {
      zh: '結合心電圖（ECG）、心率變異度（HRV）與生理訊號處理，建構可追蹤與預測個人心血管狀態的心臟數位孿生系統。',
      en: 'Combining ECG, HRV, and physiological signal processing to build personalized cardiac digital twins for preventative healthcare.',
    },
  },
  {
    id: 'ai-edge',
    index: '03.',
    title: 'Artificial Intelligence & Edge Computing',
    zhTitle: '人工智慧與邊緣運算',
    labFocus: 'console',
    keywords: ['Deep Learning', 'LLM', 'Multimodal AI', 'RAG', 'Embedded AI', 'Trustworthy AI'],
    description: {
      zh: '涵蓋深度學習、大型語言模型、多模態檢索增強生成（RAG）以及在嵌入式與邊緣硬體上部署可信任 AI 系統。',
      en: 'Building deep learning, LLM, multimodal RAG, and trustworthy AI systems deployed directly onto embedded and edge platforms.',
    },
  },
  {
    id: 'cybersecurity',
    index: '04.',
    title: 'Cybersecurity & Computer Systems',
    zhTitle: '資訊安全與電腦系統',
    labFocus: 'overview',
    keywords: ['Network Security', 'Linux', 'Web Security', 'Distributed Systems', 'CTF'],
    description: {
      zh: '扎根 Linux、網路與網頁安全、分散式系統與關鍵基礎設施防護，為生醫與 AI 系統提供穩健可靠的底層安全支撐。',
      en: 'Grounding research systems in Linux, network and web security, distributed architectures, and critical infrastructure defense.',
    },
  },
];

export const SELECTED_PROJECTS: SelectedProject[] = [
  {
    id: 'mr-cpr-training',
    name: 'MR CPR Training',
    zhSubtitle: '結合 Meta Quest 3、快速啟動 BLE 與邊緣力道感測的便攜式混合實境 CPR 訓練系統',
    enSubtitle: 'Portable mixed reality CPR training system with Meta Quest 3, fast-start BLE, and edge force sensing',
    category: 'biomedical',
    status: { zh: '論文發表・醫療科技展', en: 'Published & Exhibited' },
    stageKind: 'published',
    labFocus: 'spatial',
    featured: true,
    summary: {
      zh: '於 2025 年 9 月至 2026 年 1 月主導開發之沉浸式混合實境急救訓練平台，整合快速啟動 BLE 通訊與近即時指導回饋，並於台灣醫療科技展（Healthcare Expo Taiwan 2025）公開展出。',
      en: 'Developed Sep 2025 – Jan 2026 on Meta Quest for immersive emergency-response education, integrating fast-start BLE and near-real-time coaching—presented at Healthcare Expo Taiwan 2025.',
    },
    motivation: {
      zh: '結合自身美國紅十字會 BLS / CPR / AED 訓練經驗，解決傳統急救練習缺乏即時量化回饋與高昂訓練設備門檻的痛點。',
      en: 'Inspired by American Red Cross BLS/CPR/AED training, addressing the lack of accessible real-time force and cadence feedback during hands-on resuscitation drills.',
    },
    architecture: {
      zh: '由邊緣端嵌入式模組擷取按壓深度與頻率訊號，經快速啟動 BLE 即時傳輸至 Meta Quest 3 的 Unity 混合實境儀表板，並延伸結合嵌入式 LLM 對話指導（KES 2026 Dublin，刊登於 ScienceDirect）。',
      en: 'Edge force sensors stream compression telemetry via fast-start BLE to a Unity Meta Quest spatial HUD, extended further with embedded LLM-based dialogue coaching (KES 2026, published on ScienceDirect).',
    },
    technologies: ['Meta Quest 3', 'Unity', 'BLE', 'Edge Sensing', 'Raspberry Pi', 'LLM Coaching'],
    deliverables: [
      { zh: 'IEEE ICCE-TW 2026 口頭論文發表（pp. 697–698，具正式 DOI）', en: 'IEEE ICCE-TW 2026 Oral Presentation (pp. 697–698, Published DOI)' },
      { zh: 'KES 2026（Dublin, Ireland）嵌入式 LLM × MR CPR 論文刊登於 ScienceDirect', en: 'KES 2026 (Dublin, Ireland) Edge-AI MR Coaching Paper Published on ScienceDirect' },
      { zh: '台灣醫療科技展（Healthcare Expo Taiwan 2025）現場展示', en: 'Presented live at Healthcare Expo Taiwan 2025' },
    ],
    referenceLink: {
      label: { zh: '查看 IEEE ICCE-TW 2026 DOI', en: 'View IEEE ICCE-TW 2026 DOI' },
      href: 'https://doi.org/10.1109/ICCE-Taiwan71481.2026.11652429',
    },
    secondaryReferenceLink: {
      label: { zh: '查看 KES 2026（ScienceDirect）', en: 'View KES 2026 (ScienceDirect)' },
      href: 'https://www.sciencedirect.com/science/article/pii/S1877050926038706',
    },
  },
  {
    id: 'intelligent-heart-digital-twin',
    name: 'Intelligent Heart Digital Twin',
    zhSubtitle: '結合 ECG、生理訊號分析與 AI 的個人化心臟數位孿生研究',
    enSubtitle: 'Personalized cardiac digital twin combining ECG, physiological signal analysis, and AI',
    category: 'biomedical',
    status: { zh: '研究・海報發表', en: 'Published Poster' },
    stageKind: 'published',
    labFocus: 'cardiac',
    featured: true,
    summary: {
      zh: '整合穿戴式裝置心電圖（ECG）與生理訊號特徵分析，透過深度學習模型預測個人化心血管健康風險，建構智慧心臟數位孿生架構。',
      en: 'Integrates wearable ECG and physiological signal analysis with deep learning models to assess individualized cardiovascular health risk as a cardiac digital twin.',
    },
    motivation: {
      zh: '希望讓心臟健康照護從被動就醫轉向持續、個人化的計算建模與風險預警，縮短深度學習模型與臨床可信應用之間的距離。',
      en: 'Shifting cardiac healthcare from episodic clinical visits toward continuous, individualized computational modeling and trustworthy early risk assessment.',
    },
    architecture: {
      zh: '串聯穿戴式裝置生理訊號前處理、HRV 與波形特徵抽取以及深度學習風險推論層，形成個人化數位映射基礎。',
      en: 'Links wearable ECG preprocessing and HRV feature extraction to deep neural risk inference as a personalized cardiac digital twin pipeline.',
    },
    technologies: ['ECG', 'HRV', 'Deep Learning', 'Python', 'PyTorch', 'Cardiac Digital Twin'],
    deliverables: [
      { zh: 'IFMIA 2026 國際研討會海報發表（Poster Presentation）', en: 'IFMIA 2026 Poster Presentation' },
      { zh: '穿戴式個人化心臟健康預測研究架構', en: 'Wearable personalized cardiac risk prediction architecture' },
    ],
    referenceLink: {
      label: { zh: '檢視新版正式履歷 (PDF)', en: 'View Latest CV (PDF)' },
      href: `${import.meta.env.BASE_URL}assets/aistudio/Chen-Wei_Chu_Ives_18a58dc2.pdf?v=2`,
    },
  },
  {
    id: 'hotel-voice-rag',
    name: 'Hotel Voice RAG',
    zhSubtitle: '結合邊緣 AI、語音辨識、知識檢索、地圖與語音生成的智慧旅宿系統',
    enSubtitle: 'Edge-AI hospitality assistant uniting ASR, knowledge RAG, map grounding, and speech synthesis',
    category: 'ai-systems',
    status: { zh: '系統實作', en: 'Completed Build' },
    stageKind: 'completed',
    labFocus: 'console',
    summary: {
      zh: '打造端到端語音互動旅宿導覽系統，整合邊緣 AI 推論、自動語音辨識（ASR）、旅宿知識庫檢索增強生成（RAG）、地理資訊查詢與自然語音合成。',
      en: 'An end-to-end voice hospitality assistant combining edge AI inference, speech recognition, domain knowledge RAG, map lookup, and natural speech generation.',
    },
    motivation: {
      zh: '驗證多模態語音與 RAG 管線在真實服務場域中的低延遲互動體驗，並兼顧本地知識準確性與邊緣部署可行性。',
      en: 'Validating low-latency multimodal speech and RAG pipelines in real hospitality scenarios while ensuring grounded local responses on edge hardware.',
    },
    architecture: {
      zh: '語音輸入經 ASR 轉寫後進入向量檢索與地圖工具調用層，結合大型語言模型生成結構化答覆，再由 TTS 輸出自然語音。',
      en: 'Streams audio through ASR into a knowledge retrieval and map-tool orchestration layer, generating grounded LLM responses synthesized back to speech.',
    },
    technologies: ['Edge AI', 'LLM', 'RAG', 'Speech AI', 'Multimodal AI', 'Maps Integration'],
    deliverables: [
      { zh: '語音辨識至語音生成的完整 RAG 對話管線', en: 'End-to-end ASR → RAG → TTS conversational pipeline' },
      { zh: '旅宿知識檢索與地點導覽整合介面', en: 'Hospitality knowledge base & map-grounded guidance workflow' },
    ],
  },
  {
    id: 'pedestrian-recognition',
    name: 'Pedestrian Recognition System',
    zhSubtitle: '以 YOLOv8 與 OpenCV 打造之即時影像與視訊串流行人偵測系統',
    enSubtitle: 'Real-time pedestrian detection pipeline built with YOLOv8 and OpenCV',
    category: 'ai-systems',
    status: { zh: '完成實作・2024', en: 'Completed · 2024' },
    stageKind: 'completed',
    labFocus: 'console',
    summary: {
      zh: '運用 YOLOv8 深度學習物件偵測模型與 OpenCV 影像前處理管線，針對靜態影像與即時視訊串流進行精準行人辨識與邊界框追蹤。',
      en: 'Built a real-time pedestrian detection system using YOLOv8 models and OpenCV to identify pedestrians reliably across image and live video streams.',
    },
    motivation: {
      zh: '透過實戰部署電腦視覺推論流程，扎實掌握物件偵測模型調校、即時串流延遲最佳化與影像管線整合能力。',
      en: 'Built to master end-to-end computer vision inference, object detection optimization, and real-time OpenCV video stream processing.',
    },
    architecture: {
      zh: '由 OpenCV 負責影格擷取與尺度轉換，輸入 YOLOv8 推論引擎進行非極大值抑制（NMS）與行人偵測標註輸出。',
      en: 'Combines OpenCV frame acquisition and preprocessing with YOLOv8 inference, confidence filtering, and bounding-box visualization.',
    },
    technologies: ['Python', 'OpenCV', 'YOLOv8', 'Computer Vision'],
    deliverables: [
      { zh: '即時影像與影片串流行人偵測系統', en: 'Real-time image and video pedestrian detection system' },
      { zh: 'YOLOv8 推論與 OpenCV 影像處理整合管線', en: 'Integrated YOLOv8 inference & OpenCV processing pipeline' },
    ],
  },
  {
    id: 'quadruped-spider-robot',
    name: 'Quadruped Spider Robot with ESP32',
    zhSubtitle: '結合 ESP32 嵌入式控制與 3D 數位孿生互動設計的四足蜘蛛機器人',
    enSubtitle: 'ESP32-controlled quadruped spider robot with multi-legged gait logic and 3D digital twin control',
    category: 'spatial-xr',
    status: { zh: '硬體實作', en: 'Hardware Build' },
    stageKind: 'completed',
    labFocus: 'spatial',
    summary: {
      zh: '設計並實作以 ESP32 為核心控制器的四足蜘蛛機器人，撰寫多足步態與伺服馬達協調運動邏輯，並結合 3D 數位孿生互動控制專題。',
      en: 'Designed and controlled an ESP32-powered quadruped spider robot implementing multi-legged locomotion control and cross-domain 3D digital twin interaction.',
    },
    motivation: {
      zh: '從底層微控制器出發，體驗機構運動學、嵌入式韌體控制與虛實整合互動之間的工程挑戰。',
      en: 'Bridging low-level microcontroller actuation, multi-legged kinematics, and interactive 3D digital twin simulation.',
    },
    architecture: {
      zh: '以 ESP32 驅動多組伺服馬達實作協調步態與姿態切換，並透過無線通訊與控制端進行指令同步。',
      en: 'ESP32 firmware orchestrates synchronized servo gait sequences and wireless command synchronization with a digital control interface.',
    },
    technologies: ['ESP32', 'Embedded Systems', 'Robotics', '3D Digital Twin'],
    deliverables: [
      { zh: '實體四足蜘蛛機器人與多足步態控制韌體', en: 'Working quadruped spider robot with multi-legged motion control' },
      { zh: '跨領域 AI 機器人 3D 數位孿生互動實作', en: 'Cross-domain 3D digital twin interactive control build' },
    ],
  },
  {
    id: 'stock-forecasting',
    name: 'Stock Forecasting System',
    zhSubtitle: '以 LSTM 長短期記憶神經網路進行金融時間序列趨勢預測之深度學習專題',
    enSubtitle: 'Time-series stock price trend forecasting built with LSTM neural networks',
    category: 'ai-systems',
    status: { zh: '完成實作・2024', en: 'Completed · 2024' },
    stageKind: 'completed',
    labFocus: 'console',
    summary: {
      zh: '啟發我正式投入深度學習與生理時間序列建模的奠基專題；使用 Pandas 與 Scikit-learn 處理金融時間序列資料，並建構 LSTM 模型預測股價趨勢。',
      en: 'A foundational deep learning project that sparked my focus on neural time-series modeling—processing financial series with Pandas and Scikit-learn to train an LSTM forecaster.',
    },
    motivation: {
      zh: '透過實作循環神經網路理解時間序列特徵抽取與序列相依性，為後續心電圖等生理時序建模奠定核心基礎。',
      en: 'Gaining hands-on mastery of recurrent sequence modeling and feature normalization—laying the groundwork for later biomedical time-series research.',
    },
    architecture: {
      zh: '包含時間視窗切分、Scikit-learn 特徵正規化、多層 LSTM 網路訓練以及預測走勢視覺化評估流程。',
      en: 'Sliding-window sequence preparation, Scikit-learn scaling, stacked LSTM network training, and trend evaluation plots.',
    },
    technologies: ['Python', 'LSTM', 'Pandas', 'Scikit-learn', 'Time Series'],
    deliverables: [
      { zh: '金融時間序列資料清理與滑動視窗前處理流程', en: 'Financial time-series cleaning and sliding-window pipeline' },
      { zh: 'LSTM 趨勢預測模型與回測視覺化成果', en: 'Trained LSTM forecasting model with visual validation' },
    ],
  },
  {
    id: 'flutter-apps',
    name: 'Flutter Cross-Platform Apps',
    zhSubtitle: '涵蓋電商介面、會員驗證、待辦管理與 BMI 計算器之 iOS / Android 應用集',
    enSubtitle: 'Cross-platform iOS & Android mobile apps built with Flutter, Dart, and Firebase',
    category: 'spatial-xr',
    status: { zh: '完成實作・2023', en: 'Completed · 2023' },
    stageKind: 'completed',
    labFocus: 'overview',
    summary: {
      zh: '以 Flutter 與 Dart 開發一系列支援 iOS 與 Android 的跨平台行動應用程式，包含球鞋商店 UI、登入註冊驗證流程、待辦清單與 BMI 計算器。',
      en: 'Developed a suite of cross-platform iOS and Android applications including a sneaker shop UI, authentication flow, to-do list, and BMI calculator using Flutter and Firebase.',
    },
    motivation: {
      zh: '建立從行動端介面設計、狀態管理到雲端後端串接的完整產品開發能力。',
      en: 'Building end-to-end mobile product engineering proficiency across UI/UX design, state management, and Firebase cloud integration.',
    },
    architecture: {
      zh: '採用模組化 Flutter Widget 元件結構，結合 Firebase Authentication 與即時資料庫完成跨裝置狀態同步。',
      en: 'Modular Flutter widget architecture paired with Firebase Authentication and real-time cloud persistence.',
    },
    technologies: ['Flutter', 'Dart', 'Firebase', 'Mobile UI/UX'],
    deliverables: [
      { zh: 'Sneaker Shop UI、登入註冊流程、To-Do List 與 BMI 計算器', en: 'Sneaker Shop UI, Login/Register Flow, To-Do List, and BMI Calculator' },
      { zh: 'iOS / Android 跨平台介面與 Firebase 整合實作', en: 'Cross-platform mobile UI/UX and Firebase integration' },
    ],
  },
  {
    id: 'english-lab',
    name: 'English Lab',
    zhSubtitle: '個人化英語學習與每日練習系統',
    enSubtitle: 'Personalized English learning and daily practice web system',
    category: 'spatial-xr',
    status: { zh: '個人作品', en: 'Personal Build' },
    stageKind: 'completed',
    labFocus: 'console',
    summary: {
      zh: '為強化自身國際學術閱讀與口說表達所打造的個人化英語練習系統，結合每日練習節奏與個人弱點複習機制。',
      en: 'A personal English learning and daily practice system built to support sustained academic reading, vocabulary retention, and international communication.',
    },
    motivation: {
      zh: '在準備國際研討會發表與未來跨國研究環境的過程中，親手打造最貼合自身學習節奏的工具。',
      en: 'Created while preparing for international conference presentations and global research collaboration to maintain structured daily language practice.',
    },
    architecture: {
      zh: '輕量前後端架構搭配每日練習追蹤、個人詞彙／句型筆記與反覆演練介面。',
      en: 'Lightweight web architecture supporting daily practice routines, personalized vocabulary tracking, and iterative review workflows.',
    },
    technologies: ['Frontend', 'Backend', 'Personal Productivity', 'Web Engineering'],
    deliverables: [
      { zh: '個人化英語每日練習與進度追蹤系統', en: 'Personalized daily English practice & review application' },
    ],
  },
];

export const EARLIER_PROJECTS: EarlierProject[] = [
  {
    name: 'Low-bit PCM Signal Reconstruction',
    zhDescription: '低位元脈衝編碼調變（PCM）訊號重建與機器學習迴歸實驗',
    enDescription: 'Low-bit PCM audio/signal reconstruction via regression and ensemble models',
    technologies: ['Ridge Regression', 'Random Forest', 'Signal Processing'],
  },
  {
    name: 'ESP32 Image Transmission',
    zhDescription: '嵌入式 Wi-Fi 影像封包分片、錯誤檢查與可靠重傳通訊實作',
    enDescription: 'Reliable embedded Wi-Fi image transfer with packet fragmentation, error checking, and retransmission',
    technologies: ['ESP32', 'Wi-Fi', 'Packet Fragmentation', 'Error Checking'],
  },
];

export const PUBLICATIONS: PublicationItem[] = [
  {
    id: 'ieee-icce-tw-2026',
    year: '2026',
    title: 'Portable MR CPR Training via Edge-Sensed BLE Force Feedback for Nursing Education',
    venue: 'IEEE ICCE-TW 2026, pp. 697–698',
    outcome: { zh: '口頭發表 · Oral Presentation', en: 'Oral Presentation' },
    doi: '10.1109/ICCE-Taiwan71481.2026.11652429',
    doiUrl: 'https://doi.org/10.1109/ICCE-Taiwan71481.2026.11652429',
    note: {
      zh: 'Chu, C.-W.I., & Lee, T.-L.M. — 結合便攜式混合實境與邊緣力道 BLE 感測回饋，並於 2025 台灣醫療科技展公開展出。',
      en: 'Chu, C.-W.I., & Lee, T.-L.M. — Portable MR CPR coaching via edge-sensed BLE force feedback, presented at Healthcare Expo Taiwan 2025.',
    },
  },
  {
    id: 'ifmia-2026',
    year: '2026',
    title:
      'Intelligent Heart Digital Twin Prediction System: Wearable Device Combining Personalized Heart Health Digital Healthcare',
    venue: 'IFMIA 2026',
    outcome: { zh: '海報發表 · Poster Presentation', en: 'Poster Presentation' },
    note: {
      zh: 'Chu, C.-W.I., & Lee, T.-L.M. — 結合穿戴式裝置與深度學習模型，提出個人化心臟數位孿生健康預測系統架構。',
      en: 'Chu, C.-W.I., & Lee, T.-L.M. — Personalized heart digital twin prediction framework uniting wearable telemetry and deep learning.',
    },
  },
  {
    id: 'kes-2026-dublin',
    year: '2026',
    title:
      'Edge-AI-Driven Knowledge Management for Health Training: Integrating LLM-Based Dialogue with Mixed Reality CPR Coaching on Embedded Platforms',
    venue: 'KES 2026, Dublin, Ireland · ScienceDirect',
    outcome: { zh: '正式刊登 · Published', en: 'Published · ScienceDirect' },
    linkLabel: 'ScienceDirect: S1877050926038706',
    linkUrl: 'https://www.sciencedirect.com/science/article/pii/S1877050926038706',
    note: {
      zh: 'Lee, T.-L.M., & Chu, C.-W.I. — 於嵌入式平台整合邊緣 AI 知識管理、LLM 對話與混合實境 CPR 訓練指導，全文收錄於 ScienceDirect。',
      en: 'Lee, T.-L.M., & Chu, C.-W.I. — Integrating edge-AI knowledge management, LLM-based dialogue, and mixed reality CPR coaching on embedded platforms, published on ScienceDirect.',
    },
  },
];

export const EDUCATION_JOURNEY: EducationItem[] = [
  {
    period: '2026.07 – Present',
    school: {
      zh: '資訊工程相關領域 碩士班（在讀）',
      en: 'Graduate Program in Computer Science and Information Engineering',
    },
    degree: {
      zh: '資訊工程研究所 碩士（M.S. in Computer Science and Information Engineering）',
      en: 'M.S. in Computer Science and Information Engineering',
    },
  },
  {
    period: '2026.04 – Present',
    school: {
      zh: 'Wireless and Mobile Services Laboratory / Cyber-physical Service Laboratory',
      en: 'Wireless and Mobile Services Laboratory / Cyber-physical Service Laboratory',
    },
    degree: {
      zh: 'WMSLab 研究成員（Researcher）',
      en: 'WMSLab — Research Member',
    },
    highlights: {
      zh: '無線與行動服務實驗室 / 虛實整合服務實驗室',
      en: 'Wireless, Mobile & Cyber-Physical Services Research',
    },
  },
  {
    period: '2025.08 – 2026.03',
    school: {
      zh: '南臺科技大學 資訊工程系（Prof. Dr. Tsung-Lu Michael Lee）',
      en: 'Dept. of CSIE, STUST (Prof. Dr. Tsung-Lu Michael Lee)',
    },
    degree: {
      zh: 'Generative AI Lab 研究成員（Researcher）',
      en: 'Generative AI Lab — Research Member',
    },
    highlights: {
      zh: '伺服器端網頁語言課程助教 · IEEE ICCE-TW / IFMIA / KES 2026 研究發表',
      en: 'Teaching Assistant for Server Page Language · IEEE ICCE-TW / IFMIA / KES 2026 Research',
    },
  },
  {
    period: '2024.08 – 2026.06',
    school: {
      zh: '南臺科技大學（Southern Taiwan University of Science and Technology）',
      en: 'Southern Taiwan University of Science and Technology',
    },
    degree: {
      zh: '資訊工程系 學士學位（B.S. in Computer Science and Information Engineering）',
      en: 'B.S. in Computer Science and Information Engineering',
    },
  },
  {
    period: '2019.09 – 2024.06',
    school: {
      zh: '南臺科技大學（Southern Taiwan University of Science and Technology）',
      en: 'Southern Taiwan University of Science and Technology',
    },
    degree: {
      zh: '資訊工程科 副學士學位（Associate Degree in CSIE）',
      en: 'Associate Degree in Computer Science and Information Engineering',
    },
    highlights: {
      zh: '2020、2021、2022 連續三年第二學期學業優秀獎（Academic Excellence Award）',
      en: 'Academic Excellence Award — 2nd Semester, 2020, 2021, and 2022',
    },
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    domain: 'AI & Deep Learning',
    zhDomain: '人工智慧與深度學習',
    skills: ['PyTorch', 'Deep Learning', 'LLM', 'RAG', 'Multimodal & Speech AI'],
  },
  {
    domain: 'Biomedical & Digital Twin',
    zhDomain: '生醫計算與數位孿生',
    skills: ['ECG', 'HRV', 'Physiological Signals', 'Cardiac Digital Twin'],
  },
  {
    domain: 'Mixed Reality & Embedded',
    zhDomain: '混合實境與嵌入式系統',
    skills: ['Meta Quest', 'Unity', 'ESP32', 'Jetson Orin', 'BLE', 'Edge Sensing'],
  },
  {
    domain: 'Programming & Algorithms',
    zhDomain: '程式設計與演算法',
    skills: ['Python', 'C++', 'Dart', 'Data Structures', 'Algorithms'],
  },
  {
    domain: 'Systems & Cybersecurity',
    zhDomain: '軟體系統與資訊安全',
    skills: ['Linux', 'Flutter', 'Firebase', 'Network & Web Security', 'Git'],
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  {
    title: 'American Red Cross — Basic Life Support, CPR & AED',
    issuer: { zh: '美國紅十字會（American Red Cross）', en: 'American Red Cross Training Services' },
    detail: {
      zh: '基本救命術、心肺復甦術與自動體外心臟電擊去顫器標準訓練認證，直接支撐醫療急救混合實境研究。',
      en: 'Certified in Basic Life Support, CPR, and AED procedures—directly informing clinical realism in MR CPR research.',
    },
  },
  {
    title: 'NCKU Critical Infrastructure Cybersecurity — Foundation, Core & Specialized',
    issuer: { zh: '國立成功大學關鍵基礎設施資安人才培訓計畫', en: 'National Cheng Kung University (NCKU)' },
    detail: {
      zh: '完整修畢資訊安全與關鍵基礎設施防護之基礎、核心與專題實作課程。',
      en: 'Completed Foundation, Core, and Specialized Project coursework in Information Security and Critical Infrastructure Protection.',
    },
  },
  {
    title: 'TQC+ — C++ Programming',
    issuer: { zh: '中華民國電腦技能基金會（TQC+）', en: 'Taiwan Quality Certification (TQC+)' },
    detail: {
      zh: 'C++ 程式設計第二版認證，驗證物件導向與底層邏輯實作能力。',
      en: 'TQC+ Certification in C++ Programming (2nd Edition), validating object-oriented and systems programming fundamentals.',
    },
  },
  {
    title: 'Web Design Technician, Level C（網頁設計丙級）',
    issuer: { zh: '中華民國勞動部', en: 'Ministry of Labor, Taiwan (R.O.C.)' },
    detail: {
      zh: '國家技術士技能檢定合格，具備標準網頁結構與介面實作能力。',
      en: 'National Certified Web Design Technician (Class C), covering structured front-end layout and web standards.',
    },
  },
];

export const TEACHING_COMMUNITY: TeachingItem[] = [
  {
    index: '01.',
    title: { zh: '國中資訊科技與程式基礎教學', en: 'Junior High IT & CS Foundations Teaching' },
    detail: {
      zh: '教授國中資訊科技課程，並進行程式設計、資料結構、演算法與 AI 基礎概念引導。',
      en: 'Teaching junior high information technology as well as programming, data structures, algorithms, and foundational AI concepts.',
    },
  },
  {
    index: '02.',
    title: { zh: '國小 Tello 無人機 STEM 夏令營課程規劃', en: 'Elementary Tello Drone STEM Summer Camp' },
    detail: {
      zh: '規劃並帶領結合程式控制與無人機飛行的 STEM 夏令營，將工程思維轉化為動手實作體驗。',
      en: 'Designed and facilitated hands-on STEM summer camp curricula integrating programmable Tello drones with computational thinking.',
    },
  },
  {
    index: '03.',
    title: { zh: 'GDG on Campus 技術教學與 Vibe Coding 分享', en: 'GDG on Campus Workshops & Vibe Coding' },
    detail: {
      zh: '參與校園開發者社群技術分享，交流現代 AI 輔助開發流程與原型打造實務。',
      en: 'Led technical workshops and Vibe Coding sessions within GDG on Campus, sharing rapid prototyping and AI-assisted workflows.',
    },
  },
  {
    index: '04.',
    title: { zh: '研究團隊協作與學術論文研讀交流', en: 'Research Collaboration & Paper Reading' },
    detail: {
      zh: '累積跨領域研究團隊合作、系統整合與專案管理經驗，並持續進行論文研讀與研究方法分享。',
      en: 'Active in interdisciplinary lab integration, project coordination, paper reading groups, and methodology exchange.',
    },
  },
];
