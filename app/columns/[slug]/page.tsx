import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LuminaLinkButton } from "@/components/ui/button";
import { PageShell } from "@/components/ui/page-shell";
import { TableOfContents } from "@/components/columns/table-of-contents";
import { CardImageModal } from "@/components/columns/card-image-modal";
import { getColumnArticle, getColumnDisplayContent, getRelatedColumns } from "@/lib/columns";
import { CoconalaWidget } from "@/components/columns/coconala-widget";
import { CoconalaArticleCard } from "@/components/columns/coconala-article-card";
import { A8Banner } from "@/components/columns/a8-banner";
import { FukuenCtaSection } from "@/components/fukuen-cta-section";

const RELATED_COLUMNS: Record<string, { slug: string; title: string }[]> = {
  "shinnen-koi-negai": [
    { slug: "hikiyose-negai", title: "引き寄せたい願いがあるあなたへ──想いを現実に近づけるために、今日からできること" },
    { slug: "negai-kanawanai", title: "願いが叶わないと感じたときに読んでほしい話──それでも、願い続けていい" },
    { slug: "renaiun-agaru", title: "恋愛運が上がる5つの習慣｜占い師が教える、今日からできること" },
    { slug: "umakuiku-hito", title: "恋がうまくいく人の5つの共通点｜特別な才能ではなく、小さな心がけ" },
    { slug: "motto-nakayoku", title: "彼ともっと仲良くなる5つの習慣｜付き合っているからこそ大切にしたいこと" },
  ],
  "shoukai-shitekurenai": [
    { slug: "taisetsu-ni-sareteinai", title: "「大切にされていない」と感じたとき、本当に足りないのは彼の愛情ですか？" },
    { slug: "honki-koudou", title: "男性が本気で好きな女性にだけ見せる8つの行動——言葉にしない愛情の見つけ方" },
    { slug: "motto-nakayoku", title: "彼ともっと仲良くなる5つの習慣｜付き合っているからこそ大切にしたいこと" },
    { slug: "tsukiatteru-sabishii", title: "付き合っているのに寂しい理由5つ｜恋人がいても満たされない夜に読んでほしい" },
    { slug: "dansei-chinmoku", title: "男性が急に黙る5つの理由｜沈黙は「怒り」ではなく「整理」かもしれません" },
  ],
  "nenmatsunenshi-renraku-heru": [
    { slug: "sukinanoni-renraku-shinai", title: "好きなのに連絡してこない男性は、何を考えているのか" },
    { slug: "dansei-tsumetaku-naru-riyuu", title: "男性が急に冷たくなる7つの理由──嫌われたわけじゃない。彼の心で起きていること" },
    { slug: "renraku-matsu", title: "連絡を待つ時間は、無駄じゃない" },
    { slug: "dansei-chinmoku", title: "男性が急に黙る5つの理由｜沈黙は「怒り」ではなく「整理」かもしれません" },
    { slug: "tsukiatteru-sabishii", title: "付き合っているのに寂しい理由5つ｜恋人がいても満たされない夜に読んでほしい" },
  ],
  "kondo-aou-aimai": [
    { slug: "sukinanoni-renraku-shinai", title: "好きなのに連絡してこない男性は、何を考えているのか" },
    { slug: "dansei-tsumetaku-naru-riyuu", title: "男性が急に冷たくなる7つの理由──嫌われたわけじゃない。彼の心で起きていること" },
    { slug: "renraku-matsu", title: "連絡を待つ時間は、無駄じゃない" },
    { slug: "kataomoi-nagai", title: "片思いが長い人に共通する5つのこと｜動けないあなたへ、ルミナからの手紙" },
    { slug: "christmas-aseri", title: "クリスマスが近づくと恋に焦ってしまう理由5つ｜12月に心が急かされる夜に読んでほしい" },
  ],
  "nenmatsu-motokare": [
    { slug: "motokare-kimochi", title: "元彼の気持ち——別れた後も気になるあの人は、今なにを想っているのか" },
    { slug: "wakare-danjo-shinri", title: "別れた後の気持ちの変化——男女ですれ違う「悲しみのタイミング」と、復縁の可能性" },
    { slug: "jibun-kara-futta-koukai", title: "自分から別れたのに後悔してる──その気持ちには、ちゃんと意味がある" },
    { slug: "fukuen-shitai", title: "復縁したいあなたへ──諦められないその気持ちは、まだ終わっていない恋の証拠です" },
    { slug: "christmas-aseri", title: "クリスマスが近づくと恋に焦ってしまう理由5つ｜12月に心が急かされる夜に読んでほしい" },
  ],
  "christmas-aseri": [
    { slug: "kataomoi-nagai", title: "片思いが長い人に共通する5つのこと｜動けないあなたへ、ルミナからの手紙" },
    { slug: "renai-tenki", title: "恋愛が動く5つのタイミング——止まっているように見える恋にも、転機は来る" },
    { slug: "ishiki-shitemorau", title: "好きな人に意識してもらう5つの方法｜駆け引きより大切なこと" },
    { slug: "fuan-yoru", title: "理由のない不安が止まらない夜に──そのざわつきを、無理に消さなくていい" },
    { slug: "tsukiatteru-sabishii", title: "付き合っているのに寂しい理由5つ｜恋人がいても満たされない夜に読んでほしい" },
  ],
  "tsukiatteru-sabishii": [
    { slug: "taisetsu-ni-sareteinai", title: "「大切にされていない」と感じたとき、本当に足りないのは彼の愛情ですか？" },
    { slug: "shiawase-nanoni-fuan", title: "幸せなはずなのに不安──その気持ちの正体と、自分をゆるす5つの視点" },
    { slug: "kenntaiki-norikoeru", title: "倦怠期は「終わり」ではなく「始まり」──二人の関係が深まる5つのヒント" },
    { slug: "motto-nakayoku", title: "彼ともっと仲良くなる5つの習慣｜付き合っているからこそ大切にしたいこと" },
    { slug: "kenka-nakanaori", title: "彼氏との喧嘩のあと、上手に仲直りするための5つのステップ" },
  ],
  "wakare-danjo-shinri": [
    { slug: "motokare-kimochi", title: "元彼の気持ち——別れた後も気になるあの人は、今なにを想っているのか" },
    { slug: "kidoku-yoru", title: "既読がつかない夜に読んでほしい話" },
    { slug: "kidokumushi-dansei", title: "既読無視する男性の心の中で、本当は何が起きているのか" },
    { slug: "renraku-matsu", title: "連絡を待つ時間は、無駄じゃない" },
    { slug: "sukinanoni-renraku-shinai", title: "好きなのに連絡してこない男性は、何を考えているのか" },
  ],
  "motokare-kimochi": [
    { slug: "kidoku-yoru", title: "既読がつかない夜に読んでほしい話" },
    { slug: "kidokumushi-dansei", title: "既読無視する男性の心の中で、本当は何が起きているのか" },
    { slug: "renraku-matsu", title: "連絡を待つ時間は、無駄じゃない" },
    { slug: "sukinanoni-renraku-shinai", title: "好きなのに連絡してこない男性は、何を考えているのか" },
  ],
  "sukinanoni-renraku-shinai": [
    { slug: "kidoku-yoru", title: "既読がつかない夜に読んでほしい話" },
    { slug: "kidokumushi-dansei", title: "既読無視する男性の心の中で、本当は何が起きているのか" },
    { slug: "renraku-matsu", title: "連絡を待つ時間は、無駄じゃない" },
  ],
  "unmei-sign": [
    { slug: "kidoku-yoru", title: "既読がつかない夜に読んでほしい話" },
    { slug: "renraku-matsu", title: "連絡を待つ時間は、無駄じゃない" },
    { slug: "wakare-danjo-shinri", title: "別れた後の気持ちの変化——男女ですれ違う「悲しみのタイミング」と、復縁の可能性" },
    { slug: "motokare-kimochi", title: "元彼の気持ち——別れた後も気になるあの人は、今なにを想っているのか" },
    { slug: "kidokumushi-dansei", title: "既読無視する男性の心の中で、本当は何が起きているのか" },
    { slug: "sukinanoni-renraku-shinai", title: "好きなのに連絡してこない男性は、何を考えているのか" },
  ],
  "honki-koudou": [
    { slug: "sukinanoni-renraku-shinai", title: "好きなのに連絡してこない男性は、何を考えているのか" },
    { slug: "kidokumushi-dansei", title: "既読無視する男性の心の中で、本当は何が起きているのか" },
    { slug: "kidoku-yoru", title: "既読がつかない夜に読んでほしい話" },
    { slug: "renraku-matsu", title: "連絡を待つ時間は、無駄じゃない" },
    { slug: "unmei-sign", title: "運命の人に出会う前に現れる7つのサイン——今のつらさは、始まりの合図かもしれない" },
    { slug: "motokare-kimochi", title: "元彼の気持ち——別れた後も気になるあの人は、今なにを想っているのか" },
    { slug: "wakare-danjo-shinri", title: "別れた後の気持ちの変化——男女ですれ違う「悲しみのタイミング」と、復縁の可能性" },
  ],
  "renai-tenki": [
    { slug: "unmei-sign", title: "運命の人に出会う前に現れる7つのサイン——今のつらさは、始まりの合図かもしれない" },
    { slug: "renraku-matsu", title: "連絡を待つ時間は、無駄じゃない" },
    { slug: "kidoku-yoru", title: "既読がつかない夜に読んでほしい話" },
    { slug: "honki-koudou", title: "男性が本気で好きな女性にだけ見せる8つの行動——言葉にしない愛情の見つけ方" },
    { slug: "sukinanoni-renraku-shinai", title: "好きなのに連絡してこない男性は、何を考えているのか" },
    { slug: "wakare-danjo-shinri", title: "別れた後の気持ちの変化——男女ですれ違う「悲しみのタイミング」と、復縁の可能性" },
    { slug: "motokare-kimochi", title: "元彼の気持ち——別れた後も気になるあの人は、今なにを想っているのか" },
    { slug: "kidokumushi-dansei", title: "既読無視する男性の心の中で、本当は何が起きているのか" },
  ],
  "enkyori-aenai-fuan": [
    { slug: "renraku-matsu", title: "連絡を待つ時間は、無駄じゃない" },
    { slug: "sukinanoni-renraku-shinai", title: "好きなのに連絡してこない男性は、何を考えているのか" },
    { slug: "aishou-couple", title: "相性がいいカップルの5つの共通点" },
    { slug: "renai-tenki", title: "恋愛が動く5つのタイミング──止まっているように見える恋にも、転機は来る" },
    { slug: "honki-koudou", title: "男性が本気で好きな女性にだけ見せる8つの行動──言葉にしない愛情の見つけ方" },
  ],
  "shitsuren-anata": [
    { slug: "wakare-danjo-shinri", title: "別れた後の気持ちの変化──男女ですれ違う「悲しみのタイミング」と、復縁の可能性" },
    { slug: "motokare-kimochi", title: "元彼の気持ち──別れた後も気になるあの人は、今なにを想っているのか" },
    { slug: "fukuen-couple", title: "復縁できるカップルには共通点がある" },
    { slug: "unmei-sign", title: "運命の人に出会う前に現れる7つのサイン──今のつらさは、始まりの合図かもしれない" },
    { slug: "renai-tenki", title: "恋愛が動く5つのタイミング──止まっているように見える恋にも、転機は来る" },
  ],
  "motokare-renraku-zenchou": [
    { slug: "motokare-kimochi", title: "元彼の気持ち——別れた後も気になるあの人は、今なにを想っているのか" },
    { slug: "wakare-danjo-shinri", title: "別れた後の気持ちの変化——男女ですれ違う「悲しみのタイミング」と、復縁の可能性" },
    { slug: "unmei-sign", title: "運命の人に出会う前に現れる7つのサイン——今のつらさは、始まりの合図かもしれない" },
    { slug: "renai-tenki", title: "恋愛が動く5つのタイミング——止まっているように見える恋にも、転機は来る" },
    { slug: "kidoku-yoru", title: "既読がつかない夜に読んでほしい話" },
    { slug: "renraku-matsu", title: "連絡を待つ時間は、無駄じゃない" },
    { slug: "honki-koudou", title: "男性が本気で好きな女性にだけ見せる8つの行動——言葉にしない愛情の見つけ方" },
    { slug: "sukinanoni-renraku-shinai", title: "好きなのに連絡してこない男性は、何を考えているのか" },
    { slug: "kidokumushi-dansei", title: "既読無視する男性の心の中で、本当は何が起きているのか" },
  ],
  "toshishita-dansei-honki-sign": [
    { slug: "honki-koudou", title: "男性が本気で好きな女性にだけ見せる8つの行動──言葉にしない愛情の見つけ方" },
    { slug: "sukinanoni-renraku-shinai", title: "好きなのに連絡してこない男性は、何を考えているのか" },
    { slug: "aishou-couple", title: "相性がいいカップルの5つの共通点" },
    { slug: "renraku-matsu", title: "連絡を待つ時間は、無駄じゃない" },
    { slug: "enkyori-aenai-fuan", title: "遠距離で会えない不安に押しつぶされそうな夜に──会えない時間が関係を壊すとは限らない" },
  ],
  "dansei-tsumetaku-naru-riyuu": [
    { slug: "honki-koudou", title: "男性が本気で好きな女性にだけ見せる8つの行動──言葉にしない愛情の見つけ方" },
    { slug: "sukinanoni-renraku-shinai", title: "好きなのに連絡してこない男性は、何を考えているのか" },
    { slug: "renraku-matsu", title: "連絡を待つ時間は、無駄じゃない" },
    { slug: "toshishita-dansei-honki-sign", title: "年下の彼が見せる「本気」の5つのサイン──その愛情表現、見逃していませんか？" },
    { slug: "aishou-couple", title: "相性がいいカップルの5つの共通点" },
  ],
  "dekiai-sareru-josei": [
    { slug: "honki-koudou", title: "男性が本気で好きな女性にだけ見せる8つの行動──言葉にしない愛情の見つけ方" },
    { slug: "toshishita-dansei-honki-sign", title: "年下の彼が見せる「本気」の5つのサイン──その愛情表現、見逃していませんか？" },
    { slug: "dansei-tsumetaku-naru-riyuu", title: "男性が急に冷たくなる7つの理由──嫌われたわけじゃない。彼の心で起きていること" },
    { slug: "aishou-couple", title: "相性がいいカップルの5つの共通点" },
    { slug: "sukinanoni-renraku-shinai", title: "好きなのに連絡してこない男性は、何を考えているのか" },
  ],
  "suki-to-shuchaku-no-chigai": [
    { slug: "dekiai-sareru-josei", title: "彼に溺愛される女性が絶対にしない5つのこと──愛される秘訣は「頑張らない」ことでした" },
    { slug: "dansei-tsumetaku-naru-riyuu", title: "男性が急に冷たくなる7つの理由──嫌われたわけじゃない。彼の心で起きていること" },
    { slug: "sukinanoni-renraku-shinai", title: "好きなのに連絡してこない男性は、何を考えているのか" },
    { slug: "renraku-matsu", title: "連絡を待つ時間は、無駄じゃない" },
    { slug: "shitsuren-anata", title: "失恋したあなたへ──あなたの魅力は、恋愛の結果では決まらない" },
  ],
  "aishou-couple": [
    { slug: "dekiai-sareru-josei", title: "彼に溺愛される女性が絶対にしない5つのこと──愛される秘訣は「頑張らない」ことでした" },
    { slug: "myakuari-sign", title: "男性が本気で好きな女性にだけ見せる7つの脈ありサイン｜占い師が解説" },
    { slug: "suki-to-shuchaku-no-chigai", title: "「好き」と「執着」の違いに気づいたとき、恋は変わり始める──あなたの気持ちを整理する5つの問いかけ" },
    { slug: "dansei-tsumetaku-naru-riyuu", title: "男性が急に冷たくなる7つの理由──嫌われたわけじゃない。彼の心で起きていること" },
    { slug: "toshishita-dansei-honki-sign", title: "年下の彼が見せる「本気」の5つのサイン──その愛情表現、見逃していませんか？" },
  ],
  "myakuari-sign": [
    { slug: "toshishita-dansei-honki-sign", title: "年下の彼が見せる「本気」の5つのサイン──その愛情表現、見逃していませんか？" },
    { slug: "dansei-tsumetaku-naru-riyuu", title: "男性が急に冷たくなる7つの理由──嫌われたわけじゃない。彼の心で起きていること" },
    { slug: "dekiai-sareru-josei", title: "彼に溺愛される女性が絶対にしない5つのこと──愛される秘訣は「頑張らない」ことでした" },
    { slug: "suki-to-shuchaku-no-chigai", title: "「好き」と「執着」の違いに気づいたとき、恋は変わり始める──あなたの気持ちを整理する5つの問いかけ" },
    { slug: "honki-koudou", title: "男性が本気で好きな女性にだけ見せる8つの行動──言葉にしない愛情の見つけ方" },
  ],
  "sukisake-dansei": [
    { slug: "myakuari-sign", title: "男性が本気で好きな女性にだけ見せる7つの脈ありサイン｜占い師が解説" },
    { slug: "dansei-tsumetaku-naru-riyuu", title: "男性が急に冷たくなる7つの理由──嫌われたわけじゃない。彼の心で起きていること" },
    { slug: "suki-to-shuchaku-no-chigai", title: "「好き」と「執着」の違いに気づいたとき、恋は変わり始める──あなたの気持ちを整理する5つの問いかけ" },
    { slug: "aishou-couple", title: "相性がいいカップルの5つの共通点｜「似ている」より大切なこと" },
    { slug: "honki-koudou", title: "男性が本気で好きな女性にだけ見せる8つの行動──言葉にしない愛情の見つけ方" },
  ],
  "ishiki-shitemorau": [
    { slug: "myakuari-sign", title: "男性が本気で好きな女性にだけ見せる7つの脈ありサイン｜占い師が解説" },
    { slug: "dekiai-sareru-josei", title: "彼に溺愛される女性が絶対にしない5つのこと──愛される秘訣は「頑張らない」ことでした" },
    { slug: "aishou-couple", title: "相性がいいカップルの5つの共通点｜「似ている」より大切なこと" },
  ],
  "aitai-josei": [
    { slug: "dekiai-sareru-josei", title: "彼に溺愛される女性が絶対にしない5つのこと──愛される秘訣は「頑張らない」ことでした" },
    { slug: "ishiki-shitemorau", title: "好きな人に意識してもらう5つの方法｜駆け引きより大切なこと" },
    { slug: "myakuari-sign", title: "男性が本気で好きな女性にだけ見せる7つの脈ありサイン｜占い師が解説" },
    { slug: "aishou-couple", title: "相性がいいカップルの5つの共通点｜「似ている」より大切なこと" },
    { slug: "suki-to-shuchaku-no-chigai", title: "「好き」と「執着」の違いに気づいたとき、恋は変わり始める──あなたの気持ちを整理する5つの問いかけ" },
  ],
  "dansei-chinmoku": [
    { slug: "aishou-couple", title: "相性がいいカップルの5つの共通点｜「似ている」より大切なこと" },
    { slug: "myakuari-sign", title: "男性が本気で好きな女性にだけ見せる7つの脈ありサイン｜占い師が解説" },
    { slug: "suki-to-shuchaku-no-chigai", title: "「好き」と「執着」の違いに気づいたとき、恋は変わり始める──あなたの気持ちを整理する5つの問いかけ" },
    { slug: "dansei-tsumetaku-naru-riyuu", title: "男性が急に冷たくなる7つの理由──嫌われたわけじゃない。彼の心で起きていること" },
    { slug: "sukinanoni-renraku-shinai", title: "好きなのに連絡してこない男性は、何を考えているのか" },
  ],
  "kenntaiki-norikoeru": [
    { slug: "aishou-couple", title: "相性がいいカップルの5つの共通点｜「似ている」より大切なこと" },
    { slug: "aitai-josei", title: "男性が「また会いたい」と思う女性の5つの特徴｜追いかけなくても選ばれる理由" },
    { slug: "dansei-chinmoku", title: "男性が急に黙る5つの理由｜沈黙は「怒り」ではなく「整理」かもしれません" },
    { slug: "suki-to-shuchaku-no-chigai", title: "「好き」と「執着」の違いに気づいたとき、恋は変わり始める──あなたの気持ちを整理する5つの問いかけ" },
    { slug: "dekiai-sareru-josei", title: "彼に溺愛される女性が絶対にしない5つのこと──愛される秘訣は「頑張らない」ことでした" },
  ],
  "kenka-nakanaori": [
    { slug: "dansei-chinmoku", title: "男性が急に黙る5つの理由｜沈黙は「怒り」ではなく「整理」かもしれません" },
    { slug: "kenntaiki-norikoeru", title: "倦怠期は「終わり」ではなく「始まり」──二人の関係が深まる5つのヒント" },
    { slug: "aishou-couple", title: "相性がいいカップルの5つの共通点｜「似ている」より大切なこと" },
    { slug: "suki-to-shuchaku-no-chigai", title: "「好き」と「執着」の違いに気づいたとき、恋は変わり始める──あなたの気持ちを整理する5つの問いかけ" },
  ],
  "enkyori-renai": [
    { slug: "aitai-josei", title: "男性が「また会いたい」と思う女性の5つの特徴" },
    { slug: "taisetsu-ni-sareteinai", title: "「大切にされていない」と感じたとき、本当に足りないのは彼の愛情ですか？" },
    { slug: "kenntaiki-norikoeru", title: "倦怠期は「終わり」ではなく「始まり」──二人の関係が深まる5つのヒント" },
    { slug: "kenka-nakanaori", title: "彼氏との喧嘩のあと、上手に仲直りするための5つのステップ" },
  ],
  "umakuiku-hito": [
    { slug: "ishiki-shitemorau", title: "好きな人に意識してもらう5つの方法｜駆け引きより大切なこと" },
    { slug: "dekiai-sareru-josei", title: "彼に溺愛される女性が絶対にしない5つのこと" },
    { slug: "aitai-josei", title: "男性が「また会いたい」と思う女性の5つの特徴" },
    { slug: "suki-to-shuchaku-no-chigai", title: "「好き」と「執着」の違いに気づいたとき、恋は変わり始める" },
    { slug: "renaiun-agaru", title: "恋愛運が上がる5つの習慣｜占い師が教える、今日からできること" },
  ],
  "first-date": [
    { slug: "aitai-josei", title: "男性が「また会いたい」と思う女性の5つの特徴" },
    { slug: "shokuba-renai", title: "職場恋愛の片思い──バレずに距離を縮める5つのステップ" },
    { slug: "myakuari-sign", title: "男性が本気で好きな女性にだけ見せる7つの脈ありサイン" },
    { slug: "ishiki-shitemorau", title: "好きな人に意識してもらう5つの方法｜駆け引きより大切なこと" },
  ],
  "kaiwa-wadai": [
    { slug: "shokuba-renai", title: "職場恋愛の片思い──バレずに距離を縮める5つのステップ" },
    { slug: "dansei-chinmoku", title: "男性が急に黙る5つの理由｜沈黙は「怒り」ではなく「整理」かもしれません" },
    { slug: "aishou-couple", title: "相性がいいカップルの5つの共通点｜「似ている」より大切なこと" },
    { slug: "aitai-josei", title: "男性が「また会いたい」と思う女性の5つの特徴" },
  ],
  "renaiun-agaru": [
    { slug: "ishiki-shitemorau", title: "好きな人に意識してもらう5つの方法｜駆け引きより大切なこと" },
    { slug: "tarot-renai", title: "恋愛占いでよく出るタロットカード7枚｜あなたの恋に寄り添うカードの意味" },
    { slug: "dekiai-sareru-josei", title: "彼に溺愛される女性が絶対にしない5つのこと" },
    { slug: "suuhijutsu-aishou", title: "数秘術で見る恋愛相性｜誕生日でわかる、二人の本質的なつながり" },
  ],
  "nagai-kataomoi": [
    { slug: "sukinanoni-renraku-shinai", title: "好きなのに連絡してこない男性は、何を考えているのか" },
    { slug: "uranai-ataru-chigai", title: "占いが当たる人と当たらない人の違い" },
    { slug: "kataomoi-nagai", title: "片思いが長い人に共通する5つのこと" },
    { slug: "kidoku-yoru", title: "既読がつかない夜に読んでほしい話" },
    { slug: "renraku-matsu", title: "連絡を待つ時間は、無駄じゃない" },
  ],
  "kataomoi-nagai": [
    { slug: "suki-to-shuchaku-no-chigai", title: "「好き」と「執着」の違いに気づいたとき、恋は変わり始める" },
    { slug: "myakuari-sign", title: "男性が本気で好きな女性にだけ見せる7つの脈ありサイン" },
    { slug: "shiawase-nanoni-fuan", title: "幸せなはずなのに不安──その気持ちの正体と、自分をゆるす5つの視点" },
    { slug: "ishiki-shitemorau", title: "好きな人に意識してもらう5つの方法｜駆け引きより大切なこと" },
  ],
  "matching-app": [
    { slug: "first-date", title: "初デートで失敗しない5つのコツ｜緊張するあなたに占い師が伝えたいこと" },
    { slug: "kaiwa-wadai", title: "好きな人との会話が盛り上がる5つの話題｜沈黙が怖くなくなるヒント" },
    { slug: "tarot-renai", title: "恋愛占いでよく出るタロットカード7枚｜あなたの恋に寄り添うカードの意味" },
    { slug: "umakuiku-hito", title: "恋がうまくいく人の5つの共通点" },
  ],
  "motto-nakayoku": [
    { slug: "kenntaiki-norikoeru", title: "倦怠期は「終わり」ではなく「始まり」──二人の関係が深まる5つのヒント" },
    { slug: "aishou-couple", title: "相性がいいカップルの5つの共通点" },
    { slug: "umakuiku-hito", title: "恋がうまくいく人の5つの共通点" },
    { slug: "kenka-nakanaori", title: "彼氏との喧嘩のあと、上手に仲直りするための5つのステップ" },
    { slug: "enkyori-renai", title: "遠距離恋愛を乗り越える5つのコツ" },
  ],
  "birthday-present": [
    { slug: "aitai-josei", title: "男性が「また会いたい」と思う女性の5つの特徴" },
    { slug: "motto-nakayoku", title: "彼ともっと仲良くなる5つの習慣" },
    { slug: "myakuari-sign", title: "男性が本気で好きな女性にだけ見せる7つの脈ありサイン" },
    { slug: "first-date", title: "初デートで失敗しない5つのコツ" },
    { slug: "enkyori-renai", title: "遠距離恋愛を乗り越える5つのコツ" },
  ],
  "kokuhaku-mayou": [
    { slug: "tarot-renai", title: "恋愛占いでよく出るタロットカード7枚" },
    { slug: "shiawase-nanoni-fuan", title: "幸せなはずなのに不安──その気持ちの正体と、自分をゆるす5つの視点" },
    { slug: "shokuba-renai", title: "職場恋愛の片思い──バレずに距離を縮める5つのステップ" },
    { slug: "aishou-couple", title: "相性がいいカップルの5つの共通点" },
    { slug: "umakuiku-hito", title: "恋がうまくいく人の5つの共通点" },
  ],
  "fukuen-couple": [
    { slug: "suki-to-shuchaku-no-chigai", title: "「好き」と「執着」の違いに気づいたとき、恋は変わり始める" },
    { slug: "kenka-nakanaori", title: "彼氏との喧嘩のあと、上手に仲直りするための5つのステップ" },
    { slug: "shiawase-nanoni-fuan", title: "幸せなはずなのに不安" },
    { slug: "kataomoi-nagai", title: "片思いが長い人に共通する5つのこと" },
  ],
  "suki-yume": [
    { slug: "tarot-renai", title: "恋愛占いでよく出るタロットカード7枚" },
    { slug: "shiawase-nanoni-fuan", title: "幸せなはずなのに不安" },
    { slug: "kataomoi-nagai", title: "片思いが長い人に共通する5つのこと" },
    { slug: "kenka-nakanaori", title: "彼氏との喧嘩のあと、上手に仲直りするための5つのステップ" },
    { slug: "suki-to-shuchaku-no-chigai", title: "「好き」と「執着」の違い" },
  ],
  "kincho-shinai": [
    { slug: "kawaii-shunkan", title: "男性が「この子可愛いな」と思う7つの瞬間" },
    { slug: "first-date", title: "初デートで失敗しない5つのコツ" },
    { slug: "shokuba-renai", title: "職場恋愛の片思い──バレずに距離を縮める5つのステップ" },
    { slug: "kataomoi-nagai", title: "片思いが長い人に共通する5つのこと" },
    { slug: "shiawase-nanoni-fuan", title: "幸せなはずなのに不安" },
  ],
  "kidoku-through": [
    { slug: "suki-to-shuchaku-no-chigai", title: "「好き」と「執着」の違いに気づいたとき、恋は変わり始める" },
    { slug: "renaiun-agaru", title: "恋愛運が上がる5つの習慣｜占い師が教える、今日からできること" },
    { slug: "dansei-chinmoku", title: "男性が急に黙る5つの理由｜沈黙は「怒り」ではなく「整理」かもしれません" },
    { slug: "kidokumushi-dansei", title: "既読無視する男性の心の中で、本当は何が起きているのか" },
  ],
  "kawaii-shunkan": [
    { slug: "aitai-josei", title: "男性が「また会いたい」と思う女性の5つの特徴" },
    { slug: "first-date", title: "初デートで失敗しない5つのコツ｜緊張するあなたに占い師が伝えたいこと" },
    { slug: "ishiki-shitemorau", title: "好きな人に意識してもらう5つの方法｜駆け引きより大切なこと" },
    { slug: "myakuari-sign", title: "男性が本気で好きな女性にだけ見せる7つの脈ありサイン" },
    { slug: "umakuiku-hito", title: "恋がうまくいく人の5つの共通点｜特別な才能ではなく、小さな心がけ" },
  ],
  "shokuba-renai": [
    { slug: "myakuari-sign", title: "男性が本気で好きな女性にだけ見せる7つの脈ありサイン" },
    { slug: "ishiki-shitemorau", title: "好きな人に意識してもらう5つの方法｜駆け引きより大切なこと" },
    { slug: "aitai-josei", title: "男性が「また会いたい」と思う女性の5つの特徴" },
  ],
  "shiawase-nanoni-fuan": [
    { slug: "suki-to-shuchaku-no-chigai", title: "「好き」と「執着」の違いに気づいたとき、恋は変わり始める" },
    { slug: "taisetsu-ni-sareteinai", title: "「大切にされていない」と感じたとき、本当に足りないのは彼の愛情ですか？" },
    { slug: "kenntaiki-norikoeru", title: "倦怠期は「終わり」ではなく「始まり」──二人の関係が深まる5つのヒント" },
    { slug: "dekiai-sareru-josei", title: "彼に溺愛される女性が絶対にしない5つのこと" },
  ],
  "taisetsu-ni-sareteinai": [
    { slug: "suki-to-shuchaku-no-chigai", title: "「好き」と「執着」の違いに気づいたとき、恋は変わり始める" },
    { slug: "dansei-chinmoku", title: "男性が急に黙る5つの理由｜沈黙は「怒り」ではなく「整理」かもしれません" },
    { slug: "dekiai-sareru-josei", title: "彼に溺愛される女性が絶対にしない5つのこと" },
    { slug: "aishou-couple", title: "相性がいいカップルの5つの共通点" },
    { slug: "kenntaiki-norikoeru", title: "倦怠期は「終わり」ではなく「始まり」──二人の関係が深まる5つのヒント" },
  ],
  "tarot-renai": [
    { slug: "suki-to-shuchaku-no-chigai", title: "「好き」と「執着」の違いに気づいたとき、恋は変わり始める" },
    { slug: "dekiai-sareru-josei", title: "彼に溺愛される女性が絶対にしない5つのこと" },
    { slug: "taisetsu-ni-sareteinai", title: "「大切にされていない」と感じたとき、本当に足りないのは彼の愛情ですか？" },
    { slug: "uranai-ataru-chigai", title: "占いが当たる人と当たらない人の決定的な違い" },
    { slug: "aishou-couple", title: "相性がいいカップルの5つの共通点" },
  ],
  "suuhijutsu-aishou": [
    { slug: "aishou-couple", title: "相性がいいカップルの5つの共通点" },
    { slug: "tarot-renai", title: "恋愛占いでよく出るタロットカード7枚｜あなたの恋に寄り添うカードの意味" },
    { slug: "suki-to-shuchaku-no-chigai", title: "「好き」と「執着」の違いに気づいたとき、恋は変わり始める" },
    { slug: "taisetsu-ni-sareteinai", title: "「大切にされていない」と感じたとき、本当に足りないのは彼の愛情ですか？" },
    { slug: "uranai-ataru-chigai", title: "占いが当たる人と当たらない人の決定的な違い" },
  ],
  "numerology-aisho-81": [
    { slug: "suuhijutsu-aishou", title: "数秘術で見る恋愛相性｜誕生日でわかる、二人の本質的なつながり" },
    { slug: "aishou-couple", title: "相性がいいカップルの5つの共通点｜「似ている」より大切なこと" },
    { slug: "suki-to-shuchaku-no-chigai", title: "「好き」と「執着」の違いに気づいたとき、恋は変わり始める" },
    { slug: "sukisake-dansei", title: "好き避けする男性の5つの特徴｜嫌い避けとの見分け方を占い師が解説" },
    { slug: "dansei-chinmoku", title: "男性が急に黙る5つの理由｜沈黙は「怒り」ではなく「整理」かもしれません" },
    { slug: "tarot-renai", title: "恋愛占いでよく出るタロットカード7枚｜あなたの恋に寄り添うカードの意味" },
  ],
};

