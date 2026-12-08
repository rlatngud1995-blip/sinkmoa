import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  INSTALLATION_REGIONS,
  getAllInstallationPaths,
} from "../../../data/installation-regions";
import {
  getDistrictContent,
  getDistrictShortName,
} from "../../../data/installation-content";
import {
  BRAND,
  BUSINESS_ID,
  BUSINESS_SCHEMA,
  CONTENT_UPDATED,
  PHONE,
  SITE_URL,
} from "../../../data/site";

const SITE = SITE_URL;

type Props = {
  params: Promise<{
    region: string;
    district: string;
  }>;
};

const PRODUCTS = [
  ["백조", "고니 8630", "390,000원", "780×400mm", "/IMG_1642.jpeg", "/products/baekjo"],
  ["리젠스", "8603 엠보", "420,000원", "780×400mm", "/IMG_1772.jpeg", "/products/regens"],
  ["벨라고", "BLE-858", "440,000원", "794×404mm", "/IMG_1757.jpeg", "/products/bellago"],
  ["아티잔", "DU858BLR", "420,000원", "794×400mm", "/IMG_1771.jpeg", "/products/artisan"],
];

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllInstallationPaths();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { region, district } = await params;
  const c = getDistrictContent(region, district);

  if (!c) return {};

  const url = `${SITE}/installation/${region}/${district}`;

  return {
    title: c.title,
    description: c.description,
    keywords: c.keywords,
    alternates: {
      canonical: url,
    },
    openGraph: {
      type: "website",
      locale: "ko_KR",
      url,
      siteName: BRAND,
      title: `${c.title} | ${BRAND}`,
      description: c.description,
      images: [
        {
          url: "/IMG_0395.jpeg",
          alt: "사각싱크볼 교체 시공 사진",
        },
      ],
    },
    robots: {
      index: true,
      follow: true,
    },
    other: {
      "geo.region": `KR`,
      "geo.placename": c.full,
    },
  };
}

