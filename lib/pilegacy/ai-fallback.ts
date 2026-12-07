// Used only when every live model call (primary + retry) fails or returns no
// text at all — a transport/outage situation, not a normal answer path.
// Per product requirement, the assistant must NEVER surface a robotic
// "I'm having trouble connecting" apology to the user, even in this
// worst-case path. Instead, this module keeps a small set of grounded,
// detailed knowledge summaries (gifting Pi assets, inheritance/deadman's
// switch, identity documents & legal context, general app navigation) and
// picks the one that best matches the user's question, so the person still
// gets a complete, useful, non-templated-sounding answer even if the live
// model is briefly unreachable. This is a safety net only — the model's own
// reasoning (see the system prompt in the chat route) is always the primary
// source of answers.

export type ChatLikeMessage = {
  role?: string;
  parts?: Array<{ type?: string; text?: string }>;
};

export function extractLastUserText(messages: ChatLikeMessage[]): string {
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const message = messages[i];
    if (message?.role === "user") {
      return (message.parts ?? [])
        .filter((part) => part?.type === "text" && typeof part.text === "string")
        .map((part) => part.text)
        .join(" ")
        .trim();
    }
  }
  return "";
}

function matchesAny(text: string, keywords: string[]): boolean {
  const lower = text.toLowerCase();
  return keywords.some((keyword) => lower.includes(keyword));
}

const GIFT_KEYWORDS = [
  "tặng cho",
  "tang cho",
  "tặng",
  "cho tặng",
  "gift",
  "giving",
  "donate",
];

const INHERIT_KEYWORDS = [
  "thừa kế",
  "thua ke",
  "di chúc",
  "di chuc",
  "điểm danh",
  "diem danh",
  "còn sống",
  "con song",
  "bằng chứng sự sống",
  "deadman",
  "inherit",
  "inheritance",
  "will",
  "check-in",
  "check in",
  "proof of life",
];

export const SUPPORT_EMAIL = "pilegacy.support@gmail.com";

const CONTACT_KEYWORDS = [
  "liên hệ",
  "lien he",
  "hỗ trợ",
  "ho tro",
  "khiếu nại",
  "khieu nai",
  "kháng nghị",
  "khang nghi",
  "không nhận được pi",
  "khong nhan duoc pi",
  "chưa nhận được pi",
  "chua nhan duoc pi",
  "liên hệ admin",
  "contact",
  "support",
  "complaint",
  "appeal",
  "email",
  "gmail",
];

const DOC_LEGAL_KEYWORDS = [
  "giấy tờ",
  "giay to",
  "cccd",
  "chứng minh",
  "chung minh",
  "hộ chiếu",
  "ho chieu",
  "giấy chứng tử",
  "giay chung tu",
  "pháp lý",
  "phap ly",
  "công chứng",
  "cong chung",
  "luật",
  "luat",
  "document",
  "legal",
  "id card",
  "passport",
  "death certificate",
  "notar",
];

// Country/region names this fallback can recognize, each mapped to a short,
// honest summary of the generally-known legal framework for inheriting or
// gifting digital/crypto assets there. This is only ever used in the rare
// case where BOTH live model calls (with real web search) have failed - so
// it must never be the sole answer, only a grounded opening before the
// PiLegacy process explanation, matching the same required structure as the
// live search mode.
type CountryInfo = { match: string[]; label: { vi: string; en: string }; note: { vi: string; en: string } };