/**
 * 数秘術相性81コラム：特定の組み合わせの末尾（次の一歩）に差し込むココナラ記事カード。
 * キーは該当する「次の一歩」段落の本文と完全一致させる。
 */
const NUMEROLOGY_AISHO_COCONALA_CARDS: Record<
  string,
  { href: string; title: string; description: string; image: string }
> = {
  "**次の一歩**　ご自身の「したいこと」を、ひとつだけあの人に伝えてみてください。": {
    href: "https://coconala.com/contents_market/articles/cmpu1gm2g06a3610hmdkg7nem",
    title: "あなた2 × 彼1――彼が前へ進めるのは、あなたがいるから。二人の恋の相性鑑定書",
    description:
      "「あの人との相性、本当に合っているのかな」「私のこの動き方で、合っているのかな」「私たち、このまま続いていくのかな」そんな問いを抱えて、",
    image: "/gazou/column/suuhi/coconala/aisho-10.jpg",
  },
  "**次の一歩**　あの人に、これまで伝えていなかった本音をひとつだけ伝えてみてください。": {
    href: "https://coconala.com/contents_market/articles/cmpu2bz9k06aa610hszrwzbd6",
    title: "あなた2 × 彼2――相性は抜群なのに、なぜか恋が進まない二人の真実",
    description:
      "「あの人と一緒にいると、不思議なくらい安心する」「言葉にしなくても、通じ合っている気がする」「でも、お互いに本音を伝えられているのかな」そん",
    image: "/gazou/column/suuhi/coconala/aisho-11.jpg",
  },
  "**次の一歩**　あの人の楽しい話に、「もっと聞かせて」と応じてみてください。": {
    href: "https://coconala.com/contents_market/articles/cmpu2t7dv0741850hy4hjc5k7",
    title: "あなた2 × 彼3――「好き」だけでは続かない。二人の恋に隠された課題とは",
    description:
      "「あの人の明るさに、いつも救われている」「でも、私の繊細さは伝わっているのかな」「楽しい関係だけど、深いところで通じ合えているのかな」そ",
    image: "/gazou/column/suuhi/coconala/aisho-12.jpg",
  },
  "**次の一歩**　月に一度、二人で「いつもと違うこと」をする日を設けてみてください。": {
    href: "https://coconala.com/contents_market/articles/cmpv8hgsf06ks610hz3nb65hk",
    title: "あなた2 × 彼4――進展は遅い。でも、この恋が終わりにくい理由",
    description: "「あの人は誠実で、本当に安心できる人」 「でも、毎日が少し平坦に感じる時がある」 「私たち、このまま安定した関係を続けていけるのかな」そんな",
    image: "/gazou/column/suuhi/coconala/aisho-13.jpg",
  },
  "**次の一歩**　あの人の予定に合わせすぎず、あなた自身の楽しみを大切にしてください。": {
    href: "https://coconala.com/contents_market/articles/cmpv8stoo07jk850h7a292zsa",
    title: "あなた2 × 彼5――好きなのに安心できない。自由な彼との恋の行方",
    description: "「あの人の自由さに、振り回されている気がする」 「掴めないあの人を、もっと知りたいと思ってしまう」 「私たち、本当に続いていけるのかな」そん",
    image: "/gazou/column/suuhi/coconala/aisho-14.jpg",
  },
  "**次の一歩**　ご自身の趣味や友人との時間も、意識的に大切にしてください。": {
    href: "https://coconala.com/contents_market/articles/cmpv94ibl06lf610h46ntixik",
    title: "あなた2 × 彼6――なぜか離れられない。二人の間に流れる特別な縁とは",
    description: "「あの人の優しさが、温かすぎて少し怖い時がある」 「私も同じくらい優しく返せているのかな」 「私たち、お互いに尽くしすぎていないかな」そんな",
    image: "/gazou/column/suuhi/coconala/aisho-15.jpg",
  },
  "**次の一歩**　あの人が静かにしているとき、無理に話しかけず、そっと隣にいる時間を持ってみてください。": {
    href: "https://coconala.com/contents_market/articles/cmpv9ek1k06ly610hq6e5dusy",
    title: "あなた2 × 彼7――彼の沈黙には意味がある。運命数が明かす恋の行方",
    description: "「あの人の静かな世界に、私は届いているのかな」 「会話より沈黙が多くて、不安になる時がある」 「私たち、本当の意味で繋がっているのかな」そん",
    image: "/gazou/column/suuhi/coconala/aisho-16.jpg",
  },
  "**次の一歩**　あの人の仕事や挑戦を、具体的な言葉で応援してみてください。": {
    href: "https://coconala.com/contents_market/articles/cmpv9ss6t06mh610hj58s6qd0",
    title: "あなた2 × 彼8――成功を目指す彼と、愛を育むあなた。二人の恋の結末",
    description: "「あの人は仕事や目標に夢中で、私は二の次に感じる時がある」 「あの人の頑張りを応援したいけれど、私も大切にされたい」 「私たち、ちゃんと心で",
    image: "/gazou/column/suuhi/coconala/aisho-17.jpg",
  },
  "**次の一歩**　意見が違うときに、遠慮せず伝える練習をしてみてください。": {
    href: "https://coconala.com/contents_market/articles/cmpva3w1g06lna50hfatajicm",
    title: "あなた2 × 彼9――愛される安心感と深い絆。運命数が示す二人の未来",
    description: "「あの人は誰にでも優しくて、私だけの特別な人になれない気がする」 「あの人の包容力に救われるけれど、もっと近づきたい」 「私たちは、本当に深",
    image: "/gazou/column/suuhi/coconala/aisho-18.jpg",
  },
  "**次の一歩**　あの人のためだけでなく、ご自身のための時間も大切にしてください。": {
    href: "https://coconala.com/contents_market/articles/cmpwpri2c084g830i00ylf3hl",
    title: "あなた6 × 彼1――恋人より夫婦向き。二人が結婚へ進みやすい理由",
    description: "「あの人を支えたい気持ちが強すぎて、自分を見失う時がある」 「あの人の挑戦を応援したいけれど、私の存在が忘れられそうで怖い」 「私たち、対等",
    image: "/gazou/column/suuhi/coconala/aisho-46.jpg",
  },
  "**次の一歩**　あの人に対して、思っていることを率直に伝える瞬間を作ってください。": {
    href: "https://coconala.com/contents_market/articles/cmpwq16et0791610h331yez8u",
    title: "あなた6 × 彼2――お互いが『帰る場所』になる。運命数が示す二人の未来",
    description: "「あの人が繊細だから、私が守らなきゃと思ってしまう」 「私の愛情が、重く感じられていないか不安になる」 「私たち、お互いに過保護になっていな",
    image: "/gazou/column/suuhi/coconala/aisho-47.jpg",
  },
  "**次の一歩**　あの人の楽しさに、無理に深さを求めず、その軽やかさを楽しんでください。": {
    href: "https://coconala.com/contents_market/articles/cmpwqepmm084x830iatox3xo9",
    title: "あなた6 × あの人3――正反対だから惹かれ合う。運命数が結ぶ特別なご縁",
    description: "「あの人の自由さが眩しくて、私が縛っていないか心配になる」 「私の愛情の深さが、あの人には重く感じられそうで怖い」 「私たち、楽しい関係を続",
    image: "/gazou/column/suuhi/coconala/aisho-48.jpg",
  },
  "**次の一歩**　定期的に、二人で記念になる小さな出来事を作ってください。": {
    href: "https://coconala.com/contents_market/articles/cmpwr23dt079r610h50lrtk6s",
    title: "あなた6 × あの人4――恋愛より結婚向き。二人が夫婦になりやすい理由",
    description: "「あの人は誠実だけど、感情表現が少なくて寂しい時がある」 「私の愛情を、ちゃんと受け取ってくれているのかな」 「私たちは、心の深いところで繋",
    image: "/gazou/column/suuhi/coconala/aisho-49.jpg",
  },
  "**次の一歩**　あの人の一人時間を、不安なく見守る練習をしてみてください。": {
    href: "https://coconala.com/contents_market/articles/cmpwrkaa6005w7g0hjsml5dpt",
    title: "あなた6 × あの人5――愛しているのに苦しい。その恋に必要なのは『手放す勇気』",
    description: "「あの人の自由さに、私の愛情がついていけない時がある」 「私の与える愛が、あの人には重く感じられそうで怖い」 「私たち、本当に長く続いていけ",
    image: "/gazou/column/suuhi/coconala/aisho-50.jpg",
  },
  "**次の一歩**　それぞれの友人関係や趣味も、意識的に大切にしてください。": {
    href: "https://coconala.com/contents_market/articles/cmpws299w07a6610h11d5gek2",
    title: "あなた6 × あの人6――こんな相手には、人生で何度も出会えない",
    description: "「お互いに愛情深くて、心地よすぎて怖い時がある」 「私たちは、本当に対等に愛し合えているのかな」 「優しさだけでは続かないこと、私たちは知ら",
    image: "/gazou/column/suuhi/coconala/aisho-51.jpg",
  },
  "**次の一歩**　あの人が静かにしているとき、何も求めずに隣にいる時間を作ってください。": {
    href: "https://coconala.com/contents_market/articles/cmpwsb7vc07ah610hfi5370tl",
    title: "あなた6 × あの人7――愛情深いあなたと孤独を愛する彼。二人の未来はどうなる？",
    description: "「あの人の静かな世界に、私の愛情が届いているのか不安」 「あの人を支えたいけれど、距離感がわからない」 「私たちは、本当の意味で繋がっている",
    image: "/gazou/column/suuhi/coconala/aisho-52.jpg",
  },
  "**次の一歩**　あの人の仕事を理解しつつ、二人だけの時間も大切に主張してください。": {
    href: "https://coconala.com/contents_market/articles/cmpwsjxpm078ua50h8319midy",
    title: "あなた6 × あの人8――彼の隣で未来を築く人。それがあなたである理由",
    description: "「あの人は仕事や目標に夢中で、私の愛情が後回しに感じる」 「あの人の挑戦を全力で支えたいけれど、見返りがほしくなる時がある」 「私たち、対等",
    image: "/gazou/column/suuhi/coconala/aisho-53.jpg",
  },
  "**次の一歩**　意見が違うときは、遠慮せず伝える練習をしてください。": {
    href: "https://coconala.com/contents_market/articles/cmpwsvadp07be610h5kig0t8s",
    title: "あなた6 × あの人9――一緒にいるだけで満たされる。奇跡のような恋の相性",
    description: "「あの人の優しさは、私だけのものじゃないと感じる時がある」 「あの人と同じくらい広い愛で、誰かを大切にできるかな」 「私たちの愛は、もう少し",
    image: "/gazou/column/suuhi/coconala/aisho-54.jpg",
  },
  "**次の一歩**　あの人と過ごした後、一人の時間を意識的に確保してください。": {
    href: "https://coconala.com/contents_market/articles/cmpwtgfue085s830i9cuzlv3a",
    title: "あなた7 × あの人1――この恋が苦しいのは、運命的に惹かれ合っているから",
    description: "「あの人の勢いについていけないことがある」 「私の静かな世界が、あの人には退屈に見えないか不安」 「私たちは、本当の意味で深く繋がれているの",
    image: "/gazou/column/suuhi/coconala/aisho-55.jpg",
  },
  "**次の一歩**　あの人に対して、勇気を持って一歩踏み込んでみてください。": {
    href: "https://coconala.com/contents_market/articles/cmpwtqlnb006u7g0h3zvw254c",
    title: "あなた7 × あの人2――連絡はあるのに不安になる。その理由を運命数が明かす",
    description: "「あの人の繊細さに、私はどう応えればいいかわからない」 「言葉が少ない私たちは、本当に通じ合えているのかな」 「私たちは、深く繋がっているは",
    image: "/gazou/column/suuhi/coconala/aisho-56.jpg",
  },
  "**次の一歩**　ご自身の静かな時間も大切にしながら、無理せず付き合ってください。": {
    href: "https://coconala.com/contents_market/articles/cmpwu2gvy07c5610h4kz6c1rn",
    title: "あなた7 × あの人3――あの人といると人生が変わる。その恋の正体とは",
    description: "「あの人の明るさに惹かれるけれど、私の静けさとは違う」 「あの人と一緒にいると、自分が浅く感じることがある」 「私たちは、本当に深いところで",
    image: "/gazou/column/suuhi/coconala/aisho-57.jpg",
  },
  "**次の一歩**　あの人に対して、感情を一度はっきり言葉にしてみてください。": {
    href: "https://coconala.com/contents_market/articles/cmpwudho400797g0hdg0zwif8",
    title: "あなた7 × あの人4――恋愛感情だけでは説明できない。二人を結ぶ絆とは",
    description: "「あの人は誠実だけど、私の内面の世界を共有してくれない気がする」 「言葉が少ない私たちは、本当に深く繋がっているのかな」 「日常は安定してい",
    image: "/gazou/column/suuhi/coconala/aisho-58.jpg",
  },
  "**次の一歩**　定期的に「あなたが大切」というメッセージを言葉で伝えてください。": {
    href: "https://coconala.com/contents_market/articles/cmpwulzfh07cr610h95xla4bv",
    title: "あなた7 × あの人5――この恋が苦しいのは、自由なあの人を愛してしまったから",
    description: "「あの人は誠実だけど、私の内面の世界を共有してくれない気がする」 「言葉が少ない私たちは、本当に深く繋がっているのかな」 「日常は安定してい",
    image: "/gazou/column/suuhi/coconala/aisho-59.jpg",
  },
  "**次の一歩**　一人になりたいときも、その理由を丁寧に伝えてください。": {
    href: "https://coconala.com/contents_market/articles/cmpwute560869830i1gyqt3jh",
    title: "あなた7 × あの人6――なぜか心を許してしまう。二人だけの特別な居場所",
    description: "「あの人の愛情深さに、私の静けさが返せていない気がする」 「あの人は私に近づきたがるけれど、私は一人の時間も大切で」 「私たち、本当の意味で",
    image: "/gazou/column/suuhi/coconala/aisho-60.jpg",
  },
  "**次の一歩**　意識的に「会話する時間」を予定として組み込んでください。": {
    href: "https://coconala.com/contents_market/articles/cmpwv078g07a4a50h7448zj8e",
    title: "あなた7 × あの人7――運命の相手かもしれない。でも進展しない恋",
    description: "「私たちは似ているけれど、本当に深く繋がれているのかな」 「お互いに静かすぎて、関係が止まってしまいそう」 「言葉の少ない私たちが、確かに愛",
    image: "/gazou/column/suuhi/coconala/aisho-61.jpg",
  },
  "**次の一歩**　あの人に、感情的な話題を一度持ち出してみてください。": {
    href: "https://coconala.com/contents_market/articles/cmpwv92co07aba50hkzjpqajl",
    title: "あなた7 × あの人8――実はこの組み合わせ、人生を大きく変える相性です",
    description: "「あの人の現実主義に、私の深さがついていけない時がある」 「あの人は前に進むのが速すぎて、私は思索の中で取り残されそう」 「私たち、根本的に",
    image: "/gazou/column/suuhi/coconala/aisho-62.jpg",
  },
  "**次の一歩**　話し合った内容を、何か一つだけ行動に移してください。": {
    href: "https://coconala.com/contents_market/articles/cmpwvsvbr00029k0hc04nxqp1",
    title: "あなた7 × あの人9――実はこの組み合わせ、運命の相手候補です",
    description: "「あの人の優しさは広いけれど、私の深さに届いているのかな」 「あの人は世界を見ているけれど、私の内面は見えているのかな」 「私たちは、深く繋",
    image: "/gazou/column/suuhi/coconala/aisho-63.jpg",
  },
};