export default async function InstallationPage({ params }: Props) {
  const { region, district } = await params;
  const c = getDistrictContent(region, district);

  if (!c) notFound();

  const regionData = INSTALLATION_REGIONS[region];
  const url = `${SITE}/installation/${region}/${district}`;
  const heading = `${c.short} 싱크볼 교체`;
  const nearHrefs = new Set(c.near.map((x) => x.href));

  const products = [
    ...PRODUCTS.slice(c.productOrder),
    ...PRODUCTS.slice(0, c.productOrder),
  ];

  const summary: [string, string][] = [["서비스 지역", c.towns.join(", ")]];
  if (c.near.length) {
    summary.push(["인접 지역", c.near.map((x) => x.label).join(", ")]);
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { ...BUSINESS_SCHEMA },
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: `${c.title} | ${BRAND}`,
        description: c.description,
        inLanguage: "ko-KR",
        dateModified: CONTENT_UPDATED,
        about: { "@id": `${url}#service` },
        breadcrumb: { "@id": `${url}#breadcrumb` },
      },
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name: `${c.short} 싱크볼 교체 및 사각싱크볼 설치`,
        serviceType: "싱크볼 교체",
        description: c.answer,
        provider: { "@id": BUSINESS_ID },
        areaServed: {
          "@type": "AdministrativeArea",
          name: c.full,
          containedInPlace: {
            "@type": "AdministrativeArea",
            name: c.regionName,
          },
          containsPlace: c.towns.map((t) => ({
            "@type": "Place",
            name: `${c.full} ${t}`,
          })),
        },
        offers: [
          {
            "@type": "Offer",
            name: "기본 싱크볼 설치",
            price: 170000,
            priceCurrency: "KRW",
            description: "기존 싱크볼 철거, 새 싱크볼 설치, 기존 수전·배수구 연결 포함",
          },
          { "@type": "Offer", name: "상판 타공", price: 50000, priceCurrency: "KRW" },
          { "@type": "Offer", name: "올스텐 배수구", price: 20000, priceCurrency: "KRW" },
          { "@type": "Offer", name: "6WAY 수전", price: 70000, priceCurrency: "KRW" },
        ],
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: BRAND, item: SITE },
          { "@type": "ListItem", position: 2, name: `${c.regionName} 싱크볼 설치`, item: `${SITE}/#regions` },
          { "@type": "ListItem", position: 3, name: heading, item: url },
        ],
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        mainEntity: c.faq.map((x) => ({
          "@type": "Question",
          name: x.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: x.a,
          },
        })),
      },
    ],
  };

  return (
    <main className="page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd),
        }}
      />

      <header>
        <div className="headerInner">
          <Link href="/" className="logo">
            SINKMOA
          </Link>

          <nav>
            <Link href="/#brands">상품</Link>
            <Link href="/#regions">설치지역</Link>
            <Link href="/order">견적문의</Link>
          </nav>
        </div>
      </header>

      <nav className="crumbs container" aria-label="현재 위치">
        <Link href="/">홈</Link>
        <span>›</span>
        <Link href="/#regions">{c.regionName} 설치지역</Link>
        <span>›</span>
        <strong>{heading}</strong>
      </nav>

      <section className="hero">
        <Image
          src="/IMG_0395.jpeg"
          alt="사각싱크볼 교체를 마친 주방 시공 사진"
          fill
          priority
          sizes="100vw"
        />

        <div className="shade" />

        <div className="heroText">
          <p className="label">{c.full}</p>

          <h1>
            {heading}
            <br />
            {c.h1Sub}
          </h1>

          <p className="pre">{c.heroCopy}</p>

          <Link href="/order">설치 견적 문의 ↗</Link>
        </div>
      </section>

      <section className="summary section" aria-labelledby="summary-title">
        <div className="container">
          <h2 id="summary-title">{c.short} 요약</h2>

          <p className="answer">
            {c.answer} <Link href="/guide">포함 작업·옵션 가격·작업 순서 보기 ↗</Link>
          </p>

          <dl className="facts">
            {summary.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>

          <time className="updated" dateTime={CONTENT_UPDATED}>{CONTENT_UPDATED}</time>
        </div>
      </section>

      <section className="intro section">
        <div className="container">
          {c.topics.map((x) => (
            <article className="topic" key={x.t}>
              <h2>{x.t}</h2>
              <p className="copy">{x.p}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2>시공 전후</h2>

          <div className="beforeAfter">
            <div>
              <Image
                src="/IMG_0305.jpeg"
                alt="교체 전 기존 싱크볼"
                fill
                sizes="50vw"
              />
              <span>전</span>
            </div>

            <div>
              <Image
                src="/IMG_0395.jpeg"
                alt="사각싱크볼 교체 후 모습"
                fill
                sizes="50vw"
              />
              <span>후</span>
            </div>
          </div>
        </div>
      </section>

      <section className="products section">
        <div className="container">
          <h2>{c.short} 추천 제품</h2>

          <div className="productsGrid">
            {products.map(([brand, name, price, cutout, image, href]) => (
              <Link href={href} key={name} className="product">
                <div className="productImage">
                  <Image
                    src={image}
                    alt={`${brand} ${name} 사각싱크볼`}
                    fill
                    sizes="25vw"
                  />
                </div>

                <div className="productText">
                  <span>{brand}</span>
                  <h3>{name}</h3>
                  <p>{price}</p>
                  <small>타공 {cutout}</small>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2>{c.short} 질문과 답</h2>

          <div className="faq">
            {c.faq.map((item) => (
              <article key={item.q}>
                <h3>{item.q}</h3>
                <p>{item.a}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <nav className="areas section" aria-label="다른 설치 지역">
        <div className="container">
          {c.near.length > 0 && (
            <>
              <h2>{c.short} 인근 시공 지역</h2>

              <div className="areaGrid nearGrid">
                {c.near.map((x) => (
                  <Link key={x.href} href={x.href}>
                    {x.label} 싱크볼 교체 ↗
                  </Link>
                ))}
              </div>
            </>
          )}

          <h2>{c.regionName} 다른 설치 지역</h2>

          <div className="areaGrid">
            {regionData.districts
              .filter((x) => x.slug !== district)
              .filter((x) => !nearHrefs.has(`/installation/${region}/${x.slug}`))
              .map((x) => (
                <Link
                  key={x.slug}
                  href={`/installation/${region}/${x.slug}`}
                >
                  {getDistrictShortName(region, x.slug)} 싱크볼 ↗
                </Link>
              ))}
          </div>
        </div>
      </nav>

      <section className="cta">
        <h2>{c.short} 상담</h2>


        <Link href="/order">설치 견적 문의하기 ↗</Link>
      </section>

      <footer>
        <div className="container">
          <strong>SINKMOA 싱크모아</strong>
          <p>사각싱크볼 판매 및 싱크볼 교체·설치 · 문의 {PHONE}</p>
          <p>서울 · 경기 · 인천 · 충남 · 충북</p>
        </div>
      </footer>

      <style>{`
        *{box-sizing:border-box}
        body{margin:0}
        .page{color:#19262b;background:#fff;font-family:Arial,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;word-break:keep-all}
        .page a{text-decoration:none}
        .container{width:min(calc(100% - 40px),1150px);margin:auto}
        .label{margin:0 0 16px;color:#a88f6c;font-size:10px;font-weight:700;letter-spacing:.18em}
        header{background:#111a1e}
        .headerInner{width:min(calc(100% - 40px),1250px);height:68px;margin:auto;display:flex;align-items:center;justify-content:space-between}
        .logo{color:#fff;font-size:18px;font-weight:700;letter-spacing:.2em}
        header nav{display:flex;gap:22px}
        header nav a{color:#ddd;font-size:14px}
        .hero{position:relative;min-height:540px;display:flex;align-items:center;overflow:hidden}
        .hero>img{object-fit:cover}
        .shade{position:absolute;inset:0;background:linear-gradient(90deg,rgba(8,15,18,.88),rgba(8,15,18,.45),rgba(8,15,18,.12))}
        .heroText{position:relative;z-index:2;width:min(calc(100% - 40px),1150px);margin:auto;color:#fff}
        .heroText h1{margin:0;font-size:clamp(38px,5vw,64px);line-height:1.25;font-weight:400;letter-spacing:-.05em}
        .heroText>p:not(.label){color:#ddd;font-size:16px;line-height:1.9;margin:22px 0 27px}
        .heroText>a,.cta>a{display:inline-block;padding:15px 19px;background:#c4b49a;color:#19262b;font-size:12px;font-weight:700}
        .section{padding:80px 0}
        h2{margin:0;font-size:clamp(29px,4vw,45px);font-weight:400;line-height:1.4;letter-spacing:-.04em}
        .copy{max-width:800px;margin:18px 0 0;color:#4a4a4a;font-size:16px;line-height:2}
        .copy+.copy{margin-top:12px}
        .pre{white-space:pre-line}
        .crumbs{display:flex;gap:8px;align-items:center;padding:12px 0;font-size:13px;color:#666}
        .crumbs a{color:#666}
        .crumbs strong{color:#19262b;font-weight:600}
        .summary{padding-bottom:20px}
        .answer{max-width:820px;margin:22px 0 0;padding:18px 20px;border-left:3px solid #a88f6c;background:#faf9f6;font-size:16px;line-height:1.9}
        .facts{margin:22px 0 0;border-top:1px solid #e4ddd2}
        .facts div{display:grid;grid-template-columns:140px 1fr;gap:12px;padding:13px 0;border-bottom:1px solid #e4ddd2}
        .facts dt{font-size:14px;font-weight:700;color:#7d6745}
        .facts dd{margin:0;font-size:15px;line-height:1.7;color:#444}
        .updated{display:block;margin:14px 0 0;color:#777;font-size:12px}
        .topic+.topic{margin-top:44px}
        .answer a{color:#7d6745;font-weight:700}
        .nearGrid+h2{margin-top:46px}
        .nearGrid a{border-color:#c4b49a;font-weight:700}
        .products,.areas{background:#f7f5f0}
        .beforeAfter{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:30px}
        .beforeAfter>div{position:relative;aspect-ratio:1.5;overflow:hidden}
        .beforeAfter img{object-fit:cover}
        .beforeAfter span{position:absolute;top:12px;left:12px;padding:6px 10px;background:#19262bd9;color:#fff;font-size:13px}
        .productsGrid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:30px}
        .product{background:#fff;color:#19262b}
        .productImage{position:relative;aspect-ratio:1.25}
        .productImage img{object-fit:contain;padding:10px}
        .productText{padding:15px}
        .productText span{color:#7d6745;font-size:12px}
        .productText h3{margin:6px 0 10px;font-size:15px}
        .productText p{margin:0;font-size:14px;font-weight:700}
        .productText small{color:#666;font-size:12px}
        .faq{margin-top:30px;border-top:1px solid #ddd}
        .faq article{padding:21px 0;border-bottom:1px solid #ddd}
        .faq h3{margin:0 0 8px;font-size:17px}
        .faq p{margin:0;max-width:800px;color:#4a4a4a;font-size:15px;line-height:1.9}
        .areaGrid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:30px}
        .areaGrid a{padding:12px;background:#fff;border:1px solid #e4ddd2;color:#19262b;font-size:13px}
        .cta{padding:75px 20px;background:#19262b;color:#fff;text-align:center}
        .cta h2{color:#fff}
        .cta>p:not(.label){color:#c5ccca;font-size:11px;line-height:1.9;margin:18px 0 24px}
        footer{padding:40px 0;background:#10181c;color:#fff}
        footer strong{letter-spacing:.18em}
        footer p{color:#aaa;font-size:9px}
        @media(max-width:700px){
          header nav a:not(:last-child){display:none}
          .hero{min-height:490px}
          .heroText h1{font-size:34px}
          .section{padding:58px 0}
          h2{font-size:27px}
          .productsGrid,.areaGrid{grid-template-columns:1fr 1fr}
            .beforeAfter{grid-template-columns:1fr}
              .productText{padding:11px}
          .productText h3{font-size:14px}
          .areaGrid a{padding:10px 8px}
          .facts div{grid-template-columns:1fr;gap:4px}
        }
      `}</style>
    </main>
  );
}