const COUNTRY_INFO: CountryInfo[] = [
  {
    match: ["việt nam", "viet nam"],
    label: { vi: "Việt Nam", en: "Vietnam" },
    note: {
      vi: "theo tinh thần chung của Bộ luật Dân sự 2015, tài sản (kể cả tài sản số) được thừa kế theo di chúc hoặc theo pháp luật (hàng thừa kế), và việc tặng cho tài sản cần có sự tự nguyện, minh bạch của các bên - pháp luật Việt Nam hiện chưa có quy định chuyên biệt, chi tiết cho tài sản mã hóa (crypto) nên phần lớn vẫn áp dụng các nguyên tắc chung này",
      en: "under the general spirit of the 2015 Civil Code, assets (including digital assets) pass either by will or by statutory order of heirs, and gifting requires clear, voluntary agreement between the parties - Vietnam does not yet have crypto-specific inheritance rules, so the general civil-law principles are what currently apply",
    },
  },
  {
    match: ["châu âu", "chau au", "eu ", " eu", "european union", "liên minh châu âu", "lien minh chau au"],
    label: { vi: "Châu Âu / EU", en: "the EU" },
    note: {
      vi: "các nước EU có Quy định thừa kế xuyên biên giới của EU (thường gọi là Brussels IV) để xác định luật và tòa án nào áp dụng khi tài sản/người thừa kế ở nhiều quốc gia thành viên, cùng với các mô hình luật mẫu đang phát triển cho tài sản số như ELI Model Rules on Digital Assets, và khung bảo vệ dữ liệu GDPR có liên quan khi xử lý dữ liệu cá nhân của người đã mất",
      en: "EU member states apply the EU's cross-border succession regulation (often called Brussels IV) to determine which country's law and courts apply when assets or heirs span multiple member states, alongside emerging model rules for digital assets such as the ELI Model Rules on Digital Assets, with GDPR also relevant to handling a deceased person's personal data",
    },
  },
  {
    match: ["mỹ", "hoa kỳ", "hoa ky", "united states", " us ", "usa"],
    label: { vi: "Mỹ / Hoa Kỳ", en: "the US" },
    note: {
      vi: "phần lớn các bang đã áp dụng luật RUFADAA (Revised Uniform Fiduciary Access to Digital Assets Act) cho phép người được ủy quyền tiếp cận tài sản số sau khi chủ tài sản qua đời, cùng với hướng dẫn của IRS coi tài sản mã hóa là tài sản chịu thuế khi thừa kế/tặng cho - quy định cụ thể vẫn khác nhau theo từng bang",
      en: "most states have adopted RUFADAA (the Revised Uniform Fiduciary Access to Digital Assets Act), which lets an authorized fiduciary access digital assets after the owner's death, and the IRS treats crypto assets as property subject to estate/gift tax rules - specifics still vary by state",
    },
  },
  {
    match: ["nhật bản", "nhat ban", "japan"],
    label: { vi: "Nhật Bản", en: "Japan" },
    note: {
      vi: "thừa kế nói chung tuân theo Bộ luật Dân sự Nhật Bản, và tài sản mã hóa được cơ quan thuế quốc gia (NTA) coi là tài sản chịu thuế thừa kế khi được chuyển giao, dù khung pháp lý chuyên biệt cho tài sản số vẫn đang tiếp tục được hoàn thiện",
      en: "inheritance generally follows the Japanese Civil Code, and crypto assets are treated by Japan's National Tax Agency as property subject to inheritance tax when transferred, though a fully dedicated legal framework for digital assets is still evolving",
    },
  },
  {
    match: ["hàn quốc", "han quoc", "korea"],
    label: { vi: "Hàn Quốc", en: "Korea" },
    note: {
      vi: "thừa kế áp dụng theo Bộ luật Dân sự Hàn Quốc, và cơ quan thuế đã bắt đầu đánh thuế thừa kế/tặng cho đối với tài sản mã hóa dựa trên giá trị quy đổi tại thời điểm chuyển giao, dù quy định chi tiết cho crypto vẫn đang được bổ sung dần",
      en: "inheritance follows the Korean Civil Code, and tax authorities have begun applying inheritance/gift tax to crypto assets based on their value at the time of transfer, though detailed crypto-specific rules are still being added",
    },
  },
  {
    match: ["trung quốc", "trung quoc", "china"],
    label: { vi: "Trung Quốc", en: "China" },
    note: {
      vi: "giao dịch tiền mã hóa bị hạn chế nghiêm ngặt tại Trung Quốc đại lục, khiến việc thừa kế/tặng cho tài sản số về mặt pháp lý rất phức tạp và chưa rõ ràng - đây là một trong những khu vực có rủi ro pháp lý cao nhất cho loại tài sản này",
      en: "cryptocurrency transactions are heavily restricted in mainland China, which makes the legal path for inheriting or gifting digital assets there especially complex and unclear - this is one of the higher legal-risk regions for this asset type",
    },
  },
  {
    match: ["anh quốc", "anh quoc", "vương quốc anh", "vuong quoc anh", "united kingdom", " uk "],
    label: { vi: "Anh (UK)", en: "the UK" },
    note: {
      vi: "cơ quan thuế HMRC coi tài sản mã hóa là tài sản chịu thuế thừa kế (Inheritance Tax) như các tài sản khác, và thừa kế nói chung vẫn theo di chúc hoặc quy tắc thừa kế không di chúc (intestacy rules) của Anh",
      en: "HMRC treats crypto assets as property subject to Inheritance Tax like any other asset, and inheritance generally still follows a will or England's intestacy rules when there is none",
    },
  },
  {
    match: ["úc", "uc ", "australia"],
    label: { vi: "Úc", en: "Australia" },
    note: {
      vi: "cơ quan thuế ATO coi tài sản mã hóa là tài sản chịu thuế lãi vốn (capital gains), và việc thừa kế tài sản số nói chung vẫn theo luật thừa kế từng bang, với việc xác định quyền truy cập ví là thách thức thực tế lớn nhất",
      en: "the ATO treats crypto as a capital-gains-tax asset, and inheriting digital assets generally still follows each state's succession law, with gaining actual access to the wallet being the biggest practical challenge",
    },
  },
  {
    match: ["canada"],
    label: { vi: "Canada", en: "Canada" },
    note: {
      vi: "cơ quan thuế CRA coi tài sản mã hóa là tài sản chịu thuế, và thừa kế áp dụng theo luật từng tỉnh bang (mỗi tỉnh có quy định probate riêng), nên thủ tục cụ thể có thể khác nhau tùy nơi cư trú",
      en: "the CRA treats crypto as taxable property, and inheritance follows each province's own succession/probate law, so the exact procedure can differ depending on where someone resides",
    },
  },
];

