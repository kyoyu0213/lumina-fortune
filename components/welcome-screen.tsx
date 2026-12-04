"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";

import { SpecialOccasionCard } from "@/components/special-occasion-card";
import { listColumnArticles } from "@/lib/columns";
import { isSectionRecentlyUpdated } from "@/lib/section-updates";
import { BRAND } from "@/lib/brand";
import { trackEvent } from "@/lib/analytics/track";
import { getInitialBirthdate } from "@/lib/profile/getProfile";
import { getSpecialOccasionEvent, type SpecialOccasionEvent } from "@/lib/special-occasions";
import {
  getJstDateKey,
  getVisitStreakForVisitor,
  makeVisitorKey,
  updateVisitStreakForVisitor,
  type VisitStreakRecord,
} from "@/lib/visit-streak";

const TAROT_HREF = "/?start=tarot";
const TarotContext = createContext<(() => void) | undefined>(undefined);

const PROFILE_STORAGE_KEY = "lumina_profile";
const DEFAULT_WHISPER_MESSAGE = `今日は「整えること」が鍵になる日。
小さな違和感を見逃さないことで、
次の選択が静かに見えてきます。`;

type NavigationCard = {
  title: string;
  description: string;
  href: string;
  ctaLabel: string;
  badge?: string;
  /** 新着・更新カードに「NEW!」バッジを表示する */
  isNew?: boolean;
  ctaStyle?: "default" | "gold-button";
};

type SectionGroup = {
  id: string;
  eyebrow?: string;
  title: string;
  description?: string;
  items: NavigationCard[];
  backgroundImage?: string;
  backgroundOverlayClassName?: string;
  sectionImage?: string;
};

const heroActions = [
  { label: "今日の運勢", href: "/daily-fortune", tone: "primary" as const, target: "hero_today_fortune" },
  { label: "恋愛占い", href: "/uranai/kataomoi", tone: "secondary" as const, target: "hero_love" },
  { label: "タロット占い", href: TAROT_HREF, tone: "secondary" as const, target: "hero_tarot" },
];

const loveFortuneSection: SectionGroup = {
  id: "love-fortune",
  eyebrow: "Love",
  title: "恋愛占い",
  description: "恋の悩みに寄り添う5つの占い",
  items: [
    { title: "片思い占い", description: "恋の行方と進展のきっかけ", href: "/uranai/kataomoi", ctaLabel: "カードを引く" },
    { title: "あの人の気持ち占い", description: "相手の本音と今の距離感", href: "/uranai/kare-no-kimochi", ctaLabel: "カードを引く" },
    { title: "復縁占い", description: "復縁の可能性と流れ", href: "/uranai/fukuen", ctaLabel: "カードを引く" },
    { title: "相性占い", description: "二人の相性とアドバイス", href: "/compatibility", ctaLabel: "生年月日で占う" },
    { title: "結婚占い", description: "結婚の時期とご縁の流れ", href: "/marriage-timing", ctaLabel: "生年月日で占う" },
  ],
  sectionImage: "/gazou/tarot2.png",
};

const fortuneSection: SectionGroup = {
  id: "fortune-tarot",
  eyebrow: "Fortune",
  title: "運勢占い",
  description: "日々の流れを整える5つの占い",
  items: [
    { title: "毎日の運勢", description: "今日の流れとヒント", href: "/daily-fortune", ctaLabel: "生年月日で占う" },
    { title: "毎月の運勢", description: "今月のテーマと過ごし方", href: "/fortune-monthly", ctaLabel: "生年月日で占う" },
    { title: "2026年の運勢", description: "一年全体の流れ", href: "/fortune-2026", ctaLabel: "生年月日で占う" },
    { title: "光の暦カレンダー", description: "月の満ち欠けと開運日", href: "/calendar", ctaLabel: "カレンダーを見る" },
    { title: "基本性格", description: "生年月日から本質を読み解く", href: "/basic-personality", ctaLabel: "生年月日で占う" },
  ],
  sectionImage: "/gazou/unsei2.png",
};

const firstVisitSection: SectionGroup = {
  id: "first-visit",
  eyebrow: "Guide",
  title: "はじめての方へ",
  items: [
    { title: "初めての方へ", description: "", href: "/profile", ctaLabel: "プロフィールを登録" },
    { title: "ルミナについて", description: "", href: "/library/world", ctaLabel: "読む" },
    { title: "相性占い", description: "", href: "/compatibility", ctaLabel: "見る" },
  ],
};

const mansionSection: SectionGroup = {
  id: "mansion",
  eyebrow: "Mansion",
  title: "白の館をめぐる",
  description: "体験と実践のコーナー",
  items: [
    { title: "光のワーク", description: "日常を整える小さな実践", href: "/light-work", ctaLabel: "" },
    { title: "未来の手紙", description: "未来の自分へのメッセージ", href: "/future-letter", ctaLabel: "" },
    { title: "音の休息室", description: "心癒される音楽と瞑想の時間", href: "/healing", ctaLabel: "" },
    { title: "光の願いの庭", description: "小さな願いを残せる場所", href: "/wish-garden", ctaLabel: "" },
  ],
  backgroundImage: "/gazou/sasayaki.jpg",
  backgroundOverlayClassName: "bg-[linear-gradient(135deg,rgba(255,250,244,0.62),rgba(247,240,232,0.68))]",
};

const recordsSection: SectionGroup = {
  id: "records",
  eyebrow: "Records",
  title: "白の書庫",
  description: "読みものと待ち受け",
  backgroundImage: "/gazou/hondana.png",
  backgroundOverlayClassName: "bg-[linear-gradient(135deg,rgba(255,251,243,0.56),rgba(247,241,231,0.62))]",
  items: [
    { title: "白の庭の記録", description: "白の館とルミナについて", href: "/library/records", ctaLabel: "" },
    { title: "ルミナの鑑定書", description: "恋に迷った夜に読む、小さな魔法の本たち", href: "/library/kanteisho", ctaLabel: "" },
    { title: "羽根ペンの部屋（コラム）", description: "心を落ち着ける読み物", href: "/columns", ctaLabel: "" },
    { title: "光の待ち受け", description: "静かな光を受け取る待ち受け", href: "/lucky-wallpapers", ctaLabel: "" },
    { title: "月灯りの間", description: "限定動画を公開", href: "/library/limited-video", ctaLabel: "" },
    { title: "魔女たちの日常", description: "白の庭に暮らす魔女たちの、小さな物語", href: "/manga", ctaLabel: "" },
    { title: "羽根の広場", description: "今日も鳥たちが集まって、おしゃべりをしている。", href: "/manga/birds", ctaLabel: "" },
  ],
};

