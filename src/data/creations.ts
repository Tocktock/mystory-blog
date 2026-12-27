import type { ImageMetadata } from 'astro';

import bureunKyeoDwoCover from '../assets/creations/bureun-kyeo-dwo.jpg';
import byeolkkajiTtwieoCover from '../assets/creations/byeolkkaji-ttwieo.jpg';
import dalWieseoCover from '../assets/creations/dal-wieseo.jpg';
import danHanSaramUiBomCover from '../assets/creations/dan-han-saram-ui-bom.jpg';
import hanBakjaNeutgeCover from '../assets/creations/han-bakja-neutge.jpg';
import jeoHaneulWiroCover from '../assets/creations/jeo-haneul-wiro.jpg';
import lowMoonCover from '../assets/creations/low-moon.jpg';
import lowMoonRockCover from '../assets/creations/low-moon-cinematic-rock.jpg';
import makeItGoldCover from '../assets/creations/make-it-gold.jpg';
import minsuJapianaCover from '../assets/creations/minsu-japiana.jpg';
import onBitWieCover from '../assets/creations/on-bit-wie.jpg';
import starDoorOpenCover from '../assets/creations/star-door-open.jpg';
import unansweredLightCover from '../assets/creations/unanswered-light.jpg';
import yeopeuroHanKanCover from '../assets/creations/yeopeuro-han-kan.jpg';
import openStarGateCover from '../assets/heroes/ai-music-with-suno.jpg';
import { routes } from '../utils/routes';

export interface Creation {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  image: ImageMetadata;
  imageAlt: string;
  href: string;
  tags: readonly string[];
  relatedRecord?: string;
  featured?: boolean;
}

export const YOUTUBE_CHANNEL_URL = 'https://www.youtube.com/channel/UC41i7l-rQ_VWZjxoLnKROIQ';