function findCountryInfo(text: string): CountryInfo | null {
  const lower = ` ${text.toLowerCase()} `;
  return COUNTRY_INFO.find((c) => c.match.some((m) => lower.includes(m))) ?? null;
}

// A much broader name list (still not exhaustive of all 200+ countries, but
// covering every major region) used ONLY to detect that *some* country/region
// was named, even when it isn't one of the ~9 with a full canned summary
// above. This prevents the fallback from silently defaulting to the generic
// app-only answer when an unlisted country is asked about — it must still
// acknowledge the country by name and be honest that it couldn't look up
// current details (since live search already failed in this code path),
// rather than ignoring the country entirely.
const OTHER_COUNTRY_NAMES: string[] = [
  "lào",
  "lao",
  "campuchia",
  "cambodia",
  "mông cổ",
  "mong co",
  "mongolia",
  "kazakhstan",
  "nigeria",
  "kenya",
  "ai cập",
  "ai cap",
  "egypt",
  "maroc",
  "morocco",
  "nam phi",
  "south africa",
  "uae",
  "các tiểu vương quốc ả rập",
  "ả rập xê út",
  "a rap xe ut",
  "saudi",
  "qatar",
  "brazil",
  "argentina",
  "mexico",
  "chile",
  "philippines",
  "indonesia",
  "malaysia",
  "thái lan",
  "thai lan",
  "thailand",
  "myanmar",
  "bangladesh",
  "pakistan",
  "sri lanka",
  "new zealand",
  "ấn độ",
  "an do",
  "india",
  "đức",
  "duc",
  "germany",
  "pháp",
  "phap",
  "france",
  "ý",
  " y ",
  "italy",
  "tây ban nha",
  "tay ban nha",
  "spain",
  "bồ đào nha",
  "bo dao nha",
  "portugal",
  "hà lan",
  "ha lan",
  "netherlands",
  "thụy sĩ",
  "thuy si",
  "switzerland",
  "thụy điển",
  "thuy dien",
  "sweden",
  "na uy",
  "norway",
  "phần lan",
  "phan lan",
  "finland",
  "đan mạch",
  "dan mach",
  "denmark",
  "ba lan",
  "poland",
  "nga",
  "russia",
  "thổ nhĩ kỳ",
  "tho nhi ky",
  "turkey",
  "singapore",
  "đài loan",
  "dai loan",
  "taiwan",
  "hồng kông",
  "hong kong",
];

function findUnlistedCountryName(text: string): string | null {
  const lower = ` ${text.toLowerCase()} `;
  const hit = OTHER_COUNTRY_NAMES.find((name) => lower.includes(name));
  return hit ? hit.trim() : null;
}