const consultationSection: SectionGroup = {
  id: "consultation",
  eyebrow: "Consultation",
  title: "個人相談・手紙",
  items: [
    { title: "ルミナへの手紙", description: "今の気持ちを言葉にして届けます。", href: "/letter", ctaLabel: "" },
    { title: "個人鑑定のご依頼", description: "恋愛や仕事を個別に相談できます。", href: "/consultation", ctaLabel: "" },
  ],
  backgroundImage: "/gazou/tarot.png",
  backgroundOverlayClassName: "bg-[linear-gradient(135deg,rgba(255,250,244,0.62),rgba(247,240,232,0.68))]",
};

const voiceSection = {
  id: "voice",
  eyebrow: "Voice",
  title: "声で話したい夜に",
  description: "声を必要とされる方のために、信頼できる場所をご案内します。",
  card: { title: "ルミナが信頼する電話鑑定", description: "今夜すぐ声で話したい方へ。", href: "/voice" },
  backgroundImage: "/gazou/phone.png",
  backgroundOverlayClassName: "bg-[linear-gradient(135deg,rgba(255,250,244,0.62),rgba(247,240,232,0.68))]",
};

// 診断コンテンツ（「今日のおすすめ診断」「人気の診断」で共通利用）
type Diagnosis = {
  id: string;
  name: string;
  /** カード・おすすめ用の短い説明 */
  short: string;
  href: string;
  /** バナー画像（/public からの絶対パス） */
  image: string;
  /** 計測イベント名 */
  event: string;
  /** 計測ラベル */
  label: string;
};

const DIAGNOSES: Diagnosis[] = [
  {
    id: "witch",
    name: "魔女タイプ診断",
    short: "あなたの魂に宿る魔女の物語",
    href: "/majyosindan",
    image: "/majyosindan/Top.png",
    event: "majyosindan_banner_click",
    label: "majyosindan_banner",
  },
  {
    id: "bird",
    name: "鳥タイプ診断",
    short: "あなたによく似た鳥を見つけよう",
    href: "/bird",
    image: "/gazou/bird/Top.png",
    event: "bird_banner_click",
    label: "bird_banner",
  },
  {
    id: "pastlife",
    name: "前世診断",
    short: "魂に刻まれた過去の物語",
    href: "/pastlife",
    image: "/images/pastlife/top.png",
    event: "pastlife_banner_click",
    label: "pastlife_banner",
  },
  {
    id: "aura",
    name: "オーラカラー診断",
    short: "あなたを包む光は何色？",
    href: "/aura",
    image: "/gazou/aura/Top.png",
    event: "aura_banner_click",
    label: "aura_banner",
  },
];

const socialLinks = [
  { name: "TikTok", href: "https://www.tiktok.com/@luminousmagic0?_r=1&_t=ZS-94P8u7q3O5g", ariaLabel: "TikTokを開く" },
  { name: "Instagram", href: "https://www.instagram.com/luminousmagic0?igsh=MXZqNmtkazllZHpqNg%3D%3D&utm_source=qr", ariaLabel: "Instagramを開く" },
  { name: "X", href: "https://x.com/lumina_uranai", ariaLabel: "Xを開く" },
  { name: "YouTube", href: "https://youtube.com/channel/UCgmijIrv50RWonl2XgO8fiA?si=k60PNOj1RXFB3wcG", ariaLabel: "YouTubeを開く" },
] as const;

type FeatherIconProps = {
  size?: "small" | "large";
  dimmed?: boolean;
  alt?: string;
};

function BridgeSocialIcon({ name }: { name: (typeof socialLinks)[number]["name"] }) {
  if (name === "TikTok") {
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
        <path d="M14.1 3c.4 1.8 1.4 2.9 3.3 3.1v2.4a6.7 6.7 0 0 1-3.1-.8v6.3c0 2.8-2.2 5-5.1 5A5 5 0 0 1 4 14c0-2.8 2.3-5 5.1-5 .3 0 .7 0 1 .1v2.5a2.7 2.7 0 0 0-1-.2c-1.5 0-2.6 1.1-2.6 2.6 0 1.4 1.1 2.6 2.6 2.6 1.4 0 2.6-1.1 2.6-2.6V3h2.4Z" />
      </svg>
    );
  }

  if (name === "Instagram") {
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
        <rect x="4" y="4" width="16" height="16" rx="4.2" />
      </svg>
    );
  }

  if (name === "X") {
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
      <rect x="3" y="6.5" width="18" height="11" rx="3.2" />
      <polygon points="11,10 11,14 15,12" className="fill-[#fffdf8]" />
    </svg>
  );
}

function SmartLink({ href, className, children }: { href: string; className: string; children: React.ReactNode }) {
  const onStartTarot = useContext(TarotContext);

  if (href === TAROT_HREF && onStartTarot) {
    return (
      <button type="button" onClick={onStartTarot} className={className}>
        {children}
      </button>
    );
  }

  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

function FeatherIcon({ size = "small", dimmed = false, alt = "" }: FeatherIconProps) {
  const wrapperClass = size === "large" ? "h-11 w-14" : "h-3 w-4";
  const imageClass = dimmed
    ? "object-contain opacity-[0.42] grayscale-[0.2] brightness-[1.04]"
    : "object-contain opacity-[0.8] brightness-[1.08] contrast-[1.1]";

  return (
    <span className={`relative block ${wrapperClass}`.trim()}>
      <Image
        src="/gazou/siroihane-removebg-preview.png"
        alt={alt}
        fill
        className={imageClass}
        sizes={size === "large" ? "56px" : "16px"}
        aria-hidden={alt ? undefined : true}
      />
    </span>
  );
}

function SectionHeader({ eyebrow, title, description }: Omit<SectionGroup, "id" | "items" | "backgroundImage" | "backgroundOverlayClassName">) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        {eyebrow ? <p className="text-[11px] tracking-[0.22em] text-[#8b7e6b] uppercase">{eyebrow}</p> : null}
        <h2 className="mt-1 text-2xl font-medium tracking-[0.04em] text-[#2f2a25] sm:text-[1.8rem]">{title}</h2>
      </div>
      {description ? <p className="max-w-xl text-sm leading-7 text-[#665d51] sm:text-right">{description}</p> : null}
    </div>
  );
}