export const creations: readonly Creation[] = [
  {
    slug: 'open-the-star-gate',
    title: '열려라 별문',
    subtitle: 'Korean Fantasy Orchestral Pop',
    description:
      '별문을 열려면 가장 아끼는 이름을 놓아주어야 합니다. 검은 달 아래서 아리아가 그 이름을 부르는 순간을 오케스트라와 노래로 담았습니다.',
    image: openStarGateCover,
    imageAlt: '별이 가득한 밤하늘 아래 가느다란 초승달을 올려다보는 은발의 아리아',
    href: 'https://www.youtube.com/watch?v=67RQMj0sfaI',
    tags: ['AI Song', 'Orchestral Pop', 'Lyric Video'],
    relatedRecord: routes.record('meta/ai-music-with-suno'),
    featured: true,
  },
  {
    slug: 'low-moon-cinematic-rock',
    title: '낮은 달 (시네마틱 록)',
    subtitle: 'Korean Cinematic Rock',
    description:
      '어디로 달아나도 따라오는 달에 맞서기로 한 사람들의 이야기입니다. 무너진 벽을 다시 쌓고 꺼진 불을 밝히는 두 목소리에 합창이 더해집니다.',
    image: lowMoonRockCover,
    imageAlt: '붉은 하늘을 가득 채운 달과 물 위로 뻗은 길 끝에 선 사람',
    href: 'https://www.youtube.com/watch?v=0GBUQkHWYVg',
    tags: ['Cinematic Rock', 'Dark Fantasy', 'Duet'],
  },
  {
    slug: 'han-bakja-neutge',
    title: '한 박자 늦게',
    subtitle: 'Korean Piano-Rock Ballad',
    description:
      '늦여름에 입사해 다음 여름이 오기 전 떠나는 동료를 위해 만든 헌정곡입니다. 자연스럽게 제 부사수 역할까지 맡아 고생한 시간과, 그 동료가 좋아하는 피아노 록 발라드의 취향을 담았습니다.',
    image: hanBakjaNeutgeCover,
    imageAlt: '해 질 무렵 시골 정류장에 멈춘 주황색 버스와 그 옆에 세워 둔 자전거',
    href: 'https://www.youtube.com/watch?v=wkPPKM1e4AI',
    tags: ['Tribute', 'Piano Rock', 'Farewell'],
  },
  {
    slug: 'jeo-haneul-wiro',
    title: '저 하늘 위로',
    subtitle: 'Korean Synth Pop',
    description:
      '도시가 잠든 새벽에 옥상에서 나를 부르는 빛을 따라갑니다. 하늘이 밝아올 때의 벅찬 기분을 신스팝으로 담았습니다.',
    image: jeoHaneulWiroCover,
    imageAlt: '분홍빛 구름과 도시를 배경으로 한쪽 눈을 감고 브이 포즈를 하는 소녀',
    href: 'https://www.youtube.com/watch?v=xTjQlRHQNJM',
    tags: ['AI Song', 'Synth Pop', 'Lyric Video'],
  },
  {
    slug: 'star-door-open',
    title: '별의 문을 열어',
    subtitle: 'Korean Fantasy Rock',
    description:
      '처음 유튜브에 공개했던 곡입니다. 나침반이 방향을 잃고 등불이 꺼져도 누군가의 이름을 부르며 달리는 장면을 빠른 판타지 록으로 그렸습니다.',
    image: starDoorOpenCover,
    imageAlt: '별이 빛나는 아치형 문 앞에서 뒤를 돌아보는 금발의 소녀',
    href: 'https://www.youtube.com/watch?v=yhTRxErsl1s',
    tags: ['AI Song', 'Fantasy Rock', 'Orchestral Rock'],
  },
  {
    slug: 'byeolkkaji-ttwieo',
    title: '별까지 뛰어',
    subtitle: 'Korean Pop Rock',
    description:
      '별을 보러 언덕에 오른 두 사람이 서로의 발소리에 맞춰 달립니다. 나란히 뛰다 보면 별 하나쯤은 일부러 놓쳐도 좋을 것 같은 밤을 노래했습니다.',
    image: byeolkkajiTtwieoCover,
    imageAlt: '파란 트랙 위 운동화 한 켤레와 노란 별까지 이어진 흰 신발 끈',
    href: 'https://www.youtube.com/watch?v=yTJFe4cemIE',
    tags: ['AI Song', 'Pop Rock', 'Running'],
  },
  {
    slug: 'dan-han-saram-ui-bom',
    title: '단 한 사람의 봄 (Un seul printemps)',
    subtitle: 'Korean Orchestral Rock',
    description:
      '봄이 오면 아이와 함께 언덕을 넘기로 약속한 아버지의 이야기입니다. 아이와 마을 사이에서 갈등하는 순간을 오케스트럴 록에 담았습니다.',
    image: danHanSaramUiBomCover,
    imageAlt: '잔설이 남은 언덕에 새순이 돋은 나무 한 그루',
    href: 'https://www.youtube.com/watch?v=Wb8npxdQ_fI',
    tags: ['AI Song', 'Orchestral Rock', 'Lyric Video'],
  },
  {
    slug: 'yeopeuro-han-kan',
    title: '옆으로 한 칸',
    subtitle: 'Korean Funk Pop / Nu-Disco',
    description:
      '빨간 신호에 멈춰 선 여름 저녁, 골목에서 들려오는 베이스에 맞춰 옆으로 한 발 내딛습니다. 걸음이 조금씩 춤으로 바뀌는 순간을 담은 디스코 팝입니다.',
    image: yeopeuroHanKanCover,
    imageAlt: '오렌지와 자몽 옆에 놓인 헤드폰과 선글라스, 무지갯빛이 비치는 레코드판',
    href: 'https://www.youtube.com/watch?v=3ZkUEn3EEQo',
    tags: ['AI Song', 'Funk Pop', 'Nu-Disco'],
  },
  {
    slug: 'bureun-kyeo-dwo',
    title: '불은 켜 둬',
    subtitle: 'Korean Chamber Pop Duet',
    description:
      '저녁빛이 남은 빈 식탁과 켜 둔 불의 온기를 두 목소리의 대화로 옮겼습니다. 기다림과 다정한 여백이 잔잔히 번지는 챔버 팝 듀엣입니다.',
    image: bureunKyeoDwoCover,
    imageAlt: '노을이 비치는 방 안, 촛불과 찻잔이 놓인 빈 식탁',
    href: 'https://www.youtube.com/watch?v=ihY6XIIHU0g',
    tags: ['AI Song', 'Chamber Pop', 'Duet'],
  },
  {
    slug: 'on-bit-wie',
    title: '온 빛 위에',
    subtitle: 'Korean Dream-Noir Art Pop',
    description:
      '어두운 방 안으로 스며드는 빛을 차분한 시네마틱 사운드로 그렸습니다. 정밀한 가사 싱크와 절제된 화면 호흡에 집중했습니다.',
    image: onBitWieCover,
    imageAlt: '어두운 방의 열린 창과 흔들리는 커튼, 바닥에 비친 따뜻한 빛',
    href: 'https://www.youtube.com/watch?v=Ql_veOA1NjI',
    tags: ['AI Song', 'Dream Noir', 'Art Pop'],
  },
  {
    slug: 'low-moon',
    title: '낮은 달 (아트 팝)',
    subtitle: 'Korean-English Art Pop',
    description:
      '검은 물 위에 떠 있는 한 장의 사진처럼, 숨겨 둔 자아가 다시 떠오르는 순간을 어두운 아트 팝으로 만들었습니다.',
    image: lowMoonCover,
    imageAlt: '어두운 물 위에 떠 있는 달빛 아래 두 사람의 폴라로이드 사진',
    href: 'https://www.youtube.com/watch?v=sFNLXfQpl8s',
    tags: ['AI Song', 'Art Pop', 'Bilingual'],
  },
  {
    slug: 'dal-wieseo',
    title: '달 위에서',
    subtitle: 'Korean Cinematic Art Pop',
    description:
      '달 표면에 선 두 존재의 대화를 몽환적인 듀엣으로 풀었습니다. 넓은 달 풍경과 작은 가사가 함께 숨 쉬도록 구성했습니다.',
    image: dalWieseoCover,
    imageAlt: '달 표면 위에서 흰 드레스와 긴 리본을 펼친 인물',
    href: 'https://www.youtube.com/watch?v=VMu6o7G4hCo',
    tags: ['AI Song', 'Cinematic', 'Duet'],
  },
  {
    slug: 'minsu-japiana',
    title: '민수야 니 자피아나',
    subtitle: 'Korean Stadium Pop',
    description:
      '퇴사하는 동료 민수에게 보내는 유쾌한 헌정곡입니다. 무한도전의 ‘자피아나’ 드립을 ‘자, 이제 피어나’로 풀어낸 말에서 시작해, 마침 겹친 월드컵 시즌의 열기를 스타디움 팝으로 옮겼습니다.',
    image: minsuJapianaCover,
    imageAlt: '가족이 식탁에 둘러앉은 기하학적 일러스트 커버',
    href: 'https://www.youtube.com/watch?v=X-VoD0Ldbdk',
    tags: ['Tribute', 'Stadium Pop', 'Wordplay'],
  },
  {
    slug: 'unanswered-light',
    title: '응답 없는 빛',
    subtitle: 'Korean Dark Ambient Art Pop',
    description:
      '물속에서 닿지 않는 신호를 기다리는 감정을 낮고 차가운 사운드로 만들었습니다. 끝까지 밀폐된 듯한 긴장을 유지합니다.',
    image: unansweredLightCover,
    imageAlt: '달빛 아래 물속에서 형태가 흩어지는 어두운 인물',
    href: 'https://www.youtube.com/watch?v=zlDLmzZeLcw',
    tags: ['AI Song', 'Dark Ambient', 'Art Pop'],
  },
  {
    slug: 'make-it-gold',
    title: 'Make it Gold',
    subtitle: 'Cinematic K-Pop',
    description:
      '압박과 두려움을 스스로의 빛으로 바꾸는 순간을 시네마틱 K-pop으로 만들었습니다. 비 내리는 도시에서 시작해 큰 후렴으로 번집니다.',
    image: makeItGoldCover,
    imageAlt: '비 내리는 푸른 도시에서 하늘을 올려다보는 검은 머리 인물',
    href: 'https://www.youtube.com/watch?v=O4nuR8ohA64',
    tags: ['AI Song', 'K-Pop', 'Anthem'],
  },
];
