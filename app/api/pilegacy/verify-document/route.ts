import { generateObject } from "ai";
import { z } from "zod";
import { type NextRequest, NextResponse } from "next/server";

export const maxDuration = 60;

const MAX_DATA_URL_CHARS = 12_000_000; // ~9MB ảnh base64, đủ cho ảnh chụp giấy tờ chất lượng cao

const resultSchema = z.object({
  isReadable: z
    .boolean()
    .describe("false nếu ảnh quá mờ/tối/thiếu sáng/bị cắt xén đến mức không đọc được thông tin chính"),
  extracted: z.object({
    fullName: z.string().describe("Họ và tên đọc được trên giấy tờ, chuỗi rỗng nếu không đọc được"),
    dob: z.string().describe("Ngày sinh đọc được trên giấy tờ (giữ nguyên định dạng gốc), chuỗi rỗng nếu không có"),
    idNumber: z.string().describe("Số CCCD/CMND/giấy tờ đọc được, chuỗi rỗng nếu không đọc được"),
    address: z.string().describe("Địa chỉ thường trú đọc được trên giấy tờ, chuỗi rỗng nếu không có"),
    documentType: z.string().describe("Loại giấy tờ nhận diện được, ví dụ: CCCD, CMND, Giấy khai sinh, Hộ chiếu"),
  }),
  fieldMatches: z.object({
    fullName: z.enum(["match", "mismatch", "unknown"]),
    dob: z.enum(["match", "mismatch", "unknown"]),
    idNumber: z.enum(["match", "mismatch", "unknown"]),
  }),
  fraudSignals: z
    .array(
      z.object({
        type: z.enum(["photoshop_edit", "screen_capture", "blur_or_low_quality", "face_mismatch", "font_inconsistency", "other"]),
        description: z.string().describe("Mô tả ngắn gọn bằng tiếng Việt dấu hiệu nghi vấn quan sát được"),
        severity: z.enum(["low", "medium", "high"]),
      }),
    )
    .describe("Danh sách dấu hiệu nghi vấn gian lận quan sát được trên ảnh, để rỗng nếu không thấy dấu hiệu nào"),
  faceMatchNote: z
    .string()
    .describe("Nếu có ảnh khuôn mặt tham chiếu kèm theo: nhận xét ngắn gọn về mức độ giống nhau giữa ảnh trên giấy tờ và ảnh khuôn mặt tham chiếu. Nếu không có ảnh tham chiếu, để chuỗi rỗng."),
  overallRisk: z.enum(["low", "medium", "high"]).describe("Mức rủi ro gian lận tổng thể dựa trên các dấu hiệu quan sát được"),
  summary: z.string().describe("Tóm tắt ngắn gọn bằng tiếng Việt, dễ hiểu, cho người dùng không rành kỹ thuật, nêu rõ kết quả đối chiếu và lý do đánh giá rủi ro"),
});

export type DocumentVerificationResult = z.infer<typeof resultSchema>;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const imageDataUrl = typeof body?.imageDataUrl === "string" ? body.imageDataUrl : "";
    const faceReferenceDataUrl = typeof body?.faceReferenceDataUrl === "string" ? body.faceReferenceDataUrl : "";
    const expected = (body?.expected ?? {}) as { fullName?: string; dob?: string; idNumber?: string };

    if (!imageDataUrl.startsWith("data:image/")) {
      return NextResponse.json({ error: "Thiếu ảnh giấy tờ hợp lệ để kiểm tra." }, { status: 400 });
    }
    if (imageDataUrl.length > MAX_DATA_URL_CHARS || faceReferenceDataUrl.length > MAX_DATA_URL_CHARS) {
      return NextResponse.json({ error: "Ảnh quá lớn để kiểm tra, vui lòng chọn ảnh nhỏ hơn." }, { status: 413 });
    }

    const expectedText = [
      expected.fullName ? `Họ tên đã nhập trong hồ sơ: ${expected.fullName}` : "",
      expected.dob ? `Ngày sinh đã nhập trong hồ sơ: ${expected.dob}` : "",
      expected.idNumber ? `Số CCCD đã nhập trong hồ sơ: ${expected.idNumber}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const content: Array<
      | { type: "text"; text: string }
      | { type: "image"; image: string }
    > = [
      {
        type: "text",
        text: `Bạn là hệ thống kiểm tra giấy tờ tùy thân cho ứng dụng thừa kế tài sản số PiLegacy. Hãy đọc thông tin (OCR) trên ảnh giấy tờ dưới đây, đối chiếu với dữ liệu người dùng đã nhập (nếu có), và tìm các dấu hiệu nghi vấn chỉnh sửa/giả mạo (ví dụ: phông chữ không đồng nhất, viền/pixel bất thường quanh vùng chữ hoặc ảnh, dấu hiệu chụp lại từ màn hình [moiré, viền màn hình, phản chiếu, tỉ lệ khung hình bất thường], ảnh quá mờ/nhiễu để che giấu chỉnh sửa). Đây là bước hỗ trợ sàng lọc ban đầu bằng AI, không phải kết luận giám định cuối cùng.\n\n${expectedText || "Không có dữ liệu hồ sơ để đối chiếu, chỉ cần OCR và tìm dấu hiệu nghi vấn."}`,
      },
      { type: "image", image: imageDataUrl },
    ];
    if (faceReferenceDataUrl.startsWith("data:image/")) {
      content.push({
        type: "text",
        text: "Ảnh khuôn mặt tham chiếu (chụp từ camera lúc xác thực) để đối chiếu với ảnh chân dung trên giấy tờ, nếu có:",
      });
      content.push({ type: "image", image: faceReferenceDataUrl });
    }

    const { object } = await generateObject({
      model: "openai/gpt-5-mini",
      schema: resultSchema,
      messages: [{ role: "user", content }],
    });

    return NextResponse.json({ result: object });
  } catch (error) {
    console.error("[v0] verify-document error:", error);
    return NextResponse.json(
      { error: "Không thể phân tích ảnh lúc này. Vui lòng thử lại sau." },
      { status: 500 },
    );
  }
}