// CTA クリック計測用のターゲットマッピング
const NAV_CARD_TARGETS: Record<string, { event: string; target: string }> = {
  "/uranai/kataomoi": { event: "fortune_started", target: "love_unrequited" },
  "/uranai/kare-no-kimochi": { event: "fortune_started", target: "love_feelings" },
  "/uranai/fukuen": { event: "fortune_started", target: "love_reconciliation" },
  "/compatibility": { event: "fortune_started", target: "love_compatibility" },
  "/marriage-timing": { event: "fortune_started", target: "love_marriage" },
  "/calendar": { event: "calendar_opened", target: "calendar_card" },
  "/profile": { event: "profile_started", target: "profile_card" },
  "/?start=tarot": { event: "tarot_started", target: "tarot_card" },
};

function NavigationCardItem({ item, featured = false, compact = false }: { item: NavigationCard; featured?: boolean; compact?: boolean }) {
  const handleCardClick = () => {
    const mapping = NAV_CARD_TARGETS[item.href];
    if (mapping) {
      void trackEvent(mapping.event, "/", mapping.target);
    }
  };

  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
    <div onClick={handleCardClick} className="h-full">
      <SmartLink
        href={item.href}
        className={`group relative flex h-full flex-col justify-between rounded-[1.35rem] border shadow-[0_14px_28px_-24px_rgba(82,69,53,0.24)] transition hover:-translate-y-0.5 hover:border-[#d2bd96] hover:bg-white/72 ${
          compact ? "min-h-0 px-4 py-2.5" : "min-h-[5.6rem] px-4 py-4 sm:min-h-[6rem]"
        } ${
          featured
            ? "border-[#d6c39d]/85 bg-[linear-gradient(160deg,rgba(255,252,246,0.7),rgba(245,236,219,0.62))]"
            : "border-[#e6dbc8]/85 bg-white/60"
        }`}
      >
        {item.isNew || isSectionRecentlyUpdated(item.href) ? (
          <span className="absolute -right-1.5 -top-1.5 z-10 inline-flex items-center rounded-full border border-white/70 bg-[linear-gradient(135deg,#e3b85a,#c1a062)] px-2 py-0.5 text-[10px] font-bold tracking-[0.06em] text-white shadow-[0_5px_12px_-4px_rgba(150,110,40,0.7)]">
            NEW!
          </span>
        ) : null}
        <div className={compact ? "flex items-center gap-3" : "flex flex-col"}>
          {!compact && item.badge ? <p className="mb-1.5 text-[11px] tracking-[0.16em] text-[#8d816f] uppercase">{item.badge}</p> : null}
          <h3 className={`font-medium leading-tight text-[#2e2a26] group-hover:text-[#5d513f] ${compact ? "text-sm" : "text-base sm:text-lg"}`}>{item.title}</h3>
          {compact ? (
            item.description ? <p className="text-[12px] leading-5 text-[#7a7063]">{item.description}</p> : null
          ) : (
            <p className="mt-1.5 text-[13px] leading-5 text-[#7a7063]">{item.description}</p>
          )}
          {compact ? (
            item.ctaLabel ? <p className="ml-auto shrink-0 text-[12px] font-medium tracking-[0.08em] text-[#b09a6f] group-hover:text-[#9a8455]">{item.ctaLabel} →</p> : null
          ) : null}
        </div>
        {compact ? null : (
          item.ctaLabel ? (
            item.ctaStyle === "gold-button" ? (
              <span className="mt-3 inline-flex items-center justify-center rounded-full border border-[#c7ab73]/90 bg-[#c1a062] px-5 py-2 text-sm font-medium text-white transition group-hover:bg-[#b59558]">{item.ctaLabel}</span>
            ) : (
              <p className="mt-3 text-[12px] font-medium tracking-[0.08em] text-[#b09a6f] group-hover:text-[#9a8455]">{item.ctaLabel} →</p>
            )
          ) : null
        )}
      </SmartLink>
    </div>
  );
}