const ARTICLE_METADATA: Record<string, Metadata> = {
  "wakare-danjo-shinri": {
    title: "別れた後の気持ちの変化——男女ですれ違う「悲しみのタイミング」と、復縁の可能性 - ルミナ",
    description:
      "別れた後の男女の心理変化の違いと、復縁の可能性が生まれるタイミングを解説。あの人がまだ気になる夜に読んでほしい話。",
    openGraph: {
      title: "別れた後の気持ちの変化——男女ですれ違う「悲しみのタイミング」と、復縁の可能性",
      description:
        "別れた後の男女の心理変化の違いと、復縁の可能性が生まれるタイミングを解説。あの人がまだ気になる夜に読んでほしい話。",
      type: "article",
    },
  },
  "motokare-kimochi": {
    title: "元彼の気持ち——別れた後も気になるあの人は、今なにを想っているのか - ルミナ",
    description:
      "別れた後の元彼の気持ちと男性心理を解説。元カノを思い出す瞬間、連絡してこない理由、復縁の可能性まで。あの人がまだ気になる夜に読んでほしい話。",
    openGraph: {
      title: "元彼の気持ち——別れた後も気になるあの人は、今なにを想っているのか",
      description:
        "別れた後の元彼の気持ちと男性心理を解説。元カノを思い出す瞬間、連絡してこない理由、復縁の可能性まで。あの人がまだ気になる夜に読んでほしい話。",
      type: "article",
    },
  },
  "sukinanoni-renraku-shinai": {
    title: "好きなのに連絡してこない男性は、何を考えているのか｜男性心理をやさしく解説 - ルミナ",
    description:
      "好きなのに連絡しない男性心理を解説。連絡こない理由、脈なしとの見分け方、自分から連絡していいかの判断基準まで。不安な夜に、少しだけ心が軽くなる話。",
    openGraph: {
      title: "好きなのに連絡してこない男性は、何を考えているのか",
      description:
        "好きなのに連絡しない男性心理を解説。連絡こない理由、脈なしとの見分け方、自分から連絡していいかの判断基準まで。不安な夜に、少しだけ心が軽くなる話。",
      type: "article",
    },
  },
  "kidokumushi-dansei": {
    title: "既読無視する男性の心の中で、本当は何が起きているのか｜男性心理をやさしく解説 - ルミナ",
    description:
      "既読無視する男性心理を解説。既読スルーの理由、わざと返信しない場合の本音、脈なしとの違いまで。返信がこない夜に、少しだけ心が軽くなる話。",
    openGraph: {
      title: "既読無視する男性の心の中で、本当は何が起きているのか",
      description:
        "既読無視する男性心理を解説。既読スルーの理由、わざと返信しない場合の本音、脈なしとの違いまで。返信がこない夜に、少しだけ心が軽くなる話。",
      type: "article",
    },
  },
  "renraku-matsu": {
    title: "連絡を待つ時間は、無駄じゃない｜好きな人から連絡こない夜に - ルミナ",
    description:
      "好きな人から連絡こない日が続いてつらいあなたへ。連絡が減った理由、待つことの意味、自分から連絡すべきか迷ったときの考え方を、やさしい言葉でお伝えします。",
    openGraph: {
      title: "連絡を待つ時間は、無駄じゃない",
      description:
        "好きな人から連絡こない日が続いてつらいあなたへ。連絡が減った理由、待つことの意味、自分から連絡すべきか迷ったときの考え方を、やさしい言葉でお伝えします。",
      type: "article",
    },
  },
  "renai-tenki": {
    title: "恋愛が動く5つのタイミング｜止まっている恋にも転機は来る - ルミナ",
    description:
      "恋愛が動くタイミングを5つ紹介。手放しかけたとき、環境が変わるとき、自分のために動き始めたとき——止まっているように見える恋にも転機がある理由と、その見つけ方。",
    openGraph: {
      title: "恋愛が動く5つのタイミング——止まっているように見える恋にも、転機は来る",
      description:
        "恋愛が動くタイミングを5つ紹介。手放しかけたとき、環境が変わるとき、自分のために動き始めたとき——止まっているように見える恋にも転機がある理由と、その見つけ方。",
      type: "article",
    },
  },
  "honki-koudou": {
    title: "男性が本気で好きな女性にだけ見せる8つの行動｜言葉にしない愛情の見つけ方 - ルミナ",
    description:
      "男性が本気で好きな女性にだけ見せる行動を8つ紹介。小さな変化に気づく、用事がないのに連絡してくる、弱さを見せる——言葉にしない男性の愛情表現の見つけ方。",
    openGraph: {
      title: "男性が本気で好きな女性にだけ見せる8つの行動——言葉にしない愛情の見つけ方",
      description:
        "男性が本気で好きな女性にだけ見せる行動を8つ紹介。小さな変化に気づく、用事がないのに連絡してくる、弱さを見せる——言葉にしない男性の愛情表現の見つけ方。",
      type: "article",
    },
  },
  "unmei-sign": {
    title: "運命の人に出会う前に現れる7つのサイン｜今のつらさは始まりの合図かもしれない - ルミナ",
    description:
      "運命の人に出会う前に現れるサインを7つ紹介。つらい時期が続くのは、大切な出会いの前兆かもしれません。恋愛に疲れた夜に読んでほしい話。",
    openGraph: {
      title: "運命の人に出会う前に現れる7つのサイン｜今のつらさは始まりの合図かもしれない",
      description:
        "運命の人に出会う前に現れるサインを7つ紹介。つらい時期が続くのは、大切な出会いの前兆かもしれません。恋愛に疲れた夜に読んでほしい話。",
      type: "article",
    },
  },
  "enkyori-aenai-fuan": {
    title: "遠距離で会えない不安に押しつぶされそうな夜に──会えない時間が関係を壊すとは限らない - ルミナ",
    description:
      "遠距離恋愛の不安を抱えるあなたへ。会えない時間はつらい。でもその時間が二人の関係を壊すとは限らない理由と、今夜できることを白の魔女ルミナがお伝えします。",
    openGraph: {
      title: "遠距離で会えない不安に押しつぶされそうな夜に──会えない時間が関係を壊すとは限らない",
      description:
        "遠距離恋愛の不安を抱えるあなたへ。会えない時間はつらい。でもその時間が二人の関係を壊すとは限らない理由と、今夜できることを白の魔女ルミナがお伝えします。",
      type: "article",
    },
  },
  "shitsuren-anata": {
    title: "失恋したあなたへ──あなたの魅力は、恋愛の結果では決まらない - ルミナ",
    description:
      "失恋の痛みの中にいるあなたへ。恋がうまくいかなかった＝魅力がない、ではありません。あなたの魅力は恋愛の結果では決まらない。白の魔女ルミナがやさしくお伝えします。",
    openGraph: {
      title: "失恋したあなたへ──あなたの魅力は、恋愛の結果では決まらない",
      description:
        "失恋の痛みの中にいるあなたへ。恋がうまくいかなかった＝魅力がない、ではありません。あなたの魅力は恋愛の結果では決まらない。白の魔女ルミナがやさしくお伝えします。",
      type: "article",
    },
  },
  "motokare-renraku-zenchou": {
    title: "元彼から連絡が来る前に起きる7つの前兆｜あなたの直感は間違っていない - ルミナ",
    description:
      "元彼から連絡が来る前に現れる7つの前兆を紹介。夢に出る、匂いで思い出す、偶然の一致が続く——あなたの直感を信じてほしい理由を、白の魔女ルミナがやさしくお伝えします。",
    openGraph: {
      title: "元彼から連絡が来る前に起きる7つの前兆——あなたの直感は、きっと間違っていません",
      description:
        "元彼から連絡が来る前に現れる7つの前兆を紹介。夢に出る、匂いで思い出す、偶然の一致が続く——あなたの直感を信じてほしい理由を、白の魔女ルミナがやさしくお伝えします。",
      type: "article",
    },
  },
  "kidoku-yoru": {
    title: "既読がつかない夜に読んでほしい話｜既読無視は終わりじゃない - ルミナ",
    description:
      "既読無視や既読スルーが続いて不安な夜に。返信こない時間の意味と、脈なしだと決めつけてしまう前に知ってほしいことを、やさしい言葉でお伝えします。",
    openGraph: {
      title: "既読がつかない夜に読んでほしい話",
      description:
        "既読無視や既読スルーが続いて不安な夜に。返信こない時間の意味と、脈なしだと決めつけてしまう前に知ってほしいことを、やさしい言葉でお伝えします。",
      type: "article",
    },
  },
  "toshishita-dansei-honki-sign": {
    title: "年下男性の本気の5つのサイン｜脈ありの見分け方を占い師が解説 - ルミナ",
    description:
      "年下男性が本気で好きな年上女性にだけ見せる5つのサインを占い師ルミナが解説。LINEや態度に現れる脈ありの見分け方、年の差恋愛の不安を解消するヒントをお届けします。",
    openGraph: {
      title: "年下の彼が見せる「本気」の5つのサイン──その愛情表現、見逃していませんか？",
      description:
        "年下男性が本気で好きな年上女性にだけ見せる5つのサインを占い師ルミナが解説。LINEや態度に現れる脈ありの見分け方、年の差恋愛の不安を解消するヒントをお届けします。",
      type: "article",
    },
  },
  "dansei-tsumetaku-naru-riyuu": {
    title: "男性が急に冷たくなる7つの理由｜嫌われたわけじゃない彼の本音を占い師が解説 - ルミナ",
    description:
      "昨日まで優しかった彼が急にそっけない。嫌われた？それとも…？男性が急に冷たくなる7つの理由と、そのときにやってはいけないこと・やるべきことを白の魔女ルミナがお伝えします。",
    openGraph: {
      title: "男性が急に冷たくなる7つの理由──嫌われたわけじゃない。彼の心で起きていること",
      description:
        "昨日まで優しかった彼が急にそっけない。嫌われた？それとも…？男性が急に冷たくなる7つの理由と、そのときにやってはいけないこと・やるべきことを白の魔女ルミナがお伝えします。",
      type: "article",
    },
  },
  "aishou-couple": {
    title: "相性がいいカップルの5つの共通点｜似ているより大切なことを占い師が解説 - ルミナ",
    description:
      "相性がいいカップルの共通点は「趣味が同じ」ではありません。本当に大切なのは、違いを受け入れて同じ方向を向けること。占いの現場で見てきた実例とともに解説します。",
    openGraph: {
      title: "相性がいいカップルの5つの共通点｜「似ている」より大切なこと",
      description:
        "相性がいいカップルの共通点は「趣味が同じ」ではありません。本当に大切なのは、違いを受け入れて同じ方向を向けること。占いの現場で見てきた実例とともに解説します。",
      type: "article",
    },
  },
  "myakuari-sign": {
    title: "男性の脈ありサイン7つ｜好きな女性にだけ見せる行動を占い師が解説 - ルミナ",
    description:
      "彼のあの行動は脈あり？ 男性が本気で好きな女性にだけ見せる7つのサインを、占いの現場で見てきた実例とともに解説。あなたの恋が動き出すヒントがここにあります。",
    openGraph: {
      title: "男性が本気で好きな女性にだけ見せる7つの脈ありサイン｜占い師が解説",
      description:
        "彼のあの行動は脈あり？ 男性が本気で好きな女性にだけ見せる7つのサインを、占いの現場で見てきた実例とともに解説。あなたの恋が動き出すヒントがここにあります。",
      type: "article",
    },
  },
  "sukisake-dansei": {
    title: "好き避けする男性の5つの特徴｜嫌い避けとの見分け方を占い師が解説 - ルミナ",
    description:
      "彼にそっけない態度を取られて不安なあなたへ。それは嫌われたのではなく、好き避けかもしれません。好き避けする男性の5つの特徴と嫌い避けとの見分け方を、占いの現場から解説します。",
    openGraph: {
      title: "好き避けする男性の5つの特徴｜嫌い避けとの見分け方を占い師が解説",
      description:
        "彼にそっけない態度を取られて不安なあなたへ。それは嫌われたのではなく、好き避けかもしれません。好き避けする男性の5つの特徴と嫌い避けとの見分け方を、占いの現場から解説します。",
      type: "article",
    },
  },
  "suki-to-shuchaku-no-chigai": {
    title: "「好き」と「執着」の違いとは？自分の気持ちを整理する5つの問いかけ｜占い師が解説 - ルミナ",
    description:
      "好きなのか、執着なのか。その答えがわからなくて苦しい夜に。自分の気持ちの正体を知るための5つの問いかけと、今夜からできる感情の整理法を白の魔女ルミナがお伝えします。",
    openGraph: {
      title: "「好き」と「執着」の違いに気づいたとき、恋は変わり始める──あなたの気持ちを整理する5つの問いかけ",
      description:
        "好きなのか、執着なのか。その答えがわからなくて苦しい夜に。自分の気持ちの正体を知るための5つの問いかけと、今夜からできる感情の整理法を白の魔女ルミナがお伝えします。",
      type: "article",
    },
  },
  "dekiai-sareru-josei": {
    title: "彼に溺愛される女性が絶対にしない5つのこと｜愛される秘訣を占い師が解説 - ルミナ",
    description:
      "溺愛される女性はテクニックを使っていない。むしろ「しないこと」に秘密がありました。彼にずっと愛される女性の在り方を、白の魔女ルミナが占いの現場から見えた実例とともにお伝えします。",
    openGraph: {
      title: "彼に溺愛される女性が絶対にしない5つのこと──愛される秘訣は「頑張らない」ことでした",
      description:
        "溺愛される女性はテクニックを使っていない。むしろ「しないこと」に秘密がありました。彼にずっと愛される女性の在り方を、白の魔女ルミナが占いの現場から見えた実例とともにお伝えします。",
      type: "article",
    },
  },
  "ishiki-shitemorau": {
    title: "好きな人に意識してもらう5つの方法｜駆け引きより大切なことを占い師が解説 - ルミナ",
    description:
      "好きな人に意識してもらいたい。でも駆け引きは苦手。そんなあなたに、テクニックではなく「あなたらしさ」で彼の心に残る5つの方法をお伝えします。",
    openGraph: {
      title: "好きな人に意識してもらう5つの方法｜駆け引きより大切なこと",
      description:
        "好きな人に意識してもらいたい。でも駆け引きは苦手。そんなあなたに、テクニックではなく「あなたらしさ」で彼の心に残る5つの方法をお伝えします。",
      type: "article",
    },
  },
  "aitai-josei": {
    title: "男性がまた会いたいと思う女性の5つの特徴｜追いかけなくても選ばれる理由を占い師が解説 - ルミナ",
    description:
      "男性がまた会いたいと思う女性には、共通する特徴があります。追いかけるのではなく、自然と選ばれる女性の5つの特徴を、占いの現場から解説します。",
    openGraph: {
      title: "男性が「また会いたい」と思う女性の5つの特徴｜追いかけなくても選ばれる理由",
      description:
        "男性がまた会いたいと思う女性には、共通する特徴があります。追いかけるのではなく、自然と選ばれる女性の5つの特徴を、占いの現場から解説します。",
      type: "article",
    },
  },
  "dansei-chinmoku": {
    title: "男性が急に黙る5つの理由｜沈黙の心理を占い師が解説 - ルミナ",
    description:
      "彼が急に黙ってしまう。怒ってる？冷めた？──不安になるその沈黙、実は男性特有の心理が隠れています。男性が黙る5つの理由と、そのときの接し方を占い師が解説します。",
    openGraph: {
      title: "男性が急に黙る5つの理由｜沈黙は「怒り」ではなく「整理」かもしれません",
      description:
        "彼が急に黙ってしまう。怒ってる？冷めた？──不安になるその沈黙、実は男性特有の心理が隠れています。男性が黙る5つの理由と、そのときの接し方を占い師が解説します。",
      type: "article",
    },
  },
  "kenntaiki-norikoeru": {
    title: "倦怠期の乗り越え方5つ｜マンネリは関係が深まるサインを占い師が解説 - ルミナ",
    description:
      "倦怠期はカップルの終わりではなく、関係が深まる入口です。ドキドキが減ったと感じたときに試してほしい5つのヒントを、占いの現場から解説します。",
    openGraph: {
      title: "倦怠期は「終わり」ではなく「始まり」──二人の関係が深まる5つのヒント",
      description:
        "倦怠期はカップルの終わりではなく、関係が深まる入口です。ドキドキが減ったと感じたときに試してほしい5つのヒントを、占いの現場から解説します。",
      type: "article",
    },
  },
  "kenka-nakanaori": {
    title: "彼氏との喧嘩後の仲直り方法5つ｜関係を深めるきっかけに変える方法を占い師が解説 - ルミナ",
    description:
      "彼氏と喧嘩してしまった。仲直りしたいけど、どう切り出せばいいかわからない。喧嘩を関係が深まるきっかけに変える5つのステップを占い師が解説します。",
    openGraph: {
      title: "彼氏との喧嘩のあと、上手に仲直りするための5つのステップ",
      description:
        "彼氏と喧嘩してしまった。仲直りしたいけど、どう切り出せばいいかわからない。喧嘩を関係が深まるきっかけに変える5つのステップを占い師が解説します。",
      type: "article",
    },
  },
  "taisetsu-ni-sareteinai": {
    title: "彼氏に大切にされていないと感じたら｜愛情表現のすれ違いに気づく5つの視点 - ルミナ",
    description:
      "彼に大切にされていないと感じるとき、本当に足りないのは彼の愛情でしょうか。愛し方のすれ違いに気づく5つの視点を、占い師の視点からお伝えします。",
    openGraph: {
      title: "「大切にされていない」と感じたとき、本当に足りないのは彼の愛情ですか？",
      description:
        "彼に大切にされていないと感じるとき、本当に足りないのは彼の愛情でしょうか。愛し方のすれ違いに気づく5つの視点を、占い師の視点からお伝えします。",
      type: "article",
    },
  },
  "tarot-renai": {
    title: "恋愛占いでよく出るタロットカード7枚｜カードの意味と読み方を占い師が解説 - ルミナ",
    description:
      "恋愛占いでよく出るタロットカード7枚を厳選。それぞれのカードが恋愛においてどんなメッセージを持つのか、占い師が実例を交えてやさしく解説します。",
    openGraph: {
      title: "恋愛占いでよく出るタロットカード7枚｜あなたの恋に寄り添うカードの意味",
      description:
        "恋愛占いでよく出るタロットカード7枚を厳選。それぞれのカードが恋愛においてどんなメッセージを持つのか、占い師が実例を交えてやさしく解説します。",
      type: "article",
    },
  },
  "suuhijutsu-aishou": {
    title: "数秘術で見る恋愛相性｜運命数でわかる二人の相性を占い師が解説 - ルミナ",
    description:
      "数秘術で恋愛の相性がわかるって本当？誕生日から計算する運命数の出し方と、各ナンバーの恋愛傾向、相性の見方をやさしく解説します。",
    openGraph: {
      title: "数秘術で見る恋愛相性｜誕生日でわかる、二人の本質的なつながり",
      description:
        "数秘術で恋愛の相性がわかるって本当？誕生日から計算する運命数の出し方と、各ナンバーの恋愛傾向、相性の見方をやさしく解説します。",
      type: "article",
    },
  },
  "enkyori-renai": {
    title: "遠距離恋愛を乗り越える5つのコツ｜会えない時間の過ごし方を占い師が解説 - ルミナ",
    description:
      "遠距離恋愛は不安がつきもの。でも、会えない時間の過ごし方次第で二人の関係はもっと強くなれます。遠距離を乗り越えるための5つのコツを占い師がお伝えします。",
    openGraph: {
      title: "遠距離恋愛を乗り越える5つのコツ｜会えない時間が、二人を強くする",
      description:
        "遠距離恋愛は不安がつきもの。でも、会えない時間の過ごし方次第で二人の関係はもっと強くなれます。遠距離を乗り越えるための5つのコツを占い師がお伝えします。",
      type: "article",
    },
  },
  "matching-app": {
    title: "マッチングアプリで初めて会う前の注意点5つ｜安心して恋を始めるために占い師が伝えたいこと - ルミナ",
    description:
      "マッチングアプリで気になる人と初めて会うことになった。嬉しい反面、不安もいっぱい。会う前に知っておきたい5つのことを、あなたの安全と恋を守るためにお伝えします。",
    openGraph: {
      title: "マッチングアプリで初めて会う前に知っておきたい5つのこと｜安心して恋を始めるために",
      description:
        "マッチングアプリで気になる人と初めて会うことになった。嬉しい反面、不安もいっぱい。会う前に知っておきたい5つのことを、あなたの安全と恋を守るためにお伝えします。",
      type: "article",
    },
  },
  "motto-nakayoku": {
    title: "彼ともっと仲良くなる5つの習慣｜付き合っているからこそ大切にしたいことを占い師が解説 - ルミナ",
    description:
      "彼ともっと仲良くなりたい。付き合っているからこそ忘れがちな、二人の関係を深める5つの習慣を占い師ルミナがお伝えします。",
    openGraph: {
      title: "彼ともっと仲良くなる5つの習慣｜付き合っているからこそ大切にしたいこと",
      description:
        "彼ともっと仲良くなりたい。付き合っているからこそ忘れがちな、二人の関係を深める5つの習慣を占い師ルミナがお伝えします。",
      type: "article",
    },
  },
  "birthday-present": {
    title: "彼の誕生日プレゼントの選び方5つ｜何をあげるかより大切なことを占い師が解説 - ルミナ",
    description:
      "彼の誕生日プレゼント、何がいいか悩んでいませんか。大切なのは「何をあげるか」ではなく「どう選ぶか」。喜ばれるプレゼント選びの5つのコツをお伝えします。",
    openGraph: {
      title: "彼の誕生日プレゼント、何がいい？──選び方で差がつく5つのコツ",
      description:
        "彼の誕生日プレゼント、何がいいか悩んでいませんか。大切なのは「何をあげるか」ではなく「どう選ぶか」。喜ばれるプレゼント選びの5つのコツをお伝えします。",
      type: "article",
    },
  },
  "kokuhaku-mayou": {
    title: "告白されたけど迷うときに考えたい5つのこと｜返事を急がなくていい理由を占い師が解説 - ルミナ",
    description:
      "告白されたけど、すぐに返事ができない。好きかわからない。そんなとき、返事を出す前に自分の心に聞いてほしい5つのことを占い師ルミナがお伝えします。",
    openGraph: {
      title: "告白されたけど迷っている──返事を出す前に、自分に聞いてほしい5つのこと",
      description:
        "告白されたけど、すぐに返事ができない。好きかわからない。そんなとき、返事を出す前に自分の心に聞いてほしい5つのことを占い師ルミナがお伝えします。",
      type: "article",
    },
  },
  "fukuen-couple": {
    title: "復縁できるカップルの特徴5つ｜可能性を見極めるポイントを占い師が解説 - ルミナ",
    description:
      "復縁できるカップルには共通する特徴があります。あなたと元カレに当てはまるものはありますか？復縁の可能性を見極める5つのポイントを占い師がお伝えします。",
    openGraph: {
      title: "復縁できるカップルに共通する5つの特徴｜あなたたちに当てはまるものはありますか？",
      description:
        "復縁できるカップルには共通する特徴があります。あなたと元カレに当てはまるものはありますか？復縁の可能性を見極める5つのポイントを占い師がお伝えします。",
      type: "article",
    },
  },
  "kincho-shinai": {
    title: "好きな人の前で緊張しなくなる方法5つ｜ありのままでいられるヒントを占い師が解説 - ルミナ",
    description:
      "好きな人の前だと緊張して自分が出せない。そんなあなたに、無理に緊張をなくすのではなく、緊張したままでも自然体でいられる5つのヒントをお伝えします。",
    openGraph: {
      title: "好きな人の前で緊張してしまうあなたへ──自然体でいられる5つのヒント",
      description:
        "好きな人の前だと緊張して自分が出せない。そんなあなたに、無理に緊張をなくすのではなく、緊張したままでも自然体でいられる5つのヒントをお伝えします。",
      type: "article",
    },
  },
  "suki-yume": {
    title: "好きな人が夢に出てきた意味5つ｜占い師が読み解く夢のメッセージ - ルミナ",
    description:
      "好きな人が夢に出てきた。あの夢に意味はあるの？占い師ルミナが、夢のパターン別に隠されたメッセージを読み解きます。",
    openGraph: {
      title: "好きな人が夢に出てきた──その夢が伝えている5つの意味",
      description:
        "好きな人が夢に出てきた。あの夢に意味はあるの？占い師ルミナが、夢のパターン別に隠されたメッセージを読み解きます。",
      type: "article",
    },
  },
  "umakuiku-hito": {
    title: "恋がうまくいく人の5つの共通点｜占い師が見てきた幸せな恋愛の秘訣 - ルミナ",
    description:
      "恋がうまくいく人は何が違うのか。占い師がたくさんのカップルを見てきた中で気づいた5つの共通点をお伝えします。特別な才能ではなく、小さな心がけの違いです。",
    openGraph: {
      title: "恋がうまくいく人の5つの共通点｜特別な才能ではなく、小さな心がけ",
      description:
        "恋がうまくいく人は何が違うのか。占い師がたくさんのカップルを見てきた中で気づいた5つの共通点をお伝えします。特別な才能ではなく、小さな心がけの違いです。",
      type: "article",
    },
  },
  "first-date": {
    title: "初デートで失敗しない5つのコツ｜緊張するあなたへ占い師が伝えたいこと - ルミナ",
    description:
      "初デートが決まってドキドキしているあなたへ。失敗しないために大切な5つのコツと、緊張をほぐす考え方を占い師ルミナがお伝えします。",
    openGraph: {
      title: "初デートで失敗しない5つのコツ｜緊張するあなたに占い師が伝えたいこと",
      description:
        "初デートが決まってドキドキしているあなたへ。失敗しないために大切な5つのコツと、緊張をほぐす考え方を占い師ルミナがお伝えします。",
      type: "article",
    },
  },
  "kaiwa-wadai": {
    title: "好きな人との会話が盛り上がる5つの話題｜沈黙が怖くなくなるヒントを占い師が解説 - ルミナ",
    description:
      "好きな人の前だと何を話していいかわからない。そんなあなたに、自然と会話が盛り上がる5つの話題と、沈黙が怖くなくなる考え方をお伝えします。",
    openGraph: {
      title: "好きな人との会話が盛り上がる5つの話題｜沈黙が怖くなくなるヒント",
      description:
        "好きな人の前だと何を話していいかわからない。そんなあなたに、自然と会話が盛り上がる5つの話題と、沈黙が怖くなくなる考え方をお伝えします。",
      type: "article",
    },
  },
  "kataomoi-nagai": {
    title: "片思いが長い人の特徴5つ｜動けない理由と抜け出すヒントを占い師が解説 - ルミナ",
    description:
      "片思いが長く続いている。進展しないのに諦められない。その理由と、ここから一歩踏み出すためのヒントを占い師ルミナがお伝えします。",
    openGraph: {
      title: "片思いが長い人に共通する5つのこと｜動けないあなたへ、ルミナからの手紙",
      description:
        "片思いが長く続いている。進展しないのに諦められない。その理由と、ここから一歩踏み出すためのヒントを占い師ルミナがお伝えします。",
      type: "article",
    },
  },
  "nagai-kataomoi": {
    title: "何年も同じ人を想い続けるあなたへ｜長く続く片思いを動かすために確かめたい3つのことを占い師が解説 - ルミナ",
    description:
      "何年も同じ人を想い続けて苦しい。長く続く片思いを動かすために、まず自分の心と向き合って確かめたい3つのことを占い師ルミナがお伝えします。",
    openGraph: {
      title: "何年も同じ人を想い続けるあなたへ｜長く続く片思いを動かすために確かめたい3つのこと",
      description:
        "何年も同じ人を想い続けて苦しい。長く続く片思いを動かすために、まず自分の心と向き合って確かめたい3つのことを占い師ルミナがお伝えします。",
      type: "article",
    },
  },
  "kidoku-through": {
    title: "既読スルーされたときの対処法5つ｜追いメッセージの前に読んでほしいこと - ルミナ",
    description:
      "既読スルーされて不安なあなたへ。追いメッセージを送る前に知ってほしい5つの対処法。焦らなくて大丈夫、その既読スルーには理由があります。",
    openGraph: {
      title: "既読スルーされたときの5つの対処法｜追いメッセージの前に読んでほしい",
      description:
        "既読スルーされて不安なあなたへ。追いメッセージを送る前に知ってほしい5つの対処法。焦らなくて大丈夫、その既読スルーには理由があります。",
      type: "article",
    },
  },
  "kawaii-shunkan": {
    title: "男性がこの子可愛いなと思う7つの瞬間｜意外と見られているあなたの素顔を占い師が解説 - ルミナ",
    description:
      "男性はどんな瞬間に女性を可愛いと思うのか。実はメイクや服装ではなく、ふとした仕草や表情に惹かれています。男性目線の7つの瞬間をお伝えします。",
    openGraph: {
      title: "男性が「この子可愛いな」と思う7つの瞬間｜意外と見られているあなたの素顔",
      description:
        "男性はどんな瞬間に女性を可愛いと思うのか。実はメイクや服装ではなく、ふとした仕草や表情に惹かれています。男性目線の7つの瞬間をお伝えします。",
      type: "article",
    },
  },
  "renaiun-agaru": {
    title: "恋愛運が上がる5つの習慣｜占い師が教える今日からできること - ルミナ",
    description:
      "恋愛運を上げたいなら、特別なことは必要ありません。占い師ルミナが、今日からすぐに始められる5つの習慣をお伝えします。",
    openGraph: {
      title: "恋愛運が上がる5つの習慣｜占い師が教える、今日からできること",
      description:
        "恋愛運を上げたいなら、特別なことは必要ありません。占い師ルミナが、今日からすぐに始められる5つの習慣をお伝えします。",
      type: "article",
    },
  },
  "shokuba-renai": {
    title: "職場恋愛の片思い｜バレずに距離を縮める5つのステップを占い師が解説 - ルミナ",
    description:
      "職場で好きな人ができた。でもバレたくない、失敗したら気まずい。そんな悩みを持つあなたに、職場恋愛ならではの距離の縮め方を5つのステップでお伝えします。",
    openGraph: {
      title: "職場恋愛の片思い──バレずに距離を縮める5つのステップ",
      description:
        "職場で好きな人ができた。でもバレたくない、失敗したら気まずい。そんな悩みを持つあなたに、職場恋愛ならではの距離の縮め方を5つのステップでお伝えします。",
      type: "article",
    },
  },
  "shiawase-nanoni-fuan": {
    title: "幸せなはずなのに不安な理由｜恋愛で満たされない気持ちの正体を占い師が解説 - ルミナ",
    description:
      "彼氏がいるのに不安。幸せなはずなのに満たされない。その気持ちの正体と、不安を感じる自分をゆるすための5つの視点を占い師ルミナがお伝えします。",
    openGraph: {
      title: "幸せなはずなのに不安──その気持ちの正体と、自分をゆるす5つの視点",
      description:
        "彼氏がいるのに不安。幸せなはずなのに満たされない。その気持ちの正体と、不安を感じる自分をゆるすための5つの視点を占い師ルミナがお伝えします。",
      type: "article",
    },
  },
  "numerology-aisho-81": {
    title: "二人が出会った意味を知る本｜運命数が紐解く81通りの恋の物語 - ルミナ",
    description:
      "あの人との相性、本当に合っているのかな──そんな問いに、ピタゴラスから続く数秘術で答えを見つけていきます。運命数の出し方と、81通りの組み合わせ全てを白の魔女ルミナが解説します。",
    openGraph: {
      title: "二人が出会った意味を知る本──運命数が紐解く81通りの恋の物語",
      description:
        "あの人との相性、本当に合っているのかな──そんな問いに、ピタゴラスから続く数秘術で答えを見つけていきます。運命数の出し方と、81通りの組み合わせ全てを白の魔女ルミナが解説します。",
      type: "article",
    },
  },
};

