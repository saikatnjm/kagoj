import { test } from "node:test";
import assert from "node:assert/strict";
import { bijoyToUnicode, unicodeToBijoy } from "../src/lib/bijoy.ts";

// [unicode, bijoy] pairs that must convert exactly in BOTH directions.
const both: Array<[string, string]> = [
  ["আমার সোনার বাংলা", "Avgvi †mvbvi evsjv"],
  ["কর্মকর্তা", "Kg©KZ©v"],
  ["প্রধানমন্ত্রী", "cÖavbgš¿x"],
  ["ক্ষমতা", "¶gZv"],
  ["স্বাধীনতা", "¯^vaxbZv"],
  ["বিজ্ঞপ্তি", "weÁwß"],
  ["রাষ্ট্র", "ivóª"],
  ["উদ্যোগ", "D‡`¨vM"],
  ["কৌশল", "†KŠkj"],
  ["শিক্ষা", "wk¶v"],
  ["স্থানীয়", "¯’vbxq"],
  ["১২৩", "123"],
  ["ব্যবস্থা", "e¨e¯’v"],
  ["দুর্নীতি", "`yb©xwZ"],
  ["কৃষিবিজ্ঞান", "K…wlweÁvb"],
  ["মোঃ", "†gvt"],
  ["চাঁদ", "Pvu`"],
  ["পেঁয়াজ", "†cuqvR"],
  ["তাৎক্ষণিক", "Zvr¶wYK"],
  ["বাক্", "evK&"],
  ["র\u200D্যাব", "i¨ve"],
  ["সভা শেষ হয়। ধন্যবাদ!", "mfv †kl nq| ab¨ev`!"],
  ["উল্লেখ", "D‡jøL"],
  ["সংশ্লিষ্ট", "mswkøó"],
  ["কিন্তু", "wKš‘"],
  ["বস্তু", "e¯‘"],
  ["জরুরি", "Ri“wi"],
  ["পূর্ণ", "c~Y©"],
  ["মোর্শেদ", "†gv‡k©`"],
  ["সম্পাদক", "m¤úv`K"],
  ["প্রেম", "†cÖg"],
  ["গ্রাম", "MÖvg"],
  ["ব্যক্তি", "e¨w³"],
  ["লক্ষ্মী", "j²x"],
  ["নির্দেশক্রমে", "wb‡`©kµ‡g"],
  ["আত্মা", "AvZ¥v"],
  ["(রেকর্ড)", "(†iKW©)"],
  ["কার্যালয়", "Kvh©vjq"],
  ["গুরু", "¸i“"],
  ["রূপ", "iƒc"],
  ["হৃদয়", "ü`q"],
  ["৳৫০০", "$500"],
  ["", ""],
];

for (const [uni, bijoy] of both) {
  test(`bijoyToUnicode: ${JSON.stringify(bijoy)} -> ${uni}`, () => {
    assert.equal(bijoyToUnicode(bijoy), uni.normalize("NFC"));
  });
  test(`unicodeToBijoy: ${uni} -> ${JSON.stringify(bijoy)}`, () => {
    assert.equal(unicodeToBijoy(uni), bijoy);
  });
}

// Bijoy variants found in real SutonnyMJ documents (several valid Bijoy
// encodings exist for the same Unicode), so only the Unicode output is tested.
const decodeOnly: Array<[string, string]> = [
  ["wkÿv", "শিক্ষা"], // ÿ alternate for ক্ষ
  ["ÿgZv", "ক্ষমতা"],
  ["we¯ÍvwiZ", "বিস্তারিত"], // Í as subjoined ত after a half form
  ["msµvšÍ", "সংক্রান্ত"],
  ["AvšÍR©vwZK", "আন্তর্জাতিক"],
  ["AvÍv", "আত্মা"], // bare Í = ত্ম
  ["Riæwi", "জরুরি"], // æ as u-kar after র
  ["†gvt b~iæj", "মোঃ নূরুল"],
  ["‡kÖwY", "শ্রেণি"],
  ["Kg©KZ©vi", "কর্মকর্তার"],
  ["wek¦we`¨vjq", "বিশ্ববিদ্যালয়"],
  ["‡KŠkj", "কৌশল"], // ‡ and † are both e-kar
  ["Kzgvi Kygvi", "কুমার কুমার"], // y / z are both u-kar
  ["M\u00ADvm", "গ্লাস"], // soft-hyphen ল-phala
];

