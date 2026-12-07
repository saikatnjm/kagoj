import { test } from "node:test";
import assert from "node:assert/strict";
import { phonetic, phoneticLive } from "../src/lib/phonetic.ts";

// Every expected value below is what OmicronLab's jsAvroPhonetic (ibus-avro
// avrolib.js) produces for the same input, i.e. real Avro Phonetic without
// its dictionary / autocorrect layer. Avro is literal: the "proper" Bangla
// spelling often needs Avro's case-sensitive keys (porIkkha, Dhaka, kriShi).
// Avro emits the precomposed nukta letters য় ড় ঢ় (U+09DF U+09DC U+09DD), and
// so do the literals in this file; keep them precomposed when editing.

// [roman, bangla]
const words: Array<[string, string]> = [
  ["ami", "আমি"],
  ["tumi", "তুমি"],
  ["bangladesh", "বাংলাদেশ"],
  ["Dhaka", "ঢাকা"],
  ["coTTogram", "চট্টগ্রাম"],
  ["bhalo", "ভাল"],
  ["valo", "ভাল"],
  ["shikkha", "শিক্ষা"],
  ["porIkkha", "পরীক্ষা"],
  ["bishwobidyaloy", "বিশ্ববিদ্যালয়"],
  ["poriShod", "পরিষদ"],
  ["abedon", "আবেদন"],
  ["dorkhasto", "দরখাস্ত"],
  ["krriShi", "কৃষি"],
  ["rriN", "ঋণ"],
  ["rrin", "ঋন"],
  ["Sraddho", "শ্রাদ্ধ"],
  ["shraddho", "শ্রাদ্ধ"],
  ["shuddho", "শুদ্ধ"],
  ["nagorik", "নাগরিক"],
  ["jatIyo", "জাতীয়"],
  ["Thikana", "ঠিকানা"],
  ["upojela", "উপজেলা"],
  ["raShTro", "রাষ্ট্র"],
  ["bastob", "বাস্তব"],
  ["chatro", "ছাত্র"],
  ["akash", "আকাশ"],
  ["paTh", "পাঠ"],
  ["baRi", "বাড়ি"],
  ["aShaRh", "আষাঢ়"],
  ["hoye", "হয়ে"],
  ["bhai", "ভাই"],
  ["bou", "বউ"],
  ["swadhIn", "স্বাধীন"],
  ["hrridoy", "হৃদয়"],
  ["smrriti", "স্মৃতি"],
  ["korrmo", "কর্ম"],
  ["dhonZobad", "ধন্যবাদ"],
  ["bijNGan", "বিজ্ঞান"],
  ["OUShodh", "ঔষধ"],
];

for (const [roman, bangla] of words) {
  test(`phonetic: ${roman} -> ${bangla}`, () => {
    assert.equal(phonetic(roman), bangla);
  });
}

test("phonetic: sentences", () => {
  assert.equal(phonetic("ami banglay gan gai"), "আমি বাংলায় গান গাই");
  assert.equal(phonetic("amar sOnar bangla"), "আমার সোনার বাংলা");
  assert.equal(phonetic("tumi kemon acho?"), "তুমি কেমন আছ?");
  assert.equal(phonetic("ami bhalo achi."), "আমি ভাল আছি।");
  assert.equal(phonetic("jonmo nibondhon"), "জন্ম নিবন্ধন");
  assert.equal(phonetic("dorkhasto korun"), "দরখাস্ত করুন");
  assert.equal(phonetic("jatIyo porichoypotro"), "জাতীয় পরিছয়পত্র");
});

test("phonetic: literal spellings give what Avro really types", () => {
  // Lower-case dh is ধ; ঢ needs Dh.
  assert.equal(phonetic("dhaka"), "ধাকা");
  // ch is ছ, c is চ; tt is ত্ত, TT is ট্ট.
  assert.equal(phonetic("chattogram"), "ছাত্তগ্রাম");
  // i is ই-kar; ঈ-kar needs I.
  assert.equal(phonetic("porikkha"), "পরিক্ষা");
  // ri is র-ফলা + ই-kar; ৃ needs rri.
  assert.equal(phonetic("krishi"), "ক্রিশি");
  // s is স, sh / S are শ, Sh is ষ.
  assert.equal(phonetic("sraddho"), "স্রাদ্ধ");
  assert.equal(phonetic("parishad"), "পারিশাদ");
  assert.equal(phonetic("biswobiddaloy"), "বিস্ববিদ্দালয়");
  // r before a consonant is not a reph; rr is.
  assert.equal(phonetic("kormo"), "করম");
});