const ARTICLE_JSONLD: Record<string, object> = {
  "wakare-danjo-shinri": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "別れた後の気持ちの変化——男女ですれ違う「悲しみのタイミング」と、復縁の可能性",
    description:
      "別れた後の男女の心理変化の違いと、復縁の可能性が生まれるタイミングを解説。あの人がまだ気になる夜に読んでほしい話。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "motokare-kimochi": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "元彼の気持ち——別れた後も気になるあの人は、今なにを想っているのか",
    description:
      "別れた後の元彼の気持ちと男性心理を解説。元カノを思い出す瞬間、連絡してこない理由、復縁の可能性まで。あの人がまだ気になる夜に読んでほしい話。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "sukinanoni-renraku-shinai": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "好きなのに連絡してこない男性は、何を考えているのか",
    description:
      "好きなのに連絡しない男性心理を解説。連絡こない理由、脈なしとの見分け方、自分から連絡していいかの判断基準まで。不安な夜に、少しだけ心が軽くなる話。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "kidokumushi-dansei": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "既読無視する男性の心の中で、本当は何が起きているのか",
    description:
      "既読無視する男性心理を解説。既読スルーの理由、わざと返信しない場合の本音、脈なしとの違いまで。返信がこない夜に、少しだけ心が軽くなる話。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "renraku-matsu": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "連絡を待つ時間は、無駄じゃない",
    description:
      "好きな人から連絡こない日が続いてつらいあなたへ。連絡が減った理由、待つことの意味、自分から連絡すべきか迷ったときの考え方を、やさしい言葉でお伝えします。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "renai-tenki": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "恋愛が動く5つのタイミング——止まっているように見える恋にも、転機は来る",
    description:
      "恋愛が動くタイミングを5つ紹介。手放しかけたとき、環境が変わるとき、自分のために動き始めたとき——止まっているように見える恋にも転機がある理由と、その見つけ方。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "honki-koudou": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "男性が本気で好きな女性にだけ見せる8つの行動——言葉にしない愛情の見つけ方",
    description:
      "男性が本気で好きな女性にだけ見せる行動を8つ紹介。小さな変化に気づく、用事がないのに連絡してくる、弱さを見せる——言葉にしない男性の愛情表現の見つけ方。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "unmei-sign": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "運命の人に出会う前に現れる7つのサイン｜今のつらさは始まりの合図かもしれない",
    description:
      "運命の人に出会う前に現れるサインを7つ紹介。つらい時期が続くのは、大切な出会いの前兆かもしれません。恋愛に疲れた夜に読んでほしい話。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "enkyori-aenai-fuan": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "遠距離で会えない不安に押しつぶされそうな夜に──会えない時間が関係を壊すとは限らない",
    description:
      "遠距離恋愛の不安を抱えるあなたへ。会えない時間はつらい。でもその時間が二人の関係を壊すとは限らない理由と、今夜できることを白の魔女ルミナがお伝えします。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "shitsuren-anata": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "失恋したあなたへ──あなたの魅力は、恋愛の結果では決まらない",
    description:
      "失恋の痛みの中にいるあなたへ。恋がうまくいかなかった＝魅力がない、ではありません。あなたの魅力は恋愛の結果では決まらない。白の魔女ルミナがやさしくお伝えします。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "motokare-renraku-zenchou": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "元彼から連絡が来る前に起きる7つの前兆——あなたの直感は、きっと間違っていません",
    description:
      "元彼から連絡が来る前に現れる7つの前兆を紹介。夢に出る、匂いで思い出す、偶然の一致が続く——あなたの直感を信じてほしい理由を、白の魔女ルミナがやさしくお伝えします。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "kidoku-yoru": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "既読がつかない夜に読んでほしい話",
    description:
      "既読無視や既読スルーが続いて不安な夜に。返信こない時間の意味と、脈なしだと決めつけてしまう前に知ってほしいことを、やさしい言葉でお伝えします。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "toshishita-dansei-honki-sign": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "年下の彼が見せる「本気」の5つのサイン──その愛情表現、見逃していませんか？",
    description:
      "年下男性が本気で好きな年上女性にだけ見せる5つのサインを占い師ルミナが解説。LINEや態度に現れる脈ありの見分け方、年の差恋愛の不安を解消するヒントをお届けします。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "dansei-tsumetaku-naru-riyuu": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "男性が急に冷たくなる7つの理由──嫌われたわけじゃない。彼の心で起きていること",
    description:
      "昨日まで優しかった彼が急にそっけない。嫌われた？それとも…？男性が急に冷たくなる7つの理由と、そのときにやってはいけないこと・やるべきことを白の魔女ルミナがお伝えします。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "aishou-couple": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "相性がいいカップルの5つの共通点｜「似ている」より大切なこと",
    description:
      "相性がいいカップルの共通点は「趣味が同じ」ではありません。本当に大切なのは、違いを受け入れて同じ方向を向けること。占いの現場で見てきた実例とともに解説します。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "myakuari-sign": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "男性が本気で好きな女性にだけ見せる7つの脈ありサイン｜占い師が解説",
    description:
      "彼のあの行動は脈あり？ 男性が本気で好きな女性にだけ見せる7つのサインを、占いの現場で見てきた実例とともに解説。あなたの恋が動き出すヒントがここにあります。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "sukisake-dansei": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "好き避けする男性の5つの特徴｜嫌われたと思ったら、実は好意だった",
    description:
      "彼にそっけない態度を取られて不安なあなたへ。それは嫌われたのではなく、好き避けかもしれません。好き避けする男性の5つの特徴と嫌い避けとの見分け方を、占いの現場から解説します。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "suki-to-shuchaku-no-chigai": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "「好き」と「執着」の違いに気づいたとき、恋は変わり始める──あなたの気持ちを整理する5つの問いかけ",
    description:
      "好きなのか、執着なのか。その答えがわからなくて苦しい夜に。自分の気持ちの正体を知るための5つの問いかけと、今夜からできる感情の整理法を白の魔女ルミナがお伝えします。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "dekiai-sareru-josei": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "彼に溺愛される女性が絶対にしない5つのこと──愛される秘訣は「頑張らない」ことでした",
    description:
      "溺愛される女性はテクニックを使っていない。むしろ「しないこと」に秘密がありました。彼にずっと愛される女性の在り方を、白の魔女ルミナが占いの現場から見えた実例とともにお伝えします。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "ishiki-shitemorau": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "好きな人に意識してもらう5つの方法｜駆け引きより大切なこと",
    description:
      "好きな人に意識してもらいたい。でも駆け引きは苦手。そんなあなたに、テクニックではなく「あなたらしさ」で彼の心に残る5つの方法をお伝えします。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "aitai-josei": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "男性が「また会いたい」と思う女性の5つの特徴｜追いかけなくても選ばれる理由",
    description:
      "男性がまた会いたいと思う女性には、共通する特徴があります。追いかけるのではなく、自然と選ばれる女性の5つの特徴を、占いの現場から解説します。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "dansei-chinmoku": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "男性が急に黙る5つの理由｜沈黙は「怒り」ではなく「整理」かもしれません",
    description:
      "彼が急に黙ってしまう。怒ってる？冷めた？──不安になるその沈黙、実は男性特有の心理が隠れています。男性が黙る5つの理由と、そのときの接し方を占い師が解説します。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "kenntaiki-norikoeru": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "倦怠期は「終わり」ではなく「始まり」──二人の関係が深まる5つのヒント",
    description:
      "倦怠期はカップルの終わりではなく、関係が深まる入口です。ドキドキが減ったと感じたときに試してほしい5つのヒントを、占いの現場から解説します。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "kenka-nakanaori": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "彼氏との喧嘩のあと、上手に仲直りするための5つのステップ",
    description:
      "彼氏と喧嘩してしまった。仲直りしたいけど、どう切り出せばいいかわからない。喧嘩を関係が深まるきっかけに変える5つのステップを占い師が解説します。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "taisetsu-ni-sareteinai": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "「大切にされていない」と感じたとき、本当に足りないのは彼の愛情ですか？",
    description:
      "彼に大切にされていないと感じるとき、本当に足りないのは彼の愛情でしょうか。愛し方のすれ違いに気づく5つの視点を、占い師の視点からお伝えします。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "tarot-renai": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "恋愛占いでよく出るタロットカード7枚｜あなたの恋に寄り添うカードの意味",
    description:
      "恋愛占いでよく出るタロットカード7枚を厳選。それぞれのカードが恋愛においてどんなメッセージを持つのか、占い師が実例を交えてやさしく解説します。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "suuhijutsu-aishou": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "数秘術で見る恋愛相性｜誕生日でわかる、二人の本質的なつながり",
    description:
      "数秘術で恋愛の相性がわかるって本当？誕生日から計算する運命数の出し方と、各ナンバーの恋愛傾向、相性の見方をやさしく解説します。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "shiawase-nanoni-fuan": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "幸せなはずなのに不安──その気持ちの正体と、自分をゆるす5つの視点",
    description:
      "彼氏がいるのに不安。幸せなはずなのに満たされない。その気持ちの正体と、不安を感じる自分をゆるすための5つの視点を占い師ルミナがお伝えします。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "enkyori-renai": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "遠距離恋愛を乗り越える5つのコツ｜会えない時間が、二人を強くする",
    description:
      "遠距離恋愛は不安がつきもの。でも、会えない時間の過ごし方次第で二人の関係はもっと強くなれます。遠距離を乗り越えるための5つのコツを占い師がお伝えします。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "umakuiku-hito": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "恋がうまくいく人の5つの共通点｜特別な才能ではなく、小さな心がけ",
    description:
      "恋がうまくいく人は何が違うのか。占い師がたくさんのカップルを見てきた中で気づいた5つの共通点をお伝えします。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "matching-app": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "マッチングアプリで初めて会う前に知っておきたい5つのこと｜安心して恋を始めるために",
    description:
      "マッチングアプリで気になる人と初めて会うことになった。嬉しい反面、不安もいっぱい。会う前に知っておきたい5つのことを、あなたの安全と恋を守るためにお伝えします。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "birthday-present": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "彼の誕生日プレゼント、何がいい？──選び方で差がつく5つのコツ",
    description:
      "彼の誕生日プレゼント、何がいいか悩んでいませんか。大切なのは「何をあげるか」ではなく「どう選ぶか」。喜ばれるプレゼント選びの5つのコツをお伝えします。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "kokuhaku-mayou": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "告白されたけど迷っている──返事を出す前に、自分に聞いてほしい5つのこと",
    description:
      "告白されたけど、すぐに返事ができない。好きかわからない。そんなとき、返事を出す前に自分の心に聞いてほしい5つのことを占い師ルミナがお伝えします。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "fukuen-couple": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "復縁できるカップルに共通する5つの特徴｜あなたたちに当てはまるものはありますか？",
    description:
      "復縁できるカップルには共通する特徴があります。あなたと元カレに当てはまるものはありますか？復縁の可能性を見極める5つのポイントを占い師がお伝えします。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "suki-yume": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "好きな人が夢に出てきた──その夢が伝えている5つの意味",
    description:
      "好きな人が夢に出てきた。あの夢に意味はあるの？占い師ルミナが、夢のパターン別に隠されたメッセージを読み解きます。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "motto-nakayoku": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "彼ともっと仲良くなる5つの習慣｜付き合っているからこそ大切にしたいこと",
    description:
      "彼ともっと仲良くなりたい。付き合っているからこそ忘れがちな、二人の関係を深める5つの習慣を占い師ルミナがお伝えします。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "kataomoi-nagai": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "片思いが長い人に共通する5つのこと｜動けないあなたへ、ルミナからの手紙",
    description:
      "片思いが長く続いている。進展しないのに諦められない。その理由と、ここから一歩踏み出すためのヒントを占い師ルミナがお伝えします。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "nagai-kataomoi": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "何年も同じ人を想い続けるあなたへ｜長く続く片思いを動かすために確かめたい3つのこと",
    description:
      "何年も同じ人を想い続けて苦しい。長く続く片思いを動かすために、まず自分の心と向き合って確かめたい3つのことを占い師ルミナがお伝えします。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "kidoku-through": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "既読スルーされたときの5つの対処法｜追いメッセージの前に読んでほしい",
    description:
      "既読スルーされて不安なあなたへ。追いメッセージを送る前に知ってほしい5つの対処法。焦らなくて大丈夫、その既読スルーには理由があります。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "kawaii-shunkan": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "男性が「この子可愛いな」と思う7つの瞬間｜意外と見られているあなたの素顔",
    description:
      "男性はどんな瞬間に女性を可愛いと思うのか。実はメイクや服装ではなく、ふとした仕草や表情に惹かれています。男性目線の7つの瞬間をお伝えします。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "first-date": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "初デートで失敗しない5つのコツ｜緊張するあなたに占い師が伝えたいこと",
    description:
      "初デートが決まってドキドキしているあなたへ。失敗しないために大切な5つのコツと、緊張をほぐす考え方を占い師ルミナがお伝えします。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "kaiwa-wadai": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "好きな人との会話が盛り上がる5つの話題｜沈黙が怖くなくなるヒント",
    description:
      "好きな人の前だと何を話していいかわからない。そんなあなたに、自然と会話が盛り上がる5つの話題と、沈黙が怖くなくなる考え方をお伝えします。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "renaiun-agaru": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "恋愛運が上がる5つの習慣｜占い師が教える、今日からできること",
    description:
      "恋愛運を上げたいなら、特別なことは必要ありません。占い師ルミナが、今日からすぐに始められる5つの習慣をお伝えします。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "shokuba-renai": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "職場恋愛の片思い──バレずに距離を縮める5つのステップ",
    description:
      "職場で好きな人ができた。でもバレたくない、失敗したら気まずい。そんな悩みを持つあなたに、職場恋愛ならではの距離の縮め方を5つのステップでお伝えします。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "kincho-shinai": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "好きな人の前で緊張してしまうあなたへ──自然体でいられる5つのヒント",
    description:
      "好きな人の前だと緊張して自分が出せない。そんなあなたに、無理に緊張をなくすのではなく、緊張したままでも自然体でいられる5つのヒントをお伝えします。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
  "numerology-aisho-81": {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "二人が出会った意味を知る本──運命数が紐解く81通りの恋の物語",
    description:
      "あの人との相性、本当に合っているのかな──そんな問いに、ピタゴラスから続く数秘術で答えを見つけていきます。運命数の出し方と、81通りの組み合わせ全てを白の魔女ルミナが解説します。",
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  },
};