for (const [bijoy, uni] of decodeOnly) {
  test(`bijoyToUnicode (variant): ${JSON.stringify(bijoy)} -> ${uni}`, () => {
    assert.equal(bijoyToUnicode(bijoy), uni.normalize("NFC"));
  });
}

test("ো and ৌ come out as single precomposed vowel signs", () => {
  const out = bijoyToUnicode("†mvbvi †KŠkj");
  assert.ok(out.includes("\u09CB"));
  assert.ok(out.includes("\u09CC"));
  assert.ok(!out.includes("\u09C7\u09BE"));
  assert.ok(!out.includes("\u09C7\u09D7"));
});

test("unicodeToBijoy accepts decomposed ো / ৌ and nukta forms", () => {
  assert.equal(unicodeToBijoy("স\u09C7\u09BEনা"), unicodeToBijoy("স\u09CBনা"));
  assert.equal(unicodeToBijoy("স্থানী\u09DF"), "¯’vbxq");
});

test("round trip: government circular paragraph", () => {
  const paragraph =
    "গণপ্রজাতন্ত্রী বাংলাদেশ সরকার\n" +
    "স্থানীয় সরকার মন্ত্রণালয়\n" +
    "স্মারক নং: ৪৬.০০.০০০০.১২৩.১৮.০০৭.২৪-৫৬৭\n" +
    "বিষয়: দুর্নীতি প্রতিরোধে জরুরি ব্যবস্থা গ্রহণ সংক্রান্ত বিজ্ঞপ্তি।\n" +
    "উপর্যুক্ত বিষয়ের প্রেক্ষিতে জানানো যাচ্ছে যে, মাননীয় প্রধানমন্ত্রীর নির্দেশক্রমে সংশ্লিষ্ট সকল কর্মকর্তা ও কর্মচারীকে " +
    "আগামী ১৫ জানুয়ারি ২০২৫ তারিখের মধ্যে নির্ধারিত ফরমে তথ্য দাখিল করার জন্য অনুরোধ করা হলো। " +
    "উল্লেখ্য, স্বাস্থ্য ও শিক্ষা খাতে উদ্যোগ গ্রহণের ক্ষেত্রে স্থানীয় প্রতিষ্ঠানের স্বাধীনতা ও ক্ষমতা নিশ্চিত করতে হবে। " +
    "রাষ্ট্রের কৌশলগত অগ্রাধিকার বিবেচনায় উপজেলা নির্বাহী অফিসার বিষয়টি তদারকি করবেন এবং আন্তর্জাতিক মানদণ্ড অনুসরণ করবেন।\n" +
    "(মোঃ আব্দুল্লাহ্ আল-মামুন)\nউপসচিব";
  const bijoy = unicodeToBijoy(paragraph);
  assert.ok(!/[\u0980-\u09FF]/.test(bijoy), "Bijoy output must not contain Unicode Bangla");
  const back = bijoyToUnicode(bijoy);
  assert.equal(back, paragraph.normalize("NFC"));
  assert.equal(back, back.normalize("NFC"), "output is NFC-stable");
});

test("round trip: assorted conjuncts", () => {
  const words = (
    "ক্ক ক্ট ক্ত ক্ম ক্স গ্ধ ঙ্ক ঙ্গ জ্জ ঞ্চ ঞ্জ ট্ট ড্ড ণ্ট ণ্ড ত্ত ত্থ দ্দ দ্ধ দ্ব দ্ম ন্ঠ ন্ড ন্ধ ন্স " +
    "প্ট প্ত প্প প্স ব্জ ব্দ ব্ধ ম্ফ ল্ক ল্গ ল্ট ল্ড ল্প ল্ফ শ্চ শ্ছ ষ্ণ ষ্ট ষ্ঠ ষ্ফ স্খ স্ট স্ন স্ফ হ্ন হ্ম " +
    "ক্র ত্র ভ্র স্ত্র স্ক্র ম্প্র ন্দ্র চন্দ্র ছাত্র বৈচিত্র্য পর্যন্ত সূর্য শুভ হুকুম কৈফিয়ত চৌধুরী ঐক্য"
  ).normalize("NFC");
  assert.equal(bijoyToUnicode(unicodeToBijoy(words)), words);
});
