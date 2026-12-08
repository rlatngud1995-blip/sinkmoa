/* =========================================
   지역 설치 페이지 콘텐츠 생성기

   92개 지역 페이지의 제목·설명·본문·FAQ가
   서로 비슷해지지 않도록 지역 고유 정보(동·읍·면,
   인접 지역)와 know.ts 의 주제를 겹치지 않게 배정합니다.
   공통 설명(작업 순서·옵션 가격표)은 설치 안내 페이지에만 둡니다.
   같은 지역은 항상 같은 결과가 나옵니다(빌드 간 고정).
========================================= */

import {
  INSTALLATION_REGIONS,
  getInstallationLocation,
} from "./installation-regions";
import { DISTRICT_PROFILES } from "./district-profiles";
import { KNOW } from "./know";
import { PRICE } from "./site";

/* ---------- 한국어 조사 ---------- */

function hasBatchim(word: string) {
  const ch = word.charCodeAt(word.length - 1);
  if (ch < 0xac00 || ch > 0xd7a3) return false;
  return (ch - 0xac00) % 28 !== 0;
}

function hasRieulBatchim(word: string) {
  const ch = word.charCodeAt(word.length - 1);
  if (ch < 0xac00 || ch > 0xd7a3) return false;
  return (ch - 0xac00) % 28 === 8;
}

/** 과/와, 은/는, 이/가, 을/를, 으로/로 */
export function josa(
  word: string,
  type: "과" | "은" | "이" | "을" | "으로"
) {
  const b = hasBatchim(word);
  switch (type) {
    case "과":
      return word + (b ? "과" : "와");
    case "은":
      return word + (b ? "은" : "는");
    case "이":
      return word + (b ? "이" : "가");
    case "을":
      return word + (b ? "을" : "를");
    case "으로":
      return word + (b && !hasRieulBatchim(word) ? "으로" : "로");
  }
}

/* ---------- 고정 해시 ---------- */

function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function pick<T>(list: T[], seed: number) {
  return list[seed % list.length];
}


/* ---------- 지역 간 주제 배정 ----------
   어떤 두 지역을 비교해도 네 주제(a·b·c·d) 중 최대 한 개만 같습니다. (121개 지역까지) */

const Q = 11;
const ORDER = Object.entries(INSTALLATION_REGIONS).flatMap(([r, v]) =>
  v.districts.map((d) => `${r}/${d.slug}`)
);

function assign(key: string) {
  const i = Math.max(0, ORDER.indexOf(key));
  const at = (x: number) => ((i % Q) + (Math.floor(i / Q) % Q) * x) % Q;
  return { a: KNOW.a[at(1)], b: KNOW.b[at(2)], c: KNOW.c[at(3)], d: KNOW.d[at(4)] };
}

const won = (n: number) => n.toLocaleString("ko-KR") + "원";

/* ---------- 지역명 ---------- */

function shortName(regionSlug: string, districtName: string) {
  if (regionSlug === "seoul") {
    const base = districtName.replace(/구$/, "");
    return base.length >= 2 ? base : `서울 ${districtName}`;
  }
  return districtName.replace(/(시|군)$/, "");
}

export type NearLink = {
  href: string;
  label: string;
};

export type FaqItem = { q: string; a: string };

export type DistrictContent = {
  short: string;
  full: string;
  regionName: string;
  towns: string[];
  near: NearLink[];
  title: string;
  description: string;
  keywords: string[];
  h1Sub: string;
  heroCopy: string;
  answer: string;
  topics: { t: string; p: string }[];
  faq: FaqItem[];
  productOrder: number;
};

export function getNearLinks(near: string[]): NearLink[] {
  return near.flatMap((key) => {
    const [r, d] = key.split("/");
    const loc = getInstallationLocation(r, d);
    if (!loc) return [];
    const p = DISTRICT_PROFILES[key];
    return [
      {
        href: `/installation/${r}/${d}`,
        label: p?.short ?? shortName(r, loc.districtName),
      },
    ];
  });
}

/* =========================================
   메인 생성 함수
========================================= */