type PageProps = {
  params: Promise<{
    slug: string;
  }>;
};

type CalloutType = "fact" | "insight" | "next";
type RichBlock =
  | { type: "heading"; content: string }
  | { type: "subheading"; content: string }
  | { type: "quote"; content: string }
  | { type: "paragraph"; content: string };

const CATEGORY_DISPLAY: Record<string, string> = {
  仕事: "仕事",
  失恋: "恋愛",
  不安: "不安",
  願い: "願い",
  占い: "占い",
};

const CALLOUT_LABELS: Record<CalloutType, string> = {
  fact: "\u4e8b\u5b9f",
  insight: "\u89e3\u91c8",
  next: "\u6b21\u306e\u4e00\u624b",
};

function getCalloutType(paragraph: string): CalloutType | null {
  if (paragraph.includes("\u4e8b\u5b9f") || paragraph.includes("\u838a\u53e5\uff7d\uff6e")) return "fact";
  if (paragraph.includes("\u89e3\u91c8") || paragraph.includes("\u96d7\uff63\u9a65")) return "insight";
  if (paragraph.includes("\u6b21\u306e\u4e00\u624b") || paragraph.includes("\u8c3a\uff61\u7e3a\uff6e\u8340")) return "next";
  return null;
}

function estimateReadMinutes(paragraphs: string[]): number {
  const charCount = paragraphs.join("").replace(/\s+/g, "").length;
  return Math.max(1, Math.ceil(charCount / 420));
}