test("phonetic: case-sensitive keys", () => {
  assert.equal(phonetic("t"), "ত");
  assert.equal(phonetic("T"), "ট");
  assert.equal(phonetic("d"), "দ");
  assert.equal(phonetic("D"), "ড");
  assert.equal(phonetic("n"), "ন");
  assert.equal(phonetic("N"), "ণ");
  assert.equal(phonetic("R"), "ড়");
  assert.equal(phonetic("Rh"), "ঢ়");
  assert.equal(phonetic("S"), "শ");
  assert.equal(phonetic("sh"), "শ");
  assert.equal(phonetic("Sh"), "ষ");
  assert.equal(phonetic("roNg"), "রঙ");
  assert.equal(phonetic("NG"), "ঞ");
  assert.equal(phonetic("kOrbo"), "কোরব");
  assert.equal(phonetic("korbo"), "করব");
  assert.equal(phonetic("OI"), "ঐ");
  assert.equal(phonetic("kOI"), "কৈ");
  assert.equal(phonetic("kOU"), "কৌ");
  // Letters outside "oiudgjnrstyz" are case-insensitive.
  assert.equal(phonetic("Ami"), "আমি");
  assert.equal(phonetic("Bangla"), "বাংলা");
  assert.equal(phonetic("BANGLA"), "বাঞলা");
});

test("phonetic: vowels at word start, after vowels, and after consonants", () => {
  assert.equal(phonetic("o"), "অ");
  assert.equal(phonetic("ojon"), "অজন");
  assert.equal(phonetic("ai"), "আই");
  assert.equal(phonetic("ei"), "এই");
  assert.equal(phonetic("uttor"), "উত্তর");
  assert.equal(phonetic("Unnoyon"), "ঊন্নয়ন");
  assert.equal(phonetic("nIti"), "নীতি");
  assert.equal(phonetic("rri"), "ঋ");
  // ` after a vowel forces the kar form even where an independent vowel
  // would be used.
  assert.equal(phonetic("a`"), "া");
  assert.equal(phonetic("i`"), "ি");
});

test("phonetic: conjuncts and phola", () => {
  assert.equal(phonetic("kSh"), "ক্ষ");
  assert.equal(phonetic("kkh"), "ক্ষ");
  assert.equal(phonetic("kShoma"), "ক্ষমা");
  assert.equal(phonetic("ndr"), "ন্দ্র");
  assert.equal(phonetic("jNG"), "জ্ঞ");
  assert.equal(phonetic("gg"), "জ্ঞ");
  assert.equal(phonetic("gram"), "গ্রাম");
  assert.equal(phonetic("sw"), "স্ব");
  assert.equal(phonetic("kZ"), "ক্য");
  // r + Z after a vowel is Avro's র + ZWJ + য-ফলা (as in র‍্যাব).
  assert.equal(phonetic("rZab"), "র‍্যাব");
  assert.equal(phonetic("bidyut"), "বিদ্যুত");
});

test("phonetic: hasanta controls", () => {
  // ` breaks a conjunct and is itself dropped.
  assert.equal(phonetic("kh"), "খ");
  assert.equal(phonetic("k``h"), "কহ");
  assert.equal(phonetic("ekTa"), "এক্টা");
  assert.equal(phonetic("ek`Ta"), "একটা");
  assert.equal(phonetic("`"), "");
  // ,, is an explicit hasanta followed by ZWNJ.
  assert.equal(phonetic("k,,"), "ক্‌");
  assert.equal(phonetic("k,,Sh"), "ক্‌ষ");
});

test("phonetic: digits, signs and punctuation", () => {
  assert.equal(phonetic("123"), "১২৩");
  assert.equal(phonetic("0123456789"), "০১২৩৪৫৬৭৮৯");
  assert.equal(phonetic("$500"), "৳৫০০");
  assert.equal(phonetic("."), "।");
  assert.equal(phonetic("a:"), "আঃ");
  assert.equal(phonetic("mO:"), "মোঃ");
  assert.equal(phonetic("ca^d"), "চাঁদ");
  assert.equal(phonetic("x"), "এক্স");
  assert.equal(phonetic("Hello, world!"), "হেল্ল, ওয়রলদ!");
  assert.equal(phonetic("id-123"), "ইদ-১২৩");
  // ,` and :` and ^` give the literal ASCII character.
  assert.equal(phonetic(":`"), ":");
  assert.equal(phonetic("^`"), "^");
});

test("phonetic: non-letters and existing Bangla pass through", () => {
  assert.equal(phonetic(""), "");
  assert.equal(phonetic("  \n\t"), "  \n\t");
  assert.equal(phonetic("আমি ami"), "আমি আমি");
  assert.equal(phonetic("(ami) [tumi] / @#%&*"), "(আমি) [তুমি] / @#%&*");
  assert.equal(phonetic("ami 😀"), "আমি 😀");
});

test("phonetic: idempotent on its own output", () => {
  for (const [, bangla] of words) assert.equal(phonetic(bangla), bangla);
});

test("phoneticLive: converts finished words, keeps the word being typed", () => {
  assert.equal(phoneticLive(""), "");
  assert.equal(phoneticLive("k"), "k");
  assert.equal(phoneticLive("ami bhalo ach"), "আমি ভাল ach");
  assert.equal(phoneticLive("ami bhalo achi "), "আমি ভাল আছি ");
  // Re-running on an already partly converted buffer is stable.
  const once = phoneticLive("ami bangla");
  assert.equal(once, "আমি bangla");
  assert.equal(phoneticLive(once + "y "), "আমি বাংলায় ");
  // Committing the last word.
  assert.equal(phonetic(phoneticLive("kemon acho")), "কেমন আছ");
});