export function getDistrictContent(
  regionSlug: string,
  districtSlug: string
): DistrictContent | null {
  const loc = getInstallationLocation(regionSlug, districtSlug);
  if (!loc) return null;

  const key = `${regionSlug}/${districtSlug}`;
  const profile = DISTRICT_PROFILES[key] ?? { towns: [], near: [] };
  const n = profile.short ?? shortName(regionSlug, loc.districtName);
  const full = loc.fullName;
  const towns = profile.towns.length
    ? profile.towns
    : [loc.districtName];
  const near = getNearLinks(profile.near);
  const nearNames = near.map((x) => x.label);

  // 항목마다 독립적인 고정 시드
  const seed = (salt: string) => hash(`${key}#${salt}`);
  const k = assign(key);
  const [m, sub] = seed("main") % 2 ? [k.a, k.b] : [k.b, k.a];

  const t0 = towns[0];
  const t1 = towns[1] ?? towns[0];
  const last = towns[towns.length - 1];
  const strip = (t: string) => t.replace(/(동|읍|면)$/, "");
  const s0 = towns.map(strip).find((x) => x && x !== n) ?? n;
  const firstOf = (p: string) => p.split(/(?<=[.])\s/)[0];

  /* ----- 제목 (레이아웃에서 " | 싱크모아"가 자동으로 붙음) ----- */

  const keyword = pick(
    ["싱크볼 교체", "사각싱크볼 교체", "싱크볼 설치", "사각싱크볼 설치", "인셋 싱크볼 교체", "싱크대 볼 교체", "싱크볼 시공"],
    seed("kw")
  );
  const title = pick(
    [
      `${n} ${keyword}, ${m[0]}`,
      `${n} ${keyword} - ${sub[0]}·${m[0]}`,
      `${m[0]} | ${n} ${keyword}`,
      `${n} ${s0} ${keyword}: ${m[0]}`,
    ],
    seed("title")
  );

  const description = pick(
    [
      `${full} ${t0}·${t1} 싱크볼 교체 상담. ${firstOf(m[1])}`,
      `${firstOf(m[1])} ${n} 싱크볼 교체 전에 확인하세요. 설치비 17만원부터.`,
      `${n} 싱크볼 교체 안내: ${m[0]}, ${sub[0]}. ${towns.slice(0, 4).join(", ")} 방문 설치.`,
      `${t0}에서 ${last}까지 ${n} 사각싱크볼 설치. ${firstOf(sub[1])}`,
    ],
    seed("desc")
  );

  const heroCopy = pick(
    [
      `${t0}에서 ${last}까지,\n‘${m[0]}’부터 차근히 안내합니다.`,
      `${n} 주방 사진을 보내 주세요.\n${t1} 댁에 맞는 볼을 추려 드립니다.`,
      `‘${sub[0]}’ 고민이라면\n${n} ${t0} 주방 사진으로 확인해 보세요.`,
      `${full} ${t1} 주방,\n볼 하나만 새로 바꿔도 됩니다.`,
      `${last} 가정집부터 ${t0} 아파트까지\n${n} 방문을 상담합니다.`,
    ],
    seed("hero")
  );

  /* ----- AI 검색용 핵심 답변 ----- */

  const price = won(PRICE.installation);
  const answer = pick(
    [
      `${full} 싱크볼 교체 설치비는 ${price}부터이고 제품 값은 따로입니다. ${towns.join(", ")} 방문을 상담합니다.`,
      `${n}에서 볼만 바꾸는 작업은 ${price}에 제품 값을 더해 계산합니다. ${t0}, ${t1} 구멍 크기가 맞지 않을 때 타공비가 붙습니다.`,
      `${towns.join("·")} 어디든 기본 설치비는 ${price}입니다. ${n} 견적은 사진과 구멍 치수로 냅니다.`,
      `싱크대는 두고 볼만 새로 다는 ${n} 설치는 ${price}부터 시작합니다. ${last} 방문도 같은 기준입니다.`,
      `${t0} 주방에 사각싱크볼을 달 때 드는 돈은 제품 값과 설치비 ${price}입니다. ${full} 안에서는 같은 기준으로 안내합니다.`,
    ],
    seed("answer")
  );

  const nearText = nearNames.join(", ");
  const localFaq = pick<FaqItem>(
    [
      { q: `${last}도 방문하나요?`, a: `네. ${towns.join(", ")} 모두 ${n} 방문 범위입니다.` },
      { q: `${t1} 아파트도 가능한가요?`, a: `가능합니다. ${n} ${t0}와 마찬가지로 상판 사진을 먼저 봅니다.`.replace(`${t0}와`, josa(t0, "과")) },
      { q: `${n} 근처에 사는데 상담되나요?`, a: nearText ? `${nearText} 지역도 설치 페이지가 있습니다. 동네 이름을 알려 주세요.` : `${full} 안팎 어디인지 동네 이름을 알려 주세요.` },
      { q: `${t0} 설치 날짜는 어떻게 잡나요?`, a: `원하는 날을 두세 개 주시면 ${t1}, ${last} 일정과 이어 봅니다.` },
    ],
    seed("local")
  );

  return {
    short: n,
    full,
    regionName: loc.regionName,
    towns,
    near,
    title,
    description,
    keywords: [`${n} 싱크볼 교체`, `${n} 사각싱크볼`, ...towns.slice(0, 3).map((t) => `${strip(t)} 싱크볼 교체`)],
    h1Sub: m[0],
    heroCopy,
    answer,
    topics: [m, sub].map(([t, p]) => ({ t, p })),
    faq: [{ q: k.c[0], a: k.c[1] }, { q: k.d[0], a: k.d[1] }, localFaq],
    productOrder: seed("product") % 4,
  };
}

/** 지역 이름만 빠르게 필요할 때 (목록 링크 등) */
export function getDistrictShortName(
  regionSlug: string,
  districtSlug: string
) {
  const p = DISTRICT_PROFILES[`${regionSlug}/${districtSlug}`];
  const d = INSTALLATION_REGIONS[regionSlug]?.districts.find(
    (x) => x.slug === districtSlug
  );
  if (!d) return "";
  return p?.short ?? shortName(regionSlug, d.name);
}