function normalizeText(input: string): string {
  return input.replace(/\s+/g, "").trim();
}

function normalizeComparableText(input: string): string {
  return normalizeText(input).replace(/^>+/, "");
}

function shouldShowConsultationButton(slug: string, paragraph: string): boolean {
  if (slug !== "shitsuren-anata") return false;

  const normalized = normalizeText(paragraph);
  return normalized.includes("心の準備ができたら、ルミナの占いで") && normalized.includes("あなたに訪れる次の縁");
}

function shouldShowAffirmationConsultationButton(slug: string, paragraph: string): boolean {
  if (
    slug !== "shigoto-shippai" &&
    slug !== "fuan-yoru" &&
    slug !== "when-wishes-dont-come-true" &&
    slug !== "negai-kanawanai" &&
    slug !== "uranai-ataru-chigai" &&
    slug !== "hikiyose-negai"
  ) {
    return false;
  }

  const normalized = normalizeText(paragraph);
  return (
    (normalized.includes("心が少し落ち着いたら、ルミナの占いで") && normalized.includes("これからの流れ")) ||
    (normalized.includes("心が少し落ち着いたとき、ルミナの占いで") &&
      normalized.includes("今のあなたへのメッセージ")) ||
    (normalized.includes("今のあなたの願いと、これからの流れをルミナの占いで読み解いてみませんか") &&
      normalized.includes("次の一歩に向かうあなたを、星と言葉でそっと照らします")) ||
    (normalized.includes("ルミナでは、あなたの「今この瞬間」に寄り添う鑑定をご提供しています") &&
      normalized.includes("オープンな心で、ぜひお越しください")) ||
    (normalized.includes("今のあなたのエネルギーの状態と、これからの引き寄せの流れをルミナの占いで読み解いてみませんか") &&
      normalized.includes("あなたの願いが現実に近づくための道筋を、星と言葉でそっと照らします"))
  );
}

