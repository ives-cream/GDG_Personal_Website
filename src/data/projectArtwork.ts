import ghibliCardiacAtelierImg from '../assets/images/ghibli_cardiac_atelier_1798627640011.jpg';
import ghibliEdgeVoiceImg from '../assets/images/ghibli_edge_voice_1798628398848.jpg';
import ghibliFounderMeadowImg from '../assets/images/ghibli_founder_meadow_1798627642711.jpg';
import ghibliMrWorkshopImg from '../assets/images/ghibli_mr_workshop_1798627642270.jpg';
import ghibliPedestrianTownImg from '../assets/images/ghibli_pedestrian_town_1798628400553.jpg';
import ghibliSkyAtelierImg from '../assets/images/ghibli_sky_atelier_1798627638700.jpg';
import ghibliSpiderRobotImg from '../assets/images/ghibli_spider_robot_1798628400344.jpg';
import ghibliTimeseriesWavesImg from '../assets/images/ghibli_timeseries_waves_1798628401751.jpg';

export interface ProjectArtworkAsset {
  src: string;
  zhAlt: string;
  enAlt: string;
  aspect: '16:9' | '4:3';
}

export const GHIBLI_BACKDROPS = {
  skyAtelier: {
    src: ghibliSkyAtelierImg,
    zhAlt: '手繪水彩風格的夏雲、草坡與木構玻璃穹頂天文研究工坊',
    enAlt: 'Hand-painted watercolor hillside timber-and-glass research observatory beneath luminous summer clouds',
  },
  founderMeadow: {
    src: ghibliFounderMeadowImg,
    zhAlt: '俯瞰金色夕陽草原與海平線的手繪木質溫室露台、手寫筆記本與黃銅羅盤',
    enAlt: 'Hand-painted timber greenhouse balcony overlooking golden-hour meadows and calm sea with field notebook and brass compass',
  },
} as const;

export const PROJECT_ARTWORK: Record<string, ProjectArtworkAsset> = {
  'mr-cpr-training': {
    src: ghibliMrWorkshopImg,
    zhAlt: '宮崎駿手繪水彩工坊風格：木質工作桌上的混合實境頭顯、黃銅醫療感測儀器與窗外夏雲',
    enAlt: 'Hand-painted sunlit craftsmanship studio featuring a mixed reality headset beside brass medical sensing instruments overlooking summer clouds',
    aspect: '16:9',
  },
  'intelligent-heart-digital-twin': {
    src: ghibliCardiacAtelierImg,
    zhAlt: '宮崎駿手繪水彩書齋風格：玻璃鐘罩中發光的藍寶石心臟數位孿生模型、生理素描筆記本與蕨類盆栽',
    enAlt: 'Hand-painted sunlit biomedical atelier housing a luminous sapphire-and-gold cardiac digital twin in a glass bell jar beside anatomy notebooks and potted ferns',
    aspect: '16:9',
  },
  'hotel-voice-rag': {
    src: ghibliEdgeVoiceImg,
    zhAlt: '宮崎駿手繪山丘旅宿櫃檯：微光黃銅聲學導覽機、手繪地圖、瓷杯與常春藤海景窗',
    enAlt: 'Hand-painted sunlit hillside inn desk with glowing brass acoustic concierge, illustrated travel maps, teacup, and ivy-framed sea window',
    aspect: '4:3',
  },
  'pedestrian-recognition': {
    src: ghibliPedestrianTownImg,
    zhAlt: '宮崎駿手繪雨後山城街景：溫暖紅瓦石板斑馬線、繡球花與微光青藍視覺偵測環',
    enAlt: 'Hand-painted sunlit hillside town cobblestone crosswalk after spring rain with terracotta roofs and translucent turquoise optical rings',
    aspect: '4:3',
  },
  'quadruped-spider-robot': {
    src: ghibliSpiderRobotImg,
    zhAlt: '宮崎駿機械工藝風：橡木工作桌上的橄欖綠與黃銅四足蜘蛛機器人、齒輪草圖與香草盆栽',
    enAlt: 'Hand-painted brass-and-olive miniature quadruped spider automaton on a sunlit oak workbench beside gear sketches and potted herbs',
    aspect: '4:3',
  },
  'stock-forecasting': {
    src: ghibliTimeseriesWavesImg,
    zhAlt: '宮崎駿風起書齋風格：研究者於窗邊操作黃銅機械波形繪圖儀，繪製青藍與金黃時間序列預測曲線',
    enAlt: 'Hand-painted sunlit wooden study with a brass mechanical wave-plotting instrument sketching cerulean and golden time-series prediction curves',
    aspect: '4:3',
  },
};