/**
 * Last-resort answer shown only after the primary model call AND the retry
 * call both fail or return empty text. It is grounded, specific, and never
 * phrased as an apology/error — it picks the closest matching topic summary
 * below so the user always receives real, actionable information.
 */
export function localAnswer(userText: string, language: "vi" | "en" = "vi"): string {
  const text = userText.trim();
  const isEn = language === "en";

  // Country/region + legal/inheritance/gifting topic: per product requirement,
  // the answer must ALWAYS open with the actual regional legal framework
  // first, and only then move into PiLegacy's own process - never the bare
  // 5-step app flow alone when a specific country/region was named. This
  // applies even in this last-resort fallback path.
  const country = findCountryInfo(text);
  const isLegalTopic =
    text &&
    (matchesAny(text, INHERIT_KEYWORDS) || matchesAny(text, GIFT_KEYWORDS) || matchesAny(text, DOC_LEGAL_KEYWORDS));

  // Country named but not one of the ~9 with a full canned summary: still
  // acknowledge the country explicitly and be honest that live lookup isn't
  // available right now, rather than silently falling through to the
  // generic app-only answer below as if no country had been mentioned.
  const unlistedCountry = !country ? findUnlistedCountryName(text) : null;
  if (unlistedCountry && isLegalTopic) {
    return isEn
      ? `You're asking about rules in ${unlistedCountry} — I want to be upfront: normally I'd search live for ${unlistedCountry}'s specific digital-asset/inheritance/tax rules before answering, but that live lookup isn't available right now, so I don't want to guess or invent a law or agency name for that country.

What I can say with confidence is how PiLegacy's own process works no matter the country, including ${unlistedCountry}:
- A 30-day "proof of life" countdown starts automatically on the "Create Profile" tab's dashboard once a profile is approved. Tapping "Check in now" resets it; if it reaches zero unconfirmed, the app flags the profile as ready for transfer the next time anyone opens it.
- Both the asset owner and the beneficiary must complete identity verification (KYC) — ID upload plus face verification — directly in PiLegacy before anything is approved, regardless of ${unlistedCountry}'s own notarization rules.
- No transfer is ever automatic: every profile goes through an Admin's manual document review before Pi actually moves.
- PiLegacy also recommends creating a written agreement inside the profile, since crypto-asset law is still unsettled in many places.

For the actual legal/tax treatment of digital assets in ${unlistedCountry} specifically, please try your question again shortly so I can search for current information, or confirm with a local lawyer or notary there. In the meantime, you can start your profile from the "Create Profile" tab — let me know if you'd like help with any step.`
      : `Bạn đang hỏi về quy định tại ${unlistedCountry} — tôi muốn nói thẳng: bình thường tôi sẽ tra cứu trực tuyến quy định cụ thể về tài sản số/thừa kế/thuế tại ${unlistedCountry} trước khi trả lời, nhưng việc tra cứu trực tuyến hiện không thực hiện được, nên tôi không muốn đoán bừa hay bịa ra tên luật/cơ quan nào cho quốc gia này.

Điều tôi có thể khẳng định chắc chắn là cách PiLegacy vận hành quy trình của mình, áp dụng như nhau dù ở quốc gia nào, kể cả ${unlistedCountry}:
- Đồng hồ đếm ngược 30 ngày ("bằng chứng sự sống") tự động bắt đầu trên Bảng điều khiển ở tab "Nhập hồ sơ" ngay khi hồ sơ được duyệt. Bấm "Điểm danh ngay" sẽ đặt lại đồng hồ; nếu hết hạn mà chưa điểm danh, hệ thống sẽ đánh dấu hồ sơ sẵn sàng chuyển giao ngay khi có người mở ứng dụng.
- Cả chủ tài sản lẫn người thụ hưởng đều phải hoàn tất xác thực danh tính (KYC) - tải giấy tờ và xác thực khuôn mặt - ngay trong PiLegacy trước khi hồ sơ được duyệt, bất kể ${unlistedCountry} có yêu cầu công chứng hay không.
- Việc chuyển Pi không bao giờ tự động hoàn toàn: mọi hồ sơ đều cần Quản trị viên kiểm tra giấy tờ và xác nhận thủ công trước khi tài sản thực sự được chuyển đi.
- PiLegacy cũng khuyến nghị lập một thỏa thuận rõ ràng ngay trong hồ sơ, vì luật về tài sản crypto ở nhiều nơi vẫn đang trong quá trình hoàn thiện.

Về quy định pháp lý/thuế cụ thể cho tài sản số tại ${unlistedCountry}, bạn vui lòng hỏi lại sau ít phút để tôi có thể tra cứu thông tin mới nhất, hoặc tham khảo thêm luật sư/phòng công chứng tại đó. Trong lúc này, bạn có thể bắt đầu tạo hồ sơ ngay ở tab "Nhập hồ sơ" - cứ hỏi thêm nếu cần tôi hướng dẫn bước nào nhé.`;
  }

  if (country && isLegalTopic) {
    const countryLabel = isEn ? country.label.en : country.label.vi;
    const countryNote = isEn ? country.note.en : country.note.vi;
    return isEn
      ? `In ${countryLabel}, ${countryNote}. This is general background, not formal legal advice — rules can change and vary further by local jurisdiction, so for a complex or disputed case it's worth confirming with a local lawyer or notary as well.

Alongside that, here's how PiLegacy's own process runs in parallel, regardless of which country is involved:
- PiLegacy always starts a 30-day "proof of life" countdown on the "Create Profile" tab's dashboard once a profile is approved. Tapping "Check in now" resets it; if it ever reaches zero with no check-in, the app automatically flags the profile as ready for transfer the next time anyone opens it.
- Both the asset owner and the beneficiary must complete identity verification (KYC) — ID upload plus face verification — directly inside PiLegacy before anything is approved, no matter what ${countryLabel}'s own notarization requirements are.
- No transfer ever happens fully automatically: every profile, in every country, goes through an Admin's manual review of the documents before any Pi actually moves.
- PiLegacy also recommends creating a clear written agreement right inside the profile — useful everywhere, since crypto-asset law in many places (including ${countryLabel}) is still evolving.

To set this up, go to the "Create Profile" tab, choose Gifting or Inheritance, fill in the beneficiary's details, upload the required documents, and submit for review. Let me know if you'd like help with any specific step, or want me to go deeper into ${countryLabel}'s rules.`
      : `Tại ${countryLabel}, ${countryNote}. Đây là thông tin tổng quát, không phải tư vấn pháp lý chính thức - quy định có thể thay đổi và còn khác nhau theo từng địa phương cụ thể, nên với trường hợp phức tạp hoặc có tranh chấp, bạn nên tham khảo thêm luật sư hoặc phòng công chứng tại nơi cư trú.

Song song với khung pháp lý đó, đây là cách PiLegacy vận hành quy trình của riêng mình, áp dụng như nhau dù ở quốc gia nào:
- PiLegacy luôn bắt đầu đồng hồ đếm ngược 30 ngày ("bằng chứng sự sống") trên Bảng điều khiển ở tab "Nhập hồ sơ" ngay khi hồ sơ được duyệt. Bấm "Điểm danh ngay" sẽ đặt lại đồng hồ; nếu hết hạn mà không điểm danh, hệ thống sẽ tự động đánh dấu hồ sơ là sẵn sàng chuyển giao ngay khi có người mở ứng dụng.
- Cả chủ tài sản lẫn người thụ hưởng đều phải hoàn tất xác thực danh tính (KYC) - tải ảnh giấy tờ và xác thực khuôn mặt - ngay trong PiLegacy trước khi hồ sơ được duyệt, bất kể ${countryLabel} có yêu cầu công chứng hay không.
- Việc chuyển Pi không bao giờ diễn ra tự động hoàn toàn: mọi hồ sơ, ở bất kỳ quốc gia nào, đều cần Quản trị viên kiểm tra giấy tờ và xác nhận thủ công trước khi tài sản thực sự được chuyển đi.
- PiLegacy cũng khuyến nghị lập một thỏa thuận rõ ràng ngay trong hồ sơ - điều này hữu ích ở mọi nơi, vì luật về tài sản crypto tại nhiều khu vực (kể cả ${countryLabel}) vẫn đang trong quá trình hoàn thiện.

Để thiết lập, bạn vào tab "Nhập hồ sơ", chọn Tặng cho hoặc Thừa kế, nhập thông tin người thụ hưởng, tải giấy tờ cần thiết, rồi gửi kiểm duyệt. Bạn cứ hỏi thêm nếu cần tôi hướng dẫn chi tiết bước nào, hoặc muốn tìm hiểu sâu hơn về quy định tại ${countryLabel} nhé.`;
  }

  if (text && matchesAny(text, GIFT_KEYWORDS)) {
    return isEn
      ? `Here's how gifting Pi assets works in PiLegacy:

Required documents:
- Valid government ID (national ID card / CCCD, or passport) from the person making the gift, for identity verification (KYC).
- The recipient's public Pi Wallet address, so the system knows exactly where the asset should go.
- A signed gifting agreement/record created inside PiLegacy, which becomes part of the profile once submitted.

Legal context: traditional notarization requirements for crypto assets vary a lot by country and are still evolving almost everywhere. PiLegacy doesn't replace a notary, but it gives you a secure digital agreement plus manual Admin verification before any Pi transfer is executed — so there's always a documented, reviewed record of the gift, not just an informal promise.

Steps in the app:
1. Open the "Create Profile" tab and start a new profile.
2. Select the Gifting / Inheritance option for the type of transfer you want.
3. Enter the beneficiary's Pi Wallet address and their contact details.
4. Upload your ID for verification (and the recipient's ID if requested), then submit for review.

Once submitted, an Admin checks the documents and approves the profile before the gift becomes active. Let me know if you'd like help with any of these steps.`
      : `Dưới đây là cách tặng cho tài sản Pi hoạt động trong PiLegacy:

Giấy tờ cần chuẩn bị:
- Giấy tờ tùy thân hợp lệ của người tặng cho (CCCD hoặc hộ chiếu) để xác thực danh tính (KYC).
- Địa chỉ Ví Pi (Pi Wallet) công khai của người thụ hưởng, để hệ thống biết chính xác tài sản sẽ được chuyển đến đâu.
- Một bản thỏa thuận/hợp đồng tặng cho được lập ngay trong PiLegacy, trở thành một phần của hồ sơ sau khi gửi.

Bối cảnh pháp lý: yêu cầu công chứng truyền thống đối với tài sản số (crypto) khác nhau rất nhiều giữa các quốc gia và vẫn đang trong quá trình hoàn thiện ở hầu hết mọi nơi. PiLegacy không thay thế vai trò của phòng công chứng, nhưng cung cấp một thỏa thuận số an toàn cùng với bước xác minh thủ công bởi Quản trị viên (Admin) trước khi bất kỳ giao dịch chuyển Pi nào được thực hiện - nhờ đó luôn có một hồ sơ được ghi nhận và kiểm duyệt rõ ràng, thay vì chỉ là một lời hứa không có bằng chứng.

Các bước thực hiện trong ứng dụng:
1. Vào tab "Nhập hồ sơ" và bắt đầu tạo hồ sơ mới.
2. Chọn hình thức "Tặng cho/Thừa kế" cho loại chuyển giao bạn muốn thiết lập.
3. Nhập địa chỉ Ví Pi của người thụ hưởng cùng thông tin liên hệ của họ.
4. Tải lên CCCD của bạn để xác thực (và của người thụ hưởng nếu được yêu cầu), sau đó bấm "Gửi kiểm duyệt".

Sau khi gửi, Quản trị viên sẽ kiểm tra giấy tờ và duyệt hồ sơ trước khi việc tặng cho chính thức có hiệu lực. Bạn cứ hỏi tiếp nếu cần tôi hướng dẫn chi tiết hơn ở bước nào nhé.`;
  }

  if (text && matchesAny(text, INHERIT_KEYWORDS)) {
    return isEn
      ? `Here's how the inheritance (electronic will) flow and the 30-day "proof of life" mechanism work in PiLegacy:

1. In the "Create Profile" tab, set up your beneficiary's details.
2. Upload identity documents (ID card, birth certificate, relationship proof, and a death certificate when it becomes relevant) and submit the profile for review.
3. Once an Admin approves the profile, a 30-day countdown starts automatically and shows on the "Create Profile" tab's dashboard screen.
4. To confirm you're still active, just open that tab and tap the large "Check in now" button under the countdown — each tap resets the clock back to a full 30 days.
5. If 30 days pass with no check-in, the app automatically flags the profile as "transfer process triggered" the next time anyone opens it, and a notification appears under the Account tab. The actual Pi transfer to the beneficiary's wallet still goes through a final Admin confirmation step for safety — it isn't instant.

Let me know if you'd like help setting up your own profile or understanding any of these steps better.`
      : `Dưới đây là cách quy trình thừa kế (di chúc điện tử) và cơ chế "điểm danh" 30 ngày hoạt động trong PiLegacy:

1. Vào tab "Nhập hồ sơ" để thiết lập thông tin người thụ hưởng thừa kế.
2. Tải lên giấy tờ tùy thân (CCCD, giấy khai sinh, giấy tờ thân nhân, và giấy chứng tử khi cần) rồi bấm "Gửi kiểm duyệt".
3. Sau khi Quản trị viên duyệt hồ sơ, đồng hồ đếm ngược 30 ngày sẽ tự động bắt đầu chạy và hiển thị trên Bảng điều khiển ở tab "Nhập hồ sơ".
4. Để xác nhận bạn vẫn đang hoạt động, chỉ cần vào tab đó và bấm nút lớn "Điểm danh ngay" ngay dưới đồng hồ - mỗi lần bấm sẽ đặt lại đồng hồ về đủ 30 ngày.
5. Nếu hết 30 ngày mà không có lần điểm danh nào, hệ thống sẽ tự động đánh dấu hồ sơ là "đã kích hoạt quy trình chuyển giao" ngay khi có người mở ứng dụng, đồng thời gửi thông báo ở tab "Tài khoản". Việc chuyển Pi thực tế vào ví người thụ hưởng vẫn cần Quản trị viên xác nhận ở bước cuối để đảm bảo an toàn, không tự động diễn ra ngay lập tức.

Bạn cứ hỏi thêm nếu muốn tôi hướng dẫn cụ thể hơn ở bước nào nhé.`;
  }

  if (text && matchesAny(text, CONTACT_KEYWORDS)) {
    return isEn
      ? `If 30 days pass and you haven't received your Pi yet, you can reach out directly through PiLegacy's official support Gmail at: ${SUPPORT_EMAIL}, or send feedback right from the "Contact & Support" section in the app so an Admin can review and resolve it.

A few things that help speed up the review:
- Mention the profile owner's name (or Pi username) and roughly when the 30-day countdown should have expired.
- Attach or describe any documents you already submitted (ID, beneficiary agreement, etc.) so the Admin can match them to your case quickly.
- If this is a dispute or appeal rather than a simple delay, use the "Appeal" subject template in the Contact & Support form so it's routed and prioritized correctly.

The final Pi transfer always requires manual Admin confirmation as a safety step, so a short delay after the countdown ends is normal while it's reviewed — but if it's been a while with no update, contacting support is exactly the right move.`
      : `Bạn có thể liên hệ trực tiếp qua Gmail hỗ trợ chính thức của Pilegacy tại: ${SUPPORT_EMAIL} hoặc gửi phản hồi ngay trong mục "Liên hệ & Hỗ trợ" trên ứng dụng để được Admin kiểm tra và giải quyết.

Một vài thông tin nên kèm theo để được xử lý nhanh hơn:
- Tên (hoặc username Pi) của chủ hồ sơ và thời điểm đồng hồ 30 ngày đáng lẽ đã kết thúc.
- Mô tả hoặc đính kèm các giấy tờ bạn đã nộp trước đó (CCCD, thỏa thuận người thụ hưởng...) để Admin đối chiếu nhanh hơn.
- Nếu đây là một tranh chấp hoặc kháng nghị thay vì chỉ là chậm trễ thông thường, hãy chọn mẫu chủ đề "Kháng nghị" trong form Liên hệ & Hỗ trợ để được phân loại và ưu tiên xử lý đúng cách.

Việc chuyển Pi thực tế luôn cần Quản trị viên xác nhận thủ công ở bước cuối để đảm bảo an toàn, nên một khoảng trễ ngắn sau khi hết 30 ngày là bình thường trong lúc chờ duyệt - nhưng nếu đã lâu mà chưa có cập nhật gì, liên hệ hỗ trợ là đúng việc cần làm.`;
  }

  if (text && matchesAny(text, DOC_LEGAL_KEYWORDS)) {
    return isEn
      ? `Here's the document and legal picture for PiLegacy profiles:

Documents typically needed:
- A valid ID (national ID card / CCCD, driver's license, or passport) for the asset owner, for KYC identity verification.
- Proof of relationship or identity for beneficiaries (birth certificate, household registration, etc.) when relevant.
- A death certificate only for inheritance cases once that event has actually occurred — gifting while you're alive doesn't need one.

If a document is missing or lost: you can usually request an official replacement copy from the issuing authority (e.g. the civil registry for a death certificate), or use an alternative official document that proves the same fact, then upload it in the "Create Profile" tab and add a note explaining the situation for the Admin reviewing it.

Legal note: PiLegacy provides a secure digital agreement and Admin-reviewed verification process, not formal notarization — notarization rules for digital/crypto assets vary by country and are still evolving, so for complex or disputed cases it's best to also consult a local lawyer or notary alongside using PiLegacy's verification.

Want me to walk through uploading a specific document, or explain what happens if a particular paper is unavailable?`
      : `Dưới đây là bức tranh về giấy tờ và pháp lý cho hồ sơ trong PiLegacy:

Giấy tờ thường cần có:
- Giấy tờ tùy thân hợp lệ (CCCD, bằng lái xe, hoặc hộ chiếu) của chủ tài sản, dùng để xác thực danh tính (KYC).
- Giấy tờ chứng minh quan hệ/danh tính của người thụ hưởng (giấy khai sinh, sổ hộ khẩu...) khi cần thiết.
- Giấy chứng tử chỉ cần cho trường hợp thừa kế, sau khi sự kiện đó thực sự xảy ra - việc tặng cho khi còn sống thì không cần.

Nếu thiếu hoặc mất giấy tờ: bạn thường có thể xin cấp lại bản sao chính thức từ cơ quan có thẩm quyền (ví dụ cơ quan hộ tịch cấp lại giấy chứng tử), hoặc dùng giấy tờ thay thế hợp lệ khác chứng minh cùng một sự việc, sau đó tải lên ở tab "Nhập hồ sơ" kèm ghi chú giải thích tình huống để Quản trị viên xem xét.

Lưu ý pháp lý: PiLegacy cung cấp thỏa thuận số an toàn và quy trình xác minh có Quản trị viên kiểm duyệt, chứ không phải công chứng chính thức - quy định công chứng đối với tài sản số/crypto khác nhau theo từng quốc gia và vẫn đang hoàn thiện, nên với các trường hợp phức tạp hoặc có tranh chấp, bạn nên tham khảo thêm luật sư hoặc phòng công chứng tại địa phương song song với việc dùng PiLegacy.

Bạn có muốn tôi hướng dẫn cụ thể cách tải lên một loại giấy tờ nào đó, hoặc giải thích rõ hơn trường hợp thiếu giấy tờ cụ thể không?`;
  }

  return isEn
    ? `I'm ready to help — PiLegacy has 5 main tabs: "Home" (overview of the proof-of-life mechanism), "Account" (identity verification, my profiles, notifications, security policy, guide), "Create Profile" (set up gifting or inheritance, upload documents, sign, submit for review), "AI Assistant" (this chat), and "Admin" (for reviewers). Could you tell me a bit more about what you'd like to do — for example setting up a gift, an inheritance profile, checking in, or understanding the required documents — so I can walk you through the exact steps?`
    : `Tôi luôn sẵn sàng hỗ trợ bạn - PiLegacy có 5 tab chính: "Trang chủ" (giới thiệu cơ chế bằng chứng sự sống), "Tài khoản" (xác thực danh tính, hồ sơ của tôi, thông báo, chính sách bảo mật, hướng dẫn), "Nhập hồ sơ" (thiết lập tặng cho/thừa kế, tải giấy tờ, ký xác nhận, gửi kiểm duyệt), "Trợ lý AI" (khung chat này), và "Admin" (dành cho người kiểm duyệt). Bạn có thể nói rõ hơn bạn đang muốn làm gì - ví dụ thiết lập tặng cho, lập hồ sơ thừa kế, điểm danh, hay tìm hiểu về giấy tờ cần chuẩn bị - để tôi hướng dẫn chi tiết từng bước nhé?`;
}