function isTodayPhraseLabel(paragraph: string): boolean {
  const normalized = normalizeText(paragraph).replace(/^🌿/, "");
  return normalized === "今日のひとこと";
}

function renderInlineMarkdown(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  if (parts.length === 1) return text;
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-[#3a3229]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

function toRichBlock(paragraph: string): RichBlock {
  if (paragraph.startsWith("## ")) {
    return { type: "heading", content: paragraph.slice(3).trim() };
  }
  if (paragraph.startsWith("### ")) {
    return { type: "subheading", content: paragraph.slice(4).trim() };
  }
  if (paragraph.startsWith("> ")) {
    return { type: "quote", content: paragraph.slice(2).trim() };
  }
  return { type: "paragraph", content: paragraph };
}

type ArticleSection = {
  heading: string;
  id: string;
  paragraphs: string[];
};

function toHeadingId(text: string, index: number): string {
  return `section-${index + 1}`;
}

function groupIntoSections(paragraphs: string[]): { intro: string[]; sections: ArticleSection[] } {
  const intro: string[] = [];
  const sections: ArticleSection[] = [];
  let current: ArticleSection | null = null;

  for (const p of paragraphs) {
    const block = toRichBlock(p);
    if (block.type === "heading") {
      if (current) sections.push(current);
      const id = toHeadingId(block.content, sections.length);
      current = { heading: block.content, id, paragraphs: [] };
    } else if (current) {
      current.paragraphs.push(p);
    } else {
      intro.push(p);
    }
  }
  if (current) sections.push(current);
  return { intro, sections };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getColumnArticle(slug);
  if (!article) return {};
  const override = ARTICLE_METADATA[slug];
  if (override) return override;
  return {
    title: `${article.title} - ルミナ`,
    description: article.lead,
  };
}

export default async function ColumnDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const maybeArticle = getColumnArticle(slug);
  if (!maybeArticle) {
    notFound();
  }
  const article = maybeArticle;

  const isMember = true;
  const content = getColumnDisplayContent(article, isMember);
  const rawParagraphs = [...content.preview, ...(content.showFull ? content.full : [])];
  const leadNormalized = normalizeText(article.lead);
  const paragraphs = rawParagraphs.reduce<string[]>((acc, paragraph) => {
    const normalized = normalizeText(paragraph);
    if (!normalized) return acc;
    if (normalized === leadNormalized) return acc;
    const prev = acc[acc.length - 1];
    if (prev && normalizeText(prev) === normalized) return acc;
    acc.push(paragraph);
    return acc;
  }, []);
  const baseBodyParagraphs = paragraphs;
  let affirmation = baseBodyParagraphs[baseBodyParagraphs.length - 1] ?? article.lead;
  let bodyParagraphs = baseBodyParagraphs;

  const todayLabelIndex = baseBodyParagraphs.findIndex(
    (paragraph) => isTodayPhraseLabel(paragraph) || paragraph.includes("今日のひとこと")
  );
  if (todayLabelIndex >= 0) {
    const next = baseBodyParagraphs[todayLabelIndex + 1];
    if (next && normalizeText(next)) {
      affirmation = next;
    }
    bodyParagraphs = baseBodyParagraphs.filter((_, index) => index !== todayLabelIndex && index !== todayLabelIndex + 1);
  }

  const affirmationNormalized = normalizeComparableText(affirmation);
  if (affirmationNormalized) {
    bodyParagraphs = bodyParagraphs.filter((paragraph, index) => {
      if (
        slug !== "fuan-yoru" &&
        slug !== "when-wishes-dont-come-true" &&
        slug !== "negai-kanawanai" &&
        slug !== "uranai-ataru-chigai" &&
        slug !== "hikiyose-negai"
      ) {
        return true;
      }
      const normalized = normalizeComparableText(paragraph);
      const isTrailingDuplicate = index === bodyParagraphs.length - 1 && normalized === affirmationNormalized;
      const isBrokenTodayLabel = slug === "hikiyose-negai" && normalized.includes("莉頑律縺ｮ縺ｲ縺ｨ縺薙→");
      return !(isTrailingDuplicate || isBrokenTodayLabel);
    });
  }

  const readMinutes = article.readMinutes ?? estimateReadMinutes(paragraphs.length > 0 ? paragraphs : rawParagraphs);
  // 手動「関連コラム」と重複しない範囲で、類似度の高い記事を最大5本出す。
  const manualRelatedSlugs = new Set(
    (RELATED_COLUMNS[article.slug] ?? []).map((r) => r.slug)
  );
  const related = getRelatedColumns(article.slug, 8)
    .filter((item) => !manualRelatedSlugs.has(item.slug))
    .slice(0, 5);

  // 個別に定義された JSON-LD があればそれを使い、無ければ記事データ（title/lead）から
  // Article 構造化データを自動生成する。これにより全記事に JSON-LD が出力される。
  const jsonLd = ARTICLE_JSONLD[slug] ?? {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.lead,
    author: { "@type": "Person", name: "ルミナ" },
    publisher: { "@type": "Organization", name: "ルミナ" },
  };

  // Group body paragraphs into intro (before first h2) and sections (each h2 + its content)
  const { intro, sections } = groupIntoSections(bodyParagraphs);
  const tocHeadings = sections.map((s) => ({ id: s.id, text: s.heading }));

  // Helper to render a single paragraph block
  function renderBlock(paragraph: string, index: number, totalCount: number) {
    const calloutType = getCalloutType(paragraph);
    const block = toRichBlock(paragraph);

    if (calloutType) {
      return (
        <div
          key={`${article.slug}-callout-${index}`}
          className="my-6 rounded-xl border border-[#d8c8ab]/60 bg-white/70 p-5 shadow-[0_8px_20px_-16px_rgba(82,69,53,0.2)]"
        >
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9a8a72]">
            {CALLOUT_LABELS[calloutType]}
          </p>
          <p className="mt-2.5 text-[1rem] leading-[2.1] text-[#3a342c]">{paragraph}</p>
        </div>
      );
    }

    // 相性81：組み合わせ見出しをバッジ付きで目立たせる
    if (slug === "numerology-aisho-81") {
      const cm = block.content.match(/^\*\*組み合わせ(\d+)：(.+?)\*\*$/);
      if (cm) {
        return (
          <div
            key={`${article.slug}-combo-${index}`}
            className="mt-8 flex items-center gap-3 rounded-xl border border-[#dcbf8e]/70 bg-[linear-gradient(90deg,#f0e2c6,#f9f2e4_82%)] px-4 py-3 shadow-[0_6px_16px_-12px_rgba(120,92,46,0.4)]"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#c9a96e] text-[13px] font-bold text-white shadow-[0_2px_6px_-2px_rgba(120,92,46,0.6)]">
              {cm[1]}
            </span>
            <span className="text-[1.02rem] font-bold tracking-wide text-[#7a5a2c]">{cm[2]}</span>
          </div>
        );
      }
    }

    if (block.type === "subheading") {
      let numberCard: { src: string; alt: string } | null = null;
      if (slug === "numerology-aisho-81") {
        const m = block.content.match(/^あなたが運命数(\d)の方の組み合わせ/);
        if (m) {
          numberCard = {
            src: `/gazou/column/suuhi/${m[1]}.png`,
            alt: `運命数${m[1]}の組み合わせ──黄金に輝く数字${m[1]}`,
          };
        }
      }
      return (
        <div key={`${article.slug}-sub-${index}`}>
          {numberCard ? <CardImageModal src={numberCard.src} alt={numberCard.alt} size="md" /> : null}
          <h3
            className="rounded-lg border-l-[3px] border-[#d4c4a8] bg-[#f5eddf]/80 px-4 py-2.5 text-[1rem] font-semibold leading-relaxed text-[#3a332a]"
          >
            {block.content}
          </h3>
        </div>
      );
    }

    if (block.type === "quote") {
      const isClosingQuote = false;
      return (
        <div key={`${article.slug}-quote-${index}`}>
          <blockquote className="rounded-xl border-l-[3px] border-[#c9a96e]/70 bg-[#fdf8ee] px-5 py-4 text-[0.95rem] italic leading-[2.2] text-[#4a4239]">
            {block.content.split("\n").map((line, li) => (
              <p key={`${article.slug}-ql-${index}-${li}`}>{line}</p>
            ))}
          </blockquote>
          {isClosingQuote ? (
            <div className="mt-4">
              <LuminaLinkButton href="/consultation" tone="secondary" className="px-5">
                個人鑑定を依頼する
              </LuminaLinkButton>
            </div>
          ) : null}
        </div>
      );
    }

    // タロットカードのイラストを本文前にインライン挿入
    type InlineCard = { src: string; alt: string } | null;
    let inlineCard: InlineCard = null;
    if (slug === "dekiai-sareru-josei" && block.content.startsWith("タロットの「力」のカードには")) {
      inlineCard = { src: "/gazou/column/dekiai/666bc71f-1ad8-4731-9421-16057ab7d9f4.png", alt: "タロットカード「力」──優しく手を添えて猛獣を手なずける女性" };
    } else if (slug === "matching-app" && block.content.startsWith("タロットコラムで女教皇のカードをご紹介しましたが")) {
      inlineCard = { src: "/gazou/column/mattinguapuri/02-the-high-priestess.jpg", alt: "タロットカード「女教皇」──あなたの直感を信じなさい" };
    } else if (slug === "suki-to-shuchaku-no-chigai" && block.content.startsWith("タロットに「硬貨の5」というカード")) {
      inlineCard = { src: "/gazou/column/syucyaku/026e387b-3c50-44ce-acf9-042ae3831b81.png", alt: "タロットカード「硬貨の5」──すぐ後ろにある光に気づけない二人" };
    } else if (slug === "suki-to-shuchaku-no-chigai" && block.content.startsWith("タロットに「悪魔」というカード")) {
      inlineCard = { src: "/gazou/column/syucyaku/a16574bf-633e-47e9-8b98-fcc7853884c2.png", alt: "タロットカード「悪魔」──自分から鎖を握りしめている" };
    } else if (slug === "suuhijutsu-aishou") {
      const numMap: Record<string, { src: string; alt: string }> = {
        "自分の意思が強く、恋愛でもリード": { src: "/gazou/unmei/unmei1.png", alt: "運命数1──はじまりの灯火" },
        "相手の気持ちに敏感で、二人の関係": { src: "/gazou/unmei/unmei2.png", alt: "運命数2──月影の調律者" },
        "明るく社交的で、恋愛にもワクワク": { src: "/gazou/unmei/unmei3.png", alt: "運命数3──祝福の歌い手" },
        "誠実で堅実。恋愛にも安定感を求め": { src: "/gazou/unmei/unmei4.png", alt: "運命数4──大地の守り手" },
        "好奇心旺盛で、変化と刺激を楽しむ": { src: "/gazou/unmei/unmei5.png", alt: "運命数5──風を渡る旅人" },
        "面倒見がよく、パートナーを全力で": { src: "/gazou/unmei/unmei6.png", alt: "運命数6──愛を育てる灯" },
        "知的で内省的。表面的な関係よりも": { src: "/gazou/unmei/unmei7.png", alt: "運命数7──静寂の賢者" },
        "目標に向かって全力で進むパワフル": { src: "/gazou/unmei/unmei8.png", alt: "運命数8──現実を築く王" },
        "広い視野と深い共感力を持つタイプ": { src: "/gazou/unmei/unmei9.png", alt: "運命数9──終わりなき慈愛" },
      };
      for (const [prefix, card] of Object.entries(numMap)) {
        if (block.content.startsWith(prefix)) {
          inlineCard = card;
          break;
        }
      }
    } else if (slug === "numerology-aisho-81" && block.content.startsWith("たとえば、あなたが運命数3で、あの人が運命数7なら")) {
      inlineCard = { src: "/gazou/column/suuhi/hayami.png", alt: "あなたとあの人の運命数で読み解く相性早見表（81通り）" };
    } else if (slug === "taisetsu-ni-sareteinai" && block.content.startsWith("男性は、表情だけでは気持ちを察しづらいところがあるかもしれません")) {
      inlineCard = { src: "/gazou/column/taisetu/1b4d5876-619c-412d-8ec7-f669343da74d.png", alt: "タロットカード「吊るされた男」──視点を変えることで見える光" };
    } else if (slug === "tarot-renai") {
      const tarotInlineMap: Record<string, { src: string; alt: string }> = {
        "恋愛占いでいちばんよく登場するカードの一つが「恋人」": { src: "/gazou/column/renaidederutarot/06-the-lovers.jpg", alt: "タロットカード「恋人」" },
        "女帝のカードが出たとき": { src: "/gazou/column/renaidederutarot/03-the-empress.jpg", alt: "タロットカード「女帝」" },
        "力のカードには、女性がライオンの口を静かに": { src: "/gazou/column/renaidederutarot/08-strength.jpg", alt: "タロットカード「力」" },
        "悪魔のカードが出ると、ドキッとする": { src: "/gazou/column/renaidederutarot/15-the-devil.jpg", alt: "タロットカード「悪魔」" },
        "女教皇は、私ルミナがいちばん大切にしている": { src: "/gazou/column/renaidederutarot/02-the-high-priestess.jpg", alt: "タロットカード「女教皇」" },
        "月のカードは、恋愛のご相談でとてもよく登場する": { src: "/gazou/column/renaidederutarot/18-the-moon.jpg", alt: "タロットカード「月」" },
        "最後にご紹介するのは、タロットの中でいちばん幸せなカード": { src: "/gazou/column/renaidederutarot/19-the-sun.jpg", alt: "タロットカード「太陽」" },
      };
      for (const [prefix, card] of Object.entries(tarotInlineMap)) {
        if (block.content.startsWith(prefix)) {
          inlineCard = card;
          break;
        }
      }
    }

    return (
      <div key={`${article.slug}-p-${index}`}>
        {inlineCard ? (
          <CardImageModal
            src={inlineCard.src}
            alt={inlineCard.alt}
            size={
              inlineCard.src.includes("/suuhi/hayami")
                ? "wide"
                : slug === "suuhijutsu-aishou" || slug === "numerology-aisho-81"
                ? "md"
                : "sm"
            }
          />
        ) : null}
        <p className="text-[1rem] leading-[2.2] text-[#3a342c]">{renderInlineMarkdown(block.content)}</p>
        {slug === "numerology-aisho-81" && NUMEROLOGY_AISHO_COCONALA_CARDS[block.content] ? (
          <CoconalaArticleCard {...NUMEROLOGY_AISHO_COCONALA_CARDS[block.content]} />
        ) : null}
        {shouldShowConsultationButton(article.slug, block.content) ? (
          <div className="mt-3">
            <LuminaLinkButton href="/consultation" tone="secondary" className="px-5">
              個人鑑定を依頼する
            </LuminaLinkButton>
          </div>
        ) : null}
      </div>
    );
  }

  const categoryLabel = CATEGORY_DISPLAY[article.category] ?? article.category;

  return (
    <PageShell maxWidth="narrow" showBottomHomeButton={false}>
      {jsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      ) : null}
      <div className="mx-auto max-w-[700px]">
        {/* Breadcrumb */}
        <nav className="mb-5 flex items-center gap-1.5 text-[12px] text-[#a09484]">
          <Link href="/" className="transition hover:text-[#6f6556]">トップ</Link>
          <span aria-hidden>/</span>
          <Link href="/columns" className="transition hover:text-[#6f6556]">羽根ペンの部屋</Link>
          <span aria-hidden>/</span>
          <span className="text-[#6f6556]">{article.title.length > 20 ? `${article.title.slice(0, 20)}...` : article.title}</span>
        </nav>

        {/* Article Header Card */}
        <header className="mb-6 overflow-hidden rounded-2xl border border-[#d8c8ab]/50 bg-white/85 shadow-[0_14px_32px_-20px_rgba(82,69,53,0.16)] backdrop-blur">
          {/* Eyecatch / Hero Image */}
          {article.heroImage ? (
            <div className="aspect-[16/9] overflow-hidden">
              <Image
                src={article.heroImage}
                alt={article.title}
                width={700}
                height={394}
                className="h-full w-full object-cover object-top"
                priority
              />
            </div>
          ) : null}

          <div className="p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="inline-flex rounded-full border border-[#d8c8ab]/70 bg-[#fff8ed] px-3 py-0.5 text-[11px] font-semibold tracking-[0.08em] text-[#7f725f]">
                {categoryLabel}
              </span>
              <span className="text-[12px] text-[#b5a48e]">·</span>
              <span className="text-[12px] tracking-wide text-[#b5a48e]">
                約{readMinutes}分
              </span>
            </div>

            <h1 className="mt-4 text-[1.55rem] font-bold leading-[1.45] tracking-tight text-[#1e1a16] sm:text-[1.8rem]">
              {article.title}
            </h1>

            <div className="mt-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-gradient-to-r from-[#d4c4a8]/50 to-transparent" />
              <span className="text-[10px] text-[#c9a96e]">✦</span>
              <div className="h-px flex-1 bg-gradient-to-l from-[#d4c4a8]/50 to-transparent" />
            </div>

            <p className="mt-5 text-[1rem] leading-[2] text-[#4a4139]">{article.lead}</p>
          </div>
        </header>

        {/* Introduction paragraphs (before first h2) */}
        {intro.length > 0 ? (
          <div className="mb-6 rounded-2xl border border-[#e1d5bf]/40 bg-white/80 p-6 shadow-[0_8px_20px_-16px_rgba(82,69,53,0.1)] backdrop-blur sm:p-8">
            <div className="space-y-[1.8em]">
              {intro.map((p, i) => renderBlock(p, i, intro.length))}
            </div>
          </div>
        ) : null}

        {/* Table of Contents */}
        {tocHeadings.length > 0 ? (
          <div className="mb-8">
            <TableOfContents headings={tocHeadings} />
          </div>
        ) : null}

        {/* Article Body Sections */}
        <article>
          {sections.map((section, sectionIndex) => {
            const sectionImage = article.sectionImages?.[sectionIndex];
            return (
              <div key={section.id} className="mb-6">
                {/* Section divider or image between sections */}
                {sectionImage ? (
                  sectionImage.src.includes("/renaidederutarot/") && !sectionImage.src.includes(".png") ? (
                    /* タロットカード画像：カードサイズで中央表示 */
                    <div className="mb-6 flex justify-center">
                      <div className="w-[160px] overflow-hidden rounded-xl border border-[#d8c8ab]/50 shadow-[0_10px_24px_-16px_rgba(82,69,53,0.22)] sm:w-[200px]">
                        <Image
                          src={sectionImage.src}
                          alt={sectionImage.alt}
                          width={200}
                          height={340}
                          className="h-auto w-full"
                        />
                      </div>
                    </div>
                  ) : (
                  <div className="mb-6 overflow-hidden rounded-2xl shadow-[0_10px_24px_-20px_rgba(82,69,53,0.18)]">
                    <Image
                      src={sectionImage.src}
                      alt={sectionImage.alt}
                      width={700}
                      height={394}
                      className="h-auto w-full object-cover"
                    />
                  </div>
                  )
                ) : sectionIndex > 0 ? (
                  <div className="mb-6 flex items-center gap-4">
                    <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#d4c4a8]/45 to-transparent" />
                    <span className="text-[10px] text-[#c9a96e]/70">✦</span>
                    <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#d4c4a8]/45 to-transparent" />
                  </div>
                ) : null}

                {/* Section card with background */}
                <section className="rounded-2xl border border-[#e1d5bf]/40 bg-white/80 p-6 shadow-[0_8px_20px_-16px_rgba(82,69,53,0.1)] backdrop-blur sm:p-8">
                  {/* h2 heading with anchor */}
                  <h2
                    id={section.id}
                    className="-mx-6 mb-6 scroll-mt-20 border-l-[3px] border-[#c9a96e] bg-[linear-gradient(90deg,#f5eddf,#faf6ef_70%,transparent)] px-6 py-3 text-[1.2rem] font-semibold leading-[1.5] tracking-tight text-[#2f2924] sm:-mx-8 sm:px-8 sm:text-[1.35rem]"
                  >
                    {section.heading}
                  </h2>

                  {/* Section body */}
                  <div className="space-y-[1.8em]">
                    {section.paragraphs.map((p, pi) => renderBlock(p, pi, section.paragraphs.length))}
                  </div>
                </section>
              </div>
            );
          })}
        </article>

        {/* 今日のひとこと + CTA統合 */}
        <section className="mb-6 rounded-2xl border border-[#d8c8ab]/50 bg-[linear-gradient(160deg,rgba(253,247,234,0.9),rgba(255,252,245,0.85))] p-6 shadow-[0_12px_28px_-20px_rgba(82,69,53,0.18)] sm:p-8">
          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#d4c4a8]/40 to-transparent" />
            <p className="text-[11px] font-bold tracking-[0.22em] text-[#9a8a72]">
              今日のひとこと
            </p>
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#d4c4a8]/40 to-transparent" />
          </div>
          <p className="mt-4 text-center text-[1rem] italic leading-[2] text-[#5a4f42]">{affirmation}</p>

          {/* CTA buttons integrated */}
          {(slug === "shinnen-koi-negai" || slug === "christmas-aseri" || slug === "kidoku-yoru" || slug === "renraku-matsu" || slug === "unmei-sign" || slug === "unmei-no-hito-sign" || slug === "renai-tenki" || slug === "shitsuren-anata" || slug === "enkyori-aenai-fuan" || slug === "kataomoi-nagai" || slug === "suki-yume") && (
            <div className="mt-5 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
              <LuminaLinkButton href="/uranai/kataomoi" tone="primary" className="px-5">
                あなたの恋の流れを見てみる（片思い占い）
              </LuminaLinkButton>
              <LuminaLinkButton href="/uranai/kare-no-kimochi" tone="secondary" className="px-5">
                あの人の本音を読み解く（あの人の気持ち占い）
              </LuminaLinkButton>
            </div>
          )}
          {(slug === "shoukai-shitekurenai" || slug === "nenmatsunenshi-renraku-heru" || slug === "kondo-aou-aimai" || slug === "kidokumushi-dansei" || slug === "sukinanoni-renraku-shinai" || slug === "honki-koudou" || slug === "toshishita-dansei-honki-sign" || slug === "dansei-tsumetaku-naru-riyuu" || slug === "ishiki-shitemorau" || slug === "myakuari-sign" || slug === "aitai-josei" || slug === "dansei-chinmoku" || slug === "kenka-nakanaori" || slug === "taisetsu-ni-sareteinai" || slug === "shiawase-nanoni-fuan" || slug === "shokuba-renai" || slug === "enkyori-renai" || slug === "first-date" || slug === "umakuiku-hito" || slug === "kawaii-shunkan" || slug === "kidoku-through" || slug === "birthday-present" || slug === "kincho-shinai" || slug === "nagai-kataomoi") && (
            <div className="mt-5 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
              <LuminaLinkButton href="/uranai/kare-no-kimochi" tone="primary" className="px-5">
                あの人の本音を読み解く（あの人の気持ち占い）
              </LuminaLinkButton>
              <LuminaLinkButton href="/uranai/kataomoi" tone="secondary" className="px-5">
                あなたの恋の流れを見てみる（片思い占い）
              </LuminaLinkButton>
            </div>
          )}
          {(slug === "suki-to-shuchaku-no-chigai" || slug === "myakuari-sign" || slug === "sukisake-dansei") && (
            <div className="mt-5 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
              <LuminaLinkButton href="/uranai/kare-no-kimochi" tone="primary" className="px-5">
                あの人の本音を読み解く（あの人の気持ち占い）
              </LuminaLinkButton>
              <LuminaLinkButton href="/compatibility" tone="secondary" className="px-5">
                ふたりの相性を見てみる（相性占い）
              </LuminaLinkButton>
            </div>
          )}
          {(slug === "tarot-renai" || slug === "renaiun-agaru") && (
            <div className="mt-5 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
              <LuminaLinkButton href="/?start=tarot" tone="primary" className="px-5">
                タロット占いを試してみる
              </LuminaLinkButton>
              <LuminaLinkButton href="/daily-fortune" tone="secondary" className="px-5">
                今日の運勢を見る
              </LuminaLinkButton>
            </div>
          )}
          {(slug === "tsukiatteru-sabishii" || slug === "dekiai-sareru-josei" || slug === "aishou-couple" || slug === "kenntaiki-norikoeru" || slug === "suuhijutsu-aishou" || slug === "numerology-aisho-81" || slug === "kaiwa-wadai" || slug === "motto-nakayoku" || slug === "matching-app" || slug === "kokuhaku-mayou") && (
            <div className="mt-5 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
              <LuminaLinkButton href="/compatibility" tone="primary" className="px-5">
                ふたりの相性を見てみる（相性占い）
              </LuminaLinkButton>
              <LuminaLinkButton href="/uranai/kare-no-kimochi" tone="secondary" className="px-5">
                あの人の本音を読み解く（あの人の気持ち占い）
              </LuminaLinkButton>
            </div>
          )}
          {(slug === "nenmatsu-motokare" || slug === "motokare-kimochi" || slug === "wakare-danjo-shinri" || slug === "motokare-renraku-zenchou" || slug === "fukuen-couple" || slug === "fukuen-couple") && (
            <div className="mt-5 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
              <LuminaLinkButton href="/uranai/fukuen" tone="primary" className="px-5">
                復縁の可能性を見てみる（復縁占い）
              </LuminaLinkButton>
              <LuminaLinkButton href="/uranai/kare-no-kimochi" tone="secondary" className="px-5">
                あの人の本音を読み解く（あの人の気持ち占い）
              </LuminaLinkButton>
            </div>
          )}
        </section>

        {/* 復縁系コラム：個別鑑定＆noteへの導線 */}
        {(slug === "nenmatsu-motokare" || slug === "motokare-kimochi" || slug === "wakare-danjo-shinri" || slug === "motokare-renraku-zenchou" || slug === "fukuen-couple") && (
          <div className="mb-6">
            <FukuenCtaSection />
          </div>
        )}

        {/* 個人鑑定への導線（全コラム共通） */}
        <section className="mb-6 rounded-2xl border border-[#d8cde7]/50 bg-[linear-gradient(160deg,rgba(250,246,255,0.88),rgba(244,236,252,0.82))] p-6 shadow-[0_12px_28px_-20px_rgba(95,79,128,0.18)] sm:p-8">
          <p className="text-center text-[0.92rem] leading-relaxed text-[#5f5472]">
            もっと深く、あなただけの鑑定を受けたいときは
          </p>
          <p className="mt-2 text-center text-[0.82rem] leading-relaxed text-[#8a7d96]">
            ルミナが一対一であなたの状況を読み解く個人鑑定もご用意しています。
          </p>
          <div className="mt-5 text-center">
            <LuminaLinkButton href="/consultation" tone="secondary" className="px-6">
              個人鑑定の詳細を見る
            </LuminaLinkButton>
          </div>
        </section>

        {/* ココナラウィジェット（全コラム共通） */}
        <CoconalaWidget />

        {/* Related columns */}
        {RELATED_COLUMNS[slug] ? (
          <section className="mb-6 rounded-2xl border border-[#e1d5bf]/50 bg-white/60 p-6 shadow-[0_12px_28px_-20px_rgba(82,69,53,0.14)] backdrop-blur sm:p-8">
            <div className="flex items-center gap-3">
              <span className="text-[11px] text-[#c9a96e]">✦</span>
              <h2 className="text-[0.95rem] font-semibold tracking-wide text-[#4e453a]">関連コラム</h2>
            </div>
            <div className="mt-4 grid gap-2.5">
              {RELATED_COLUMNS[slug].map((item) => (
                <Link
                  key={item.slug}
                  href={`/columns/${item.slug}`}
                  className="group rounded-xl border border-[#e1d5bf]/40 bg-[#fdfaf4]/70 px-4 py-3.5 transition hover:border-[#d4c4a8]/60 hover:bg-[#fff8ed]/90"
                >
                  <p className="text-[0.85rem] font-medium leading-relaxed text-[#4e453a] transition group-hover:text-[#2e2a26]">{item.title}</p>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        {/* Next to read */}
        {related.length > 0 ? (
          <section className="mb-6 rounded-2xl border border-[#e1d5bf]/50 bg-white/60 p-6 shadow-[0_12px_28px_-20px_rgba(82,69,53,0.14)] backdrop-blur sm:p-8">
            <div className="flex items-center gap-3">
              <span className="text-[11px] text-[#c9a96e]">✦</span>
              <h2 className="text-[0.95rem] font-semibold tracking-wide text-[#4e453a]">次に読む</h2>
            </div>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {related.map((item) => (
                <Link
                  key={item.slug}
                  href={`/columns/${item.slug}`}
                  className="group rounded-xl border border-[#e1d5bf]/40 bg-[#fdfaf4]/70 px-4 py-3.5 transition hover:border-[#d4c4a8]/60 hover:bg-[#fff8ed]/90"
                >
                  <p className="text-[11px] font-medium tracking-wide text-[#a09484]">{CATEGORY_DISPLAY[item.category] ?? item.category}</p>
                  <p className="mt-1 text-[0.85rem] font-medium leading-relaxed text-[#4e453a] transition group-hover:text-[#2e2a26]">{item.title}</p>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        {/* A8アフィリエイトバナー（全コラム末尾） */}
        <A8Banner />

        {/* Bottom navigation */}
        <div className="flex items-center justify-center gap-4 pb-1">
          <LuminaLinkButton href="/columns" tone="secondary" className="px-6">
            羽根ペンの部屋に戻る
          </LuminaLinkButton>
          <LuminaLinkButton href="/" tone="secondary" className="px-6">
            トップへ戻る
          </LuminaLinkButton>
        </div>
      </div>
    </PageShell>
  );
}