function CardSection({ section, columns = "three", compact = false }: { section: SectionGroup; columns?: "two" | "three"; compact?: boolean }) {
  // スマホ: 横スクロール、PC: グリッド
  const gridClass =
    section.id === "love-fortune" || section.id === "fortune-tarot"
      ? "flex gap-3 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-2 sm:overflow-visible sm:pb-0 lg:grid-cols-3 xl:grid-cols-5 [&>*]:min-w-[260px] [&>*]:shrink-0 sm:[&>*]:min-w-0 sm:[&>*]:shrink"
      : section.id === "first-visit"
        ? "flex gap-3 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-3 sm:overflow-visible sm:pb-0 [&>*]:min-w-[260px] [&>*]:shrink-0 sm:[&>*]:min-w-0 sm:[&>*]:shrink"
        : section.id === "mansion"
          ? "flex gap-3 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-2 sm:overflow-visible sm:pb-0 xl:grid-cols-4 [&>*]:min-w-[260px] [&>*]:shrink-0 sm:[&>*]:min-w-0 sm:[&>*]:shrink"
          : section.id === "records"
            ? "flex gap-3 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-2 sm:overflow-visible sm:pb-0 xl:grid-cols-4 [&>*]:min-w-[260px] [&>*]:shrink-0 sm:[&>*]:min-w-0 sm:[&>*]:shrink"
          : section.id === "consultation"
            ? "flex gap-3 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-2 sm:overflow-visible sm:pb-0 [&>*]:min-w-[260px] [&>*]:shrink-0 sm:[&>*]:min-w-0 sm:[&>*]:shrink"
          : columns === "two"
            ? "grid grid-cols-1 gap-4 md:grid-cols-2"
            : "grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3";

  return (
    <section id={section.id} className="relative mx-auto w-full max-w-6xl px-4">
      <div className={`relative overflow-hidden rounded-[2rem] border border-[#ebe1cf]/80 bg-[rgba(255,252,247,0.58)] shadow-[0_18px_32px_-30px_rgba(82,69,53,0.24)] backdrop-blur-[1px] ${compact ? "px-5 py-3 sm:px-8 sm:py-4" : "px-5 py-6 sm:px-8 sm:py-7"}`}>
        {section.backgroundImage ? (
          <div className="pointer-events-none absolute inset-0">
            <Image src={section.backgroundImage} alt="" fill className="object-cover opacity-[0.82]" sizes="(max-width: 768px) 100vw, 1200px" />
            <div className={`absolute inset-0 ${section.backgroundOverlayClassName ?? "bg-[rgba(255,252,246,0.74)]"}`} />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_12%_18%,rgba(255,255,255,0.34),transparent_34%),radial-gradient(circle_at_86%_76%,rgba(231,214,181,0.18),transparent_28%)]" />
          </div>
        ) : null}
        <div className="relative z-10">
          {section.sectionImage ? (
            <div className="flex flex-col gap-5 md:flex-row md:items-stretch">
              <div className="relative mx-auto aspect-[4/5] w-[60%] shrink-0 overflow-hidden rounded-2xl border border-[#e2d6c0]/60 shadow-[0_12px_32px_-12px_rgba(82,69,53,0.18)] md:mx-0 md:aspect-auto md:w-[200px]">
                <Image src={section.sectionImage} alt="" fill className="object-cover" sizes="(max-width: 768px) 60vw, 200px" />
                <div className="pointer-events-none absolute inset-0 rounded-2xl bg-white/20" />
              </div>
              <div className="flex-1">
                <SectionHeader eyebrow={section.eyebrow} title={section.title} description={section.description} />
                <div className="mt-4 flex gap-3 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-2 sm:overflow-visible sm:pb-0 lg:grid-cols-3 [&>*]:min-w-[260px] [&>*]:shrink-0 sm:[&>*]:min-w-0 sm:[&>*]:shrink">
                  {section.items.map((item, index) => (
                    <NavigationCardItem key={item.href} item={item} featured={index === 0 && columns === "two"} compact={compact} />
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <>
              {compact ? null : <SectionHeader eyebrow={section.eyebrow} title={section.title} description={section.description} />}
              <div className={`${compact ? "" : "mt-4 "}${gridClass}`}>
                {section.items.map((item, index) => (
                  <NavigationCardItem key={item.href} item={item} featured={index === 0 && columns === "two"} compact={compact} />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

function VoiceSection() {
  const handleClick = () => {
    void trackEvent("voice_card_clicked", "/", "voice_card");
  };

  return (
    <section id={voiceSection.id} className="relative mx-auto w-full max-w-6xl px-4">
      <div className="relative overflow-hidden rounded-[1.6rem] border border-[#ebe1cf]/80 bg-[rgba(255,252,247,0.58)] shadow-[0_14px_24px_-26px_rgba(82,69,53,0.22)] backdrop-blur-[1px] px-4 py-3 sm:px-6 sm:py-3.5">
        <div className="pointer-events-none absolute inset-0">
          <Image src={voiceSection.backgroundImage} alt="" fill className="object-cover opacity-[0.82]" sizes="(max-width: 768px) 100vw, 1200px" />
          <div className={`absolute inset-0 ${voiceSection.backgroundOverlayClassName}`} />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_12%_18%,rgba(255,255,255,0.34),transparent_34%),radial-gradient(circle_at_86%_76%,rgba(231,214,181,0.18),transparent_28%)]" />
        </div>
        <div className="relative z-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-5">
          <div className="min-w-0 sm:flex-1">
            <p className="text-[11px] tracking-[0.22em] text-[#8b7e6b] uppercase">{voiceSection.eyebrow}</p>
            <h2 className="mt-0.5 text-lg font-medium tracking-[0.04em] text-[#2f2a25] sm:text-xl">{voiceSection.title}</h2>
            <p className="mt-1 text-[13px] leading-6 text-[#665d51]">{voiceSection.description}</p>
          </div>
          <Link
            href={voiceSection.card.href}
            onClick={handleClick}
            className="group flex w-full shrink-0 flex-col justify-center rounded-[1.1rem] border border-[#d6c39d]/85 bg-[linear-gradient(160deg,rgba(255,252,246,0.7),rgba(245,236,219,0.62))] px-4 py-2.5 shadow-[0_10px_22px_-22px_rgba(82,69,53,0.24)] transition hover:-translate-y-0.5 hover:border-[#d2bd96] hover:bg-white/72 sm:w-[300px]"
          >
            <h3 className="text-[15px] font-medium leading-tight text-[#2e2a26] group-hover:text-[#5d513f]">{voiceSection.card.title}</h3>
            <p className="mt-0.5 text-[12px] leading-5 text-[#7a7063]">{voiceSection.card.description}</p>
          </Link>
        </div>
      </div>
    </section>
  );
}

type WelcomeScreenProps = {
  initialDailyWhisper?: string;
  serverBirthdate?: string | null;
  onStartTarot?: () => void;
};

/** 羽根ペンの部屋ショーケース（Top用：最新4本表示） */
function ColumnShowcase() {
  const articles = listColumnArticles().slice(0, 4);
  if (articles.length === 0) return null;

  const CATEGORY_LABELS: Record<string, string> = {
    仕事: "仕事", 失恋: "恋愛", 不安: "不安", 願い: "願い", 占い: "占い",
  };

  return (
    <section id="column-showcase" className="relative mx-auto w-full max-w-6xl px-4">
      <div className="relative overflow-hidden rounded-[2rem] border border-[#ebe1cf]/80 bg-[rgba(255,252,247,0.58)] shadow-[0_18px_32px_-30px_rgba(82,69,53,0.24)] backdrop-blur-[1px] px-5 py-6 sm:px-8 sm:py-7">
        <div className="pointer-events-none absolute inset-0">
          <Image src="/gazou/syoko.png" alt="" fill className="object-cover opacity-[0.82]" sizes="(max-width: 768px) 100vw, 1200px" />
          <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,251,243,0.56),rgba(247,241,231,0.62))]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_12%_18%,rgba(255,255,255,0.34),transparent_34%),radial-gradient(circle_at_86%_76%,rgba(231,214,181,0.18),transparent_28%)]" />
        </div>

        <div className="relative z-10">
          <motion.div initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4 }}>
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#8d7f69]">Column</p>
            <h2 className="mt-2 text-2xl font-medium tracking-[0.04em] text-[#2f2a25] sm:text-[1.7rem]">羽根ペンの部屋</h2>
            <p className="mt-1 text-sm leading-7 text-[#6b6053]">あなたの恋に寄り添う読みもの</p>
          </motion.div>

          {/* PC: 2×2グリッド / スマホ: 横スクロール */}
          <div className="mt-5 hidden gap-3 sm:grid sm:grid-cols-2">
            {articles.map((article) => (
              <Link
                key={article.slug}
                href={`/columns/${article.slug}`}
                className="group relative flex overflow-hidden rounded-2xl border border-[#e1d5bf]/60 bg-white/65 shadow-[0_8px_20px_-16px_rgba(82,69,53,0.14)] transition hover:bg-[#fff8ed]/80"
              >
                {article.isNew ? (
                  <span className="absolute right-2 top-2 z-10 inline-flex items-center rounded-full border border-white/70 bg-[linear-gradient(135deg,#e3b85a,#c1a062)] px-2 py-0.5 text-[10px] font-bold tracking-[0.06em] text-white shadow-[0_5px_12px_-4px_rgba(150,110,40,0.7)]">
                    NEW!
                  </span>
                ) : null}
                {article.heroImage ? (
                  <div className="relative h-auto w-[100px] shrink-0">
                    <Image src={article.heroImage} alt="" fill className="object-cover" sizes="100px" />
                    <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(255,248,237,0.25),rgba(232,218,195,0.18))]" />
                  </div>
                ) : null}
                <div className="flex flex-1 flex-col px-3 py-3">
                  <span className="self-start rounded-full border border-[#d8c8ab]/60 bg-[#fff8ed]/80 px-2 py-0.5 text-[10px] font-medium text-[#7f725f]">
                    {CATEGORY_LABELS[article.category] ?? "コラム"}
                  </span>
                  <p className="mt-1 line-clamp-2 text-[0.82rem] font-medium leading-snug text-[#2e2a26] group-hover:text-[#4a3f2f]">
                    {article.title}
                  </p>
                  <p className="mt-1 line-clamp-1 text-[0.75rem] text-[#8a7d6e]">
                    {article.lead.slice(0, 50)}…
                  </p>
                </div>
              </Link>
            ))}
          </div>

          {/* スマホ: 横スクロール */}
          <div className="mt-5 flex gap-3 overflow-x-auto pb-2 sm:hidden [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {articles.map((article) => (
              <Link
                key={article.slug}
                href={`/columns/${article.slug}`}
                className="group relative flex w-[280px] shrink-0 overflow-hidden rounded-2xl border border-[#e1d5bf]/60 bg-white/65 shadow-[0_8px_20px_-16px_rgba(82,69,53,0.14)] transition hover:bg-[#fff8ed]/80"
              >
                {article.isNew ? (
                  <span className="absolute right-2 top-2 z-10 inline-flex items-center rounded-full border border-white/70 bg-[linear-gradient(135deg,#e3b85a,#c1a062)] px-2 py-0.5 text-[10px] font-bold tracking-[0.06em] text-white shadow-[0_5px_12px_-4px_rgba(150,110,40,0.7)]">
                    NEW!
                  </span>
                ) : null}
                {article.heroImage ? (
                  <div className="relative h-auto w-[90px] shrink-0">
                    <Image src={article.heroImage} alt="" fill className="object-cover" sizes="90px" />
                    <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(255,248,237,0.25),rgba(232,218,195,0.18))]" />
                  </div>
                ) : null}
                <div className="flex flex-1 flex-col px-3 py-3">
                  <span className="self-start rounded-full border border-[#d8c8ab]/60 bg-[#fff8ed]/80 px-2 py-0.5 text-[10px] font-medium text-[#7f725f]">
                    {CATEGORY_LABELS[article.category] ?? "コラム"}
                  </span>
                  <p className="mt-1 line-clamp-2 text-[0.82rem] font-medium leading-snug text-[#2e2a26]">
                    {article.title}
                  </p>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-5 text-center">
            <Link
              href="/columns"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#c6b497]/70 bg-[linear-gradient(160deg,rgba(255,252,246,0.96),rgba(247,239,226,0.92))] px-5 py-2.5 text-[13px] font-medium tracking-[0.02em] text-[#675b4a] shadow-[0_10px_22px_-18px_rgba(82,69,53,0.35)] transition hover:border-[#bca883]/85 hover:bg-[#faf3e7]"
            >
              すべてのコラムを読む →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

// 🔮 人気の診断（PC: 4列 / スマホ: 2×2 のカード）
function PopularDiagnosesSection() {
  return (
    <section className="relative mx-auto w-full max-w-6xl px-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-[11px] tracking-[0.22em] text-[#8b7e6b] uppercase">Popular</p>
          <h2 className="mt-1 text-2xl font-medium tracking-[0.04em] text-[#2f2a25] sm:text-[1.8rem]">🔮 人気の診断</h2>
        </div>
        <p className="max-w-xl text-sm leading-7 text-[#665d51] sm:text-right">白の魔女ルミナが導く4つの診断</p>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {DIAGNOSES.map((diagnosis) => (
          <Link
            key={diagnosis.id}
            href={diagnosis.href}
            onClick={() => void trackEvent(diagnosis.event, "/", `popular_${diagnosis.label}`)}
            aria-label={diagnosis.name}
            className="group flex flex-col overflow-hidden rounded-2xl border border-[#e6dac7]/85 bg-white/70 shadow-[0_14px_28px_-24px_rgba(82,69,53,0.3)] transition hover:-translate-y-0.5 hover:bg-[#fff8ed]/85"
          >
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#f6efe1]">
              <Image
                src={diagnosis.image}
                alt={diagnosis.name}
                fill
                className="object-cover transition duration-500 group-hover:scale-[1.04]"
                sizes="(max-width: 768px) 50vw, 280px"
              />
            </div>
            <div className="flex flex-1 flex-col px-3 py-3 text-center">
              <h3 className="text-sm font-medium text-[#2e2a26] sm:text-base">{diagnosis.name}</h3>
              <p className="mt-1 text-[12px] leading-5 text-[#7a7063] sm:text-[13px]">{diagnosis.short}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function WelcomeScreen({ initialDailyWhisper, serverBirthdate = null, onStartTarot }: WelcomeScreenProps) {
  const dailyWhisper = initialDailyWhisper?.trim() || DEFAULT_WHISPER_MESSAGE;
  const [featherNotice, setFeatherNotice] = useState<string | null>(null);
  const [specialOccasion, setSpecialOccasion] = useState<SpecialOccasionEvent | null>(() =>
    getSpecialOccasionEvent(serverBirthdate)
  );
  const [visitStreak, setVisitStreak] = useState<VisitStreakRecord>({
    streak: 1,
    lastVisited: "",
    monthKey: "",
    monthlyVisitCount: 1,
    monthlyClaimed: false,
  });
  const [visitorName, setVisitorName] = useState<string>("ゲスト");
  const [isFirstVisit, setIsFirstVisit] = useState(false);

  useEffect(() => {
    setSpecialOccasion(getSpecialOccasionEvent(getInitialBirthdate(serverBirthdate)));
  }, [serverBirthdate]);

  useEffect(() => {
    let timeoutId: number | null = null;

    try {
      const rawProfile = localStorage.getItem(PROFILE_STORAGE_KEY);
      const profile = rawProfile ? (JSON.parse(rawProfile) as { nickname?: string }) : {};
      const nickname = typeof profile.nickname === "string" && profile.nickname.trim() ? profile.nickname.trim() : "";
      if (nickname) setVisitorName(nickname);
      const hasVisited = localStorage.getItem("lumina_has_visited");
      if (!hasVisited) {
        setIsFirstVisit(true);
        localStorage.setItem("lumina_has_visited", "1");
      }
      const visitorKey = makeVisitorKey(nickname);
      const previous = getVisitStreakForVisitor(localStorage, visitorKey);
      const next = updateVisitStreakForVisitor(localStorage, visitorKey);
      const earnedToday = previous?.lastVisited !== getJstDateKey();

      timeoutId = window.setTimeout(() => {
        setVisitStreak(next);
        setFeatherNotice(earnedToday ? "今日の贈り物に白い羽が加わりました。" : null);
      }, 0);
    } catch {
      // Keep defaults when localStorage is unavailable.
    }

    return () => {
      if (timeoutId !== null) {
        window.clearTimeout(timeoutId);
      }
    };
  }, []);

  const handleShareWhisper = () => {
    const siteUrl = typeof window !== "undefined" ? window.location.origin : "";
    const shareText = ["今日のルミナのささやき", "", dailyWhisper, "", BRAND.name, siteUrl].join("\n");
    const intentUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`;
    window.open(intentUrl, "_blank", "noopener,noreferrer");
  };

  const remainingDays = Math.max(0, 7 - visitStreak.monthlyVisitCount);
  const collectedFeathers = Math.min(visitStreak.monthlyVisitCount, 7);
  const giftStatusText =
    visitStreak.monthlyVisitCount >= 7 || visitStreak.monthlyClaimed
      ? "今月の白い羽はすべて揃いました。\n来月、また新しい羽が舞い降ります。"
      : `あと${remainingDays}日で、今月の限定待ち受けが届きます。`;

  return (
    <TarotContext.Provider value={onStartTarot}>
      <div className="relative min-h-screen overflow-hidden px-0 py-5 sm:py-7">

        <section className="relative mx-auto w-full max-w-6xl px-4">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="relative overflow-hidden rounded-[2.25rem] border border-[#e6dac7]/85 px-6 py-8 shadow-[0_24px_44px_-34px_rgba(82,69,53,0.35)] sm:px-10 sm:py-10"
          >
            <div className="pointer-events-none absolute inset-0">
              <Image src="/gazou/yakata2.png" alt="" fill className="object-cover object-center" sizes="(max-width: 768px) 100vw, 1200px" priority />
              <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,253,248,0.82),rgba(246,238,226,0.7))]" />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.5),transparent_52%)]" />
            </div>

            <div className="relative z-10 flex flex-col items-center text-center">
              <div className="relative h-36 w-36 overflow-hidden rounded-full border border-white/70 bg-white/80 shadow-[0_10px_24px_-16px_rgba(82,69,53,0.28)]">
                <Image src="/lumina-icon.png" alt="ルミナのアイコン" fill className="object-cover" sizes="144px" priority />
              </div>
              <p className="mt-4 text-[11px] tracking-[0.3em] text-[#7b6f5f]">WHITE WITCH TAROT</p>
              <h1 className="mt-2 font-[var(--font-playfair-display)] text-4xl tracking-[0.12em] text-[#2e2a26] sm:text-5xl">
                {BRAND.name}
              </h1>

              <p className="mt-6 max-w-2xl text-lg leading-8 text-[#554c41] sm:text-xl">
                無料タロット占い・恋愛占い・今日の運勢
              </p>
              <p className="mt-3 max-w-xl text-sm leading-7 text-[#6a6054] sm:text-base">
                片思い・復縁・相性・結婚の恋愛占いから、毎日の運勢まで。
                <br />
                白の魔女ルミナがあなたの悩みに寄り添います。
              </p>

              <div className="mt-5 flex flex-row flex-wrap justify-center gap-2.5 sm:gap-3">
                {heroActions.map((action) => (
                  <span
                    key={action.href}
                    onClick={() => void trackEvent("hero_cta_click", "/", action.target)}
                  >
                    <SmartLink
                      href={action.href}
                      className={
                        action.tone === "primary"
                          ? "inline-flex min-h-10 items-center justify-center rounded-full border border-[#c7ab73]/90 bg-[#c1a062] px-4 text-[13px] font-medium text-white shadow-[0_14px_28px_-18px_rgba(106,86,52,0.52)] transition hover:bg-[#b59558] sm:min-h-11 sm:px-6 sm:text-sm"
                          : "inline-flex min-h-10 items-center justify-center rounded-full border border-[#d4c19f]/85 bg-[rgba(255,251,244,0.94)] px-4 text-[13px] font-medium text-[#695e50] shadow-[0_8px_20px_-18px_rgba(82,69,53,0.2)] transition hover:bg-[#fff7eb] sm:min-h-11 sm:px-6 sm:text-sm"
                      }
                    >
                      {action.label}
                    </SmartLink>
                  </span>
                ))}
              </div>

            </div>
          </motion.div>
        </section>

        <section className="relative mx-auto mt-5 w-full max-w-6xl px-4">
          <Link
            href="/aura"
            onClick={() => void trackEvent("aura_banner_click", "/", "aura_banner")}
            aria-label="オーラカラー診断"
            className="group block overflow-hidden rounded-[1.6rem] border border-[#e6dac7]/85 shadow-[0_14px_28px_-22px_rgba(82,69,53,0.3)] transition hover:-translate-y-0.5 hover:opacity-90"
          >
            <Image
              src="/gazou/aura/banner.png"
              alt="オーラカラー診断"
              width={2544}
              height={416}
              className="h-auto w-full object-cover"
              sizes="(max-width: 768px) 100vw, 1200px"
            />
          </Link>
        </section>

        {specialOccasion ? <SpecialOccasionCard event={specialOccasion} /> : null}

        {isFirstVisit ? (
          <section className="relative mx-auto mt-5 w-full max-w-6xl px-4">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="rounded-[2rem] border-2 border-[#d4c19f]/90 bg-[linear-gradient(135deg,rgba(255,250,240,0.95),rgba(248,240,225,0.92))] px-5 py-5 shadow-[0_18px_32px_-20px_rgba(106,86,52,0.3)] sm:px-8 sm:py-6"
            >
              <div className="mb-4 text-center">
                <p className="text-[11px] tracking-[0.22em] text-[#8b7e6b] uppercase">Welcome</p>
                <h2 className="mt-1 text-xl font-medium tracking-[0.04em] text-[#2f2a25]">はじめまして、白の館へようこそ</h2>
                <p className="mt-2 text-sm text-[#6a6054]">まずはこちらからお試しください</p>
              </div>
              <div className="flex gap-3 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-3 sm:overflow-visible sm:pb-0 [&>*]:min-w-[220px] [&>*]:shrink-0 sm:[&>*]:min-w-0 sm:[&>*]:shrink">
                {firstVisitSection.items.map((item) => (
                  <NavigationCardItem key={item.href} item={item} compact />
                ))}
              </div>
            </motion.div>
          </section>
        ) : null}

        <section className="relative mx-auto mt-5 w-full max-w-6xl px-4">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.05 }}
            className="grid grid-cols-1 gap-4 md:grid-cols-2"
          >
            <article className="rounded-[1.8rem] border border-[#e2d6c0]/85 bg-[rgba(245,239,227,0.92)] px-4 py-3 shadow-[0_14px_28px_-24px_rgba(82,69,53,0.22)]">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] tracking-[0.2em] text-[#8d816f] uppercase">Whisper</p>
                  <h3 className="mt-1 text-lg font-medium text-[#2f2a25]">ルミナのささやき</h3>
                </div>
                <button
                  type="button"
                  onClick={handleShareWhisper}
                  className="mt-1 shrink-0 inline-flex min-h-8 items-center justify-center rounded-full border border-[#cfbe9f]/85 bg-[#fffaf0] px-3 text-[12px] font-medium text-[#6f6556] transition hover:bg-[#f8f0e2]"
                >
                  共有する
                </button>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <p className="text-sm leading-6 text-[#5e5549]">こんにちは、{visitorName}さん</p>
                <Link
                  href="/profile"
                  className="shrink-0 rounded-full border border-[#ddd0b8]/80 bg-white/60 px-2.5 py-0.5 text-[11px] text-[#8a7a64] transition hover:bg-[#fff8ed]"
                >
                  {visitorName === "ゲスト" ? "登録" : "変更"}
                </Link>
              </div>
              <p className="mt-1 whitespace-pre-line text-sm leading-6 text-[#5e5549]">{dailyWhisper}</p>
            </article>

            <article className="rounded-[1.8rem] border border-[#e2d6c0]/85 bg-[rgba(245,239,227,0.92)] px-4 py-3 shadow-[0_14px_28px_-24px_rgba(82,69,53,0.22)]">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] tracking-[0.2em] text-[#8d816f] uppercase">Gift</p>
                  <h3 className="mt-1 text-lg font-medium text-[#2f2a25]">白の贈り物</h3>
                </div>
                <Link
                  href="/library/wallpapers"
                  className="mt-1 shrink-0 inline-flex min-h-8 items-center justify-center rounded-full border border-[#cfbe9f]/85 bg-[#fffaf0] px-3 text-[12px] font-medium text-[#6f6556] transition hover:bg-[#f8f0e2]"
                >
                  贈り物を見る
                </Link>
              </div>
              <div className="mt-2 flex items-center gap-1.5" aria-label="白い羽の進捗">
                {Array.from({ length: 7 }).map((_, index) => (
                  <FeatherIcon key={`feather-${index}`} dimmed={index >= collectedFeathers} />
                ))}
              </div>
              <p className="mt-2 whitespace-pre-line text-sm leading-5 text-[#5e5549]">{giftStatusText}</p>
              {featherNotice ? <p className="mt-1 text-xs text-[#8d816f]">{featherNotice}</p> : null}
            </article>
          </motion.div>
        </section>

        <div className="mt-6 space-y-5 sm:space-y-6">
          <section className="relative mx-auto w-full max-w-6xl px-4">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, delay: 0.09 }}
              className="relative overflow-hidden rounded-[2rem] border border-[#dfcfb0]/80 px-5 py-7 shadow-[0_20px_36px_-28px_rgba(106,86,52,0.34)] sm:px-8 sm:py-8"
            >
              <div className="pointer-events-none absolute inset-0">
                <Image src="/gazou/IMG_4213.webp" alt="" fill className="object-cover opacity-[0.86]" sizes="(max-width: 768px) 100vw, 1200px" />
                <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(251,246,235,0.62),rgba(242,232,211,0.68))]" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_22%,rgba(255,255,255,0.34),transparent_30%),radial-gradient(circle_at_80%_70%,rgba(216,199,164,0.2),transparent_26%)]" />
              </div>
              <div className="pointer-events-none absolute right-[-8%] top-[-12%] h-48 w-48 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.82),transparent_70%)]" />

              <div className="relative z-10 grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
                <div>
                  <p className="text-[11px] tracking-[0.24em] text-[#8d7f69] uppercase">Tarot</p>
                  <h2 className="mt-2 text-3xl font-medium tracking-[0.04em] text-[#2f2a25] sm:text-[2rem]">光の導きタロット占い</h2>
                  <p className="mt-3 text-base leading-8 text-[#5d5346]">一枚のカードが、今のあなたに寄り添います</p>
                  <p className="mt-2 max-w-2xl text-sm leading-7 text-[#6b6053]">
                    恋愛、仕事、人間関係——どんな悩みにも、白の魔女ルミナがタロットカードで光の導きをお届けします。
                  </p>
                  <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                    <SmartLink
                      href={TAROT_HREF}
                      className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#c7ab73]/90 bg-[#c1a062] px-6 text-sm font-medium text-white transition hover:bg-[#b59558]"
                    >
                      タロット占いをはじめる
                    </SmartLink>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-[1.5rem] border border-white/65 bg-white/65 px-4 py-4">
                    <p className="text-[11px] tracking-[0.16em] text-[#8d816f] uppercase">無料で占える</p>
                    <p className="mt-2 text-sm leading-7 text-[#5f564a]">会員登録なしで、今すぐタロット占いを体験できます。</p>
                  </div>
                  <div className="rounded-[1.5rem] border border-white/65 bg-white/65 px-4 py-4">
                    <p className="text-[11px] tracking-[0.16em] text-[#8d816f] uppercase">あなただけの鑑定</p>
                    <p className="mt-2 text-sm leading-7 text-[#5f564a]">相談内容に合わせて、一枚のカードを深く読み解きます。</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </section>

          <CardSection section={loveFortuneSection} columns="two" />

          <CardSection section={fortuneSection} />

          <PopularDiagnosesSection />

          <ColumnShowcase />

          <CardSection section={recordsSection} columns="two" />
          <CardSection section={mansionSection} />
          <CardSection section={consultationSection} columns="two" />
          <VoiceSection />

          <section className="relative mx-auto w-full max-w-6xl px-4">
            <a
              href="https://suzuri.jp/lumina-fortune/"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => void trackEvent("shop_banner_click", "/", "shop_banner")}
              aria-label="ルミナのグッズショップ（SUZURI）"
              className="group block overflow-hidden rounded-[1.6rem] border border-[#e6dac7]/85 shadow-[0_14px_28px_-22px_rgba(82,69,53,0.3)] transition hover:-translate-y-0.5 hover:opacity-90"
            >
              <Image
                src="/gazou/shopbanner.png"
                alt="ルミナのグッズショップ（SUZURI）"
                width={2544}
                height={416}
                className="h-auto w-full object-cover"
                sizes="(max-width: 768px) 100vw, 1200px"
              />
            </a>
          </section>
        </div>

        <section className="relative mx-auto mt-6 w-full max-w-6xl px-4 pb-3">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.14 }}
            className="rounded-[1.9rem] border border-[#e6dac7]/85 bg-[rgba(255,252,247,0.8)] px-6 py-6 text-center shadow-[0_16px_28px_-28px_rgba(82,69,53,0.26)]"
          >
            <p className="text-[11px] tracking-[0.24em] text-[#8d806e] uppercase">White Mansion</p>
            <p className="mt-3 text-base leading-8 text-[#665c50]">
              ここで過ごす時間が、次の一歩を静かに整える支えになりますように。
            </p>
            <div className="mt-5 flex items-center justify-center gap-3">
              {socialLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={link.ariaLabel}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#d4c19f]/85 bg-white/75 text-[#6b6152] shadow-[0_8px_18px_-14px_rgba(82,69,53,0.35)] transition hover:-translate-y-0.5 hover:bg-white"
                >
                  <BridgeSocialIcon name={link.name} />
                </a>
              ))}
            </div>
          </motion.div>
        </section>

        <section className="relative mx-auto mt-6 w-full max-w-6xl px-4 pb-3">
          <a
            href="https://mbti-lab-drab.vercel.app/index.html"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => void trackEvent("mbti_banner_click", "/", "mbti_banner")}
            aria-label="MBTI性格診断ラボ（外部サイト）"
            className="group block overflow-hidden rounded-[1.6rem] border border-[#e6dac7]/85 shadow-[0_14px_28px_-22px_rgba(82,69,53,0.3)] transition hover:-translate-y-0.5 hover:opacity-90"
          >
            <Image
              src="/gazou/MBTI.webp"
              alt="MBTI性格診断ラボ"
              width={1200}
              height={151}
              className="h-auto w-full object-cover"
              sizes="(max-width: 768px) 100vw, 1200px"
            />
          </a>
        </section>
      </div>
    </TarotContext.Provider>
  );
}
