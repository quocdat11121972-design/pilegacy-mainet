export type Language = "vi" | "en";

const rawTranslations = {
  vi: {
    home: "Trang chủ", account: "Tài khoản", create: "Nhập hồ sơ", admin: "Admin",
    greeting: "Xin chào", heroBadge: "Di chúc điện tử trên Pi Network",
    tagline: "Di chúc điện tử & thừa kế tài sản Pi",
    heroText: "Chỉ định người thừa kế tài sản Pi của bạn qua hồ sơ Thừa kế hoặc Tặng cho. Được bảo vệ bằng xác thực khuôn mặt và cơ chế bằng chứng sự sống.",
    inheritance: "Thừa kế", inheritanceDesc: "Chuyển giao tài sản Pi cho người thừa kế được chỉ định.",
    gift: "Tặng cho", giftDesc: "Tặng tài sản Pi cho người bạn tin tưởng.",
    how: "Cơ chế hoạt động", face: "Xác thực khuôn mặt", faceDesc: "Quét khuôn mặt trực tiếp để xác nhận chính chủ ở mọi thao tác quan trọng.",
    countdown: "Đồng hồ đếm ngược 30 ngày", countdownDesc: "Bằng chứng sự sống. Reset mỗi khi bạn điểm danh.",
    transfer: "Tự động chuyển giao", transferDesc: "Hết 30 ngày không điểm danh, Pi được chuyển cho người thừa kế.",
    ai: "Trợ lý AI chính thức của", language: "Ngôn ngữ", vietnamese: "Tiếng Việt", english: "English",
    welcomeUser: "Chào mừng", welcomeGuest: "Chào mừng bạn đến với PiLegacy", aiTagline: "Trợ lý AI chính thức của PiLegacy luôn đồng hành cùng bạn.", appSubtitle: "PiLegacy - Di sản tài sản số cho thế hệ mai sau",
    settings: "Cài đặt", languageSection: "Ngôn ngữ hiển thị",
    accountHello: "Xin chào", accountVerified: "Đã xác minh", accountPending: "Đang chờ xác minh", accountUnverified: "Chưa xác minh", accountNoProfile: "Chưa gửi hồ sơ",
    changeLogo: "Thay đổi Logo", userInfo: "Thông tin người dùng", termsPrivacy: "Chính sách bảo mật & Điều khoản dịch vụ", myProfile: "Hồ sơ của tôi", notifications: "Thông báo", guide: "Hướng dẫn quy trình Thừa kế & Tặng cho", logout: "Đăng xuất",
    contactSupport: "Liên hệ & Hỗ trợ",
    contactSupportDesc: "Cần hỗ trợ về chuyển giao Pi, hồ sơ, hoặc muốn gửi khiếu nại/kháng nghị? Hãy liên hệ Admin của PiLegacy qua email chính thức bên dưới hoặc gửi phản hồi ngay tại đây.",
    contactSupportEmailLabel: "Email hỗ trợ chính thức",
    contactCopyEmail: "Sao chép email", contactEmailCopied: "Đã sao chép email hỗ trợ.",
    contactSubjectLabel: "Chủ đề", contactSubjectTransfer: "Yêu cầu hỗ trợ chuyển giao Pi", contactSubjectAppeal: "Kháng nghị", contactSubjectOther: "Khác",
    contactMessageLabel: "Nội dung", contactMessagePh: "Mô tả vấn đề bạn gặp phải, tên hồ sơ, thời điểm phát sinh...",
    contactSendEmailBtn: "Gửi Email Hỗ trợ", contactOpenMailNote: "Thao tác này sẽ mở sẵn ứng dụng Email/Gmail trên thiết bị của bạn với nội dung đã điền sẵn.",
  contactSocialTitle: "Kênh mạng xã hội chính thức", contactSocialDesc: "Theo dõi PiLegacy để cập nhật tin tức và nhận hỗ trợ nhanh hơn.",
    contactMessageRequired: "Vui lòng nhập nội dung trước khi gửi.",
    noNotifications: "Chưa có thông báo mới.", noProfileSent: "Chưa có hồ sơ được gửi.",
    submitProfile: "Nhập hồ sơ", aiAssistant: "Trợ lý AI", admin: "Admin",
    back: "Quay lại", cancel: "Hủy", confirm: "Xác nhận", save: "Lưu", close: "Đóng", continueBtn: "Tiếp tục", send: "Gửi", retry: "Thử lại",

    // Dashboard
    dashboard: "Bảng điều khiển", dashNoProfile: "Chưa có hồ sơ", dashCancelled: "Hồ sơ đã hủy",
    dashNoProfileDesc: "Tạo hồ sơ thừa kế hoặc tặng cho để bắt đầu chu kỳ bằng chứng sự sống.",
    dashCreateProfile: "Tạo hồ sơ", dashPendingActivation: "Chờ kích hoạt chuyển giao", dashActive: "Đang hoạt động",
    dashCountdown: "Đồng hồ đếm ngược {n} ngày", dashExpired: "Đã hết thời gian",
    dashExpiredDesc: "Quy trình chuyển giao đã được tự động kích hoạt vì không có điểm danh trong {n} ngày. Pi sẽ được chuyển cho người thụ hưởng đã chỉ định sau khi quản trị viên xác nhận bước cuối cùng.",
    dashTriggeredAt: "Kích hoạt lúc", dashDay: "Ngày", dashHour: "Giờ", dashMinute: "Phút", dashSecond: "Giây",
    dashRemaining: "Còn lại trong chu kỳ hiện tại. Điểm danh để đặt lại về {n} ngày.",
    dashCheckInNow: "Điểm danh ngay", dashCheckingIn: "Đang điểm danh...",
    dashWillStart: "Đồng hồ sẽ bắt đầu khi hồ sơ được duyệt.",
    dashLastCheckIn: "Lần điểm danh gần nhất",
    dashProofNote: "Đây là cơ chế \"bằng chứng sự sống\" — nếu hết {n} ngày không có điểm danh nào, hệ thống sẽ tự động kích hoạt quy trình thừa kế.",
    dashStatus: "Trạng thái", dashRejectReason: "Lý do từ chối", dashSubmittedAt: "Gửi lúc", dashApprovedAt: "Duyệt lúc",
    dashBeneficiary: "Người thừa kế đã chỉ định", dashFullName: "Họ tên", dashDonorPhone: "Điện thoại người tặng", dashDonorGmail: "Gmail người tặng",
    dashResidence: "Cư trú", dashPiAccount: "Tài khoản Pi", dashPiWallet: "Ví Pi", dashCccd: "CCCD", dashKin: "Thân nhân",
    dashCancelProfile: "Hủy hồ sơ", dashCancelConfirmTitle: "Hủy hồ sơ?",
    dashCancelConfirmMsg: "Hồ sơ sẽ được đánh dấu là đã hủy và không còn được kiểm duyệt. Bạn có thể tạo hồ sơ mới sau đó.",
    dashCancelledToast: "Đã hủy hồ sơ", dashWaitingTransfer: "Chờ chuyển giao",

    // Chat screen
    chatTitle: "Trợ lý AI", chatInputLabel: "Nhập câu hỏi", chatPlaceholder: "Nhập câu hỏi của bạn...",
    chatWelcome: "Xin chào, tôi là Trợ lý AI của PiLegacy. Tôi có thể:\n\n• Giải thích quy định thừa kế, tặng cho tài sản bằng ngôn ngữ dễ hiểu\n• Hướng dẫn bạn từng bước sử dụng ứng dụng\n• Kiểm tra ảnh CCCD/giấy tờ bạn tải lên — đọc thông tin, đối chiếu và tìm dấu hiệu nghi vấn giả mạo\n\nHãy đặt câu hỏi, hoặc chạm vào biểu tượng máy ảnh để gửi ảnh giấy tờ cần kiểm tra.",
    chatComposing: "Đang soạn câu trả lời...", chatAnalyzing: "Đang đọc và kiểm tra ảnh giấy tờ...",
    chatPickImageWarn: "Vui lòng chọn một tệp ảnh (JPG/PNG).", chatImageTooLarge: "Ảnh quá lớn (tối đa 15MB), vui lòng chọn ảnh khác.",
    chatCantReadImage: "Không thể đọc ảnh này, vui lòng thử ảnh khác.", chatCheckImageRequest: "Kiểm tra ảnh giấy tờ này giúp tôi.",
    chatCantAnalyze: "Không thể phân tích ảnh lúc này. Vui lòng thử lại sau.",
    chatSelectedImage: "Ảnh đã chọn", chatSelectedImageDesc: "AI sẽ đọc thông tin và kiểm tra dấu hiệu chỉnh sửa/giả mạo trên ảnh này.",
    chatHideCompare: "Ẩn đối chiếu thông tin", chatShowCompare: "Đối chiếu với thông tin đã nhập (tùy chọn)",
    chatCancelImage: "Hủy ảnh", chatEnteredFullName: "Họ và tên đã nhập trong hồ sơ", chatEnteredDob: "Ngày sinh đã nhập", chatEnteredId: "Số CCCD đã nhập",
    chatSendForCheck: "Gửi ảnh để AI kiểm tra", chatChecking: "Đang kiểm tra...",
    chatAttachImage: "Đính kèm ảnh giấy tờ để AI kiểm tra", chatVoiceHintBtn: "Dùng micro bàn phím điện thoại để nhập giọng nói",
    chatVoiceHint: "Để nói thay vì gõ chữ: chạm vào ô nhập bên dưới, sau đó chạm vào biểu tượng micro trên bàn phím điện thoại của bạn (thường ở gần thanh khoảng trắng) để đọc câu hỏi — văn bản sẽ tự động hiện ra trong ô nhập.",
    chatSendQuestion: "Gửi câu hỏi", chatSentImageAlt: "Ảnh giấy tờ đã gửi để kiểm tra", chatPendingImageAlt: "Ảnh giấy tờ sắp gửi",
    chatResult: "Kết quả kiểm tra AI", chatRiskLow: "Rủi ro thấp", chatRiskMedium: "Rủi ro trung bình", chatRiskHigh: "Rủi ro cao",
    chatBlurWarn: "Ảnh quá mờ/thiếu sáng, AI không đọc được đầy đủ thông tin. Vui lòng chụp lại ảnh rõ nét hơn.",
    chatReadInfo: "Thông tin AI đọc được", chatUnknownDocType: "không rõ loại giấy tờ",
    chatReadName: "Họ tên", chatReadDob: "Ngày sinh", chatReadId: "Số giấy tờ", chatReadAddress: "Địa chỉ",
    chatCompareInfo: "Đối chiếu với thông tin bạn đã nhập", chatMatch: "Khớp", chatMismatch: "Không khớp", chatUnknown: "Chưa rõ",
    chatFaceMatch: "Đối chiếu khuôn mặt", chatFraudSignals: "Dấu hiệu nghi vấn", chatNoFraud: "Không phát hiện dấu hiệu chỉnh sửa/giả mạo rõ ràng.",
    chatDisclaimer: "* Đây là kết quả sàng lọc tự động bằng AI để tham khảo, không thay thế thẩm định của quản trị viên hoặc cơ quan công chứng.",

    // Shared feedback (toasts, dialogs, loading)
    loading: "Đang tải…", savingNotice: "Đang lưu lại — dữ liệu của bạn vẫn an toàn.", closeLabel: "Đóng",

    // Error monitor
    appError: "Lỗi ứng dụng PiLegacy", reloadApp: "Tải lại ứng dụng",

    // Account screen — user info / identity block
    piAccountName: "Tên tài khoản Pi", piConnectionStatus: "Trạng thái kết nối Pi", piConnected: "Đã kết nối", piNotConnected: "Chưa kết nối",
    profileFullName: "Họ và tên", profileCccd: "CCCD", profileGmail: "Gmail", profileType: "Loại hồ sơ", profileSentAt: "Ngày gửi", profileStatus: "Trạng thái",
    logoutConfirmTitle: "Đăng xuất?", logoutConfirmMsg: "Bạn sẽ cần đăng nhập lại bằng tài khoản Pi để tiếp tục sử dụng ứng dụng.",
    acctPiUsername: "Tên tài khoản Pi", acctNotConnected: "Chưa kết nối", acctConnectionStatus: "Trạng thái kết nối Pi", acctConnected: "Đã kết nối",
    acctOwnerFallback: "chủ tài khoản Pi",
    acctProfileGmail: "Gmail", acctProfileType: "Loại hồ sơ", acctProfileSubmitted: "Ngày gửi",
    kycUploadedSuffix: "Đã tải lên", kycReselect: "Chọn lại", kycDeleteBtn: "Xóa", kycProcessingImage: "Đang xử lý ảnh...",

    // Identity verification (KYC)
    kycTitle: "Xác minh danh tính (KYC)", kycStatusLine: "Trạng thái", kycVerifiedNote: "Danh tính của bạn đã được xác minh.",
    kycPendingNote: "Hồ sơ đang chờ bộ phận kiểm duyệt xem xét.", kycRejectedFallback: "Hồ sơ bị từ chối, vui lòng gửi lại.",
    kycNoneNote: "Bạn chưa gửi hồ sơ xác minh danh tính.", kycResubmit: "Gửi lại", kycStart: "Bắt đầu",
    kycStepTitle: "Xác minh danh tính · Bước {n}/3", kycCantReadImage: "Không đọc được ảnh này, vui lòng thử lại.",
    kycFullName: "Họ và tên", kycFullNamePh: "Nguyễn Văn A", kycDob: "Ngày sinh", kycCountry: "Quốc gia", kycCountryPh: "Việt Nam",
    kycAddress: "Địa chỉ cụ thể", kycAddressPh: "Số nhà, đường, phường/xã, tỉnh/thành", kycDocType: "Loại giấy tờ",
    kycDocNumber: "Số giấy tờ", kycDocNumberPh: "Số CCCD / Hộ chiếu", kycDocExpiry: "Ngày hết hạn giấy tờ",
    kycFrontCapture: "📷 Chụp mặt trước giấy tờ", kycBackCapture: "📷 Chụp mặt sau giấy tờ", kycSelfieCapture: "📷 Chụp ảnh Selfie cầm giấy tờ",
    kycBeforeSubmitNote: "Lưu ý trước khi gửi", kycBeforeSubmitDesc: "Ảnh cần rõ nét, không lóe sáng, không bị che khuất và nhìn rõ khuôn mặt. Chỉ chấp nhận CCCD, Bằng lái xe hoặc Hộ chiếu còn hiệu lực.",
    kycSubmit: "Gửi xác minh",

    // Admin screen
    adminBackLabel: "Quay về màn hình trước", adminBack: "Quay về", adminBadge: "Trang quản trị", adminHeading: "Kiểm duyệt hồ sơ",
    adminSubheading: "Xem xét, duyệt hoặc từ chối các hồ sơ đã gửi.", adminTabProfiles: "Hồ sơ", adminTabApproved: "Đã duyệt",
    adminTabTransfers: "Chuyển giao", adminTabKyc: "KYC",
    adminKycNoneTitle: "Không có hồ sơ KYC chờ duyệt", adminKycNoneDesc: "Hồ sơ xác minh danh tính người dùng gửi lên sẽ hiển thị tại đây.",
    adminUserFallback: "Người dùng", adminDob: "Ngày sinh", adminCountry: "Quốc gia", adminAddress: "Địa chỉ", adminDocType: "Loại giấy tờ",
    adminDocNumber: "Số giấy tờ", adminDocExpiry: "Ngày hết hạn", adminSentAt: "Gửi lúc", adminRejectReason: "Lý do từ chối",
    adminFront: "Mặt trước", adminBack: "Mặt sau", adminSelfie: "Selfie", adminReject: "Từ chối", adminApprove: "Duyệt",
    adminKycApprovedToast: "Đã duyệt xác minh danh tính", adminKycRejectedToast: "Đã từ chối hồ sơ KYC",
    adminRejectReasonPh: "Lý do từ chối (tùy chọn)", adminConfirmReject: "Xác nhận từ chối",
    adminEmptyPendingTitle: "Không có hồ sơ chờ kiểm duyệt", adminEmptyTransfersTitle: "Không có hồ sơ cần chuyển giao",
    adminEmptyApprovedTitle: "Chưa có hồ sơ nào được duyệt",
    adminEmptyPendingDesc: "Các hồ sơ người dùng gửi lên sẽ tự động hiển thị tại đây.",
    adminEmptyTransfersDesc: "Hồ sơ sẽ hiện tại đây ngay khi hết 30 ngày không điểm danh và hệ thống tự động kích hoạt quy trình chuyển giao.",
    adminEmptyApprovedDesc: "Các hồ sơ đã duyệt thành công sẽ được lưu trữ cố định tại đây.",
    adminGoBack: "Quay lại", adminResetImageAria: "Đặt lại ảnh", adminReset: "Reset",
    adminEnlargedImageAlt: "Ảnh tài liệu phóng to",
    adminCantLoadImage: "Không thể tải ảnh",
    adminPhotoLostNote:
      "Đã ghi nhận {saved} ảnh lúc gửi nhưng hiện chỉ còn {current} ảnh trong bộ nhớ — ảnh đã bị mất khi lưu, không phải lỗi hiển thị. Hãy gửi lại hồ sơ mới.",
    adminIdCardFront: "CCCD / Hộ chiếu — Mặt trước", adminIdCardFrontMissing: "Chưa tải ảnh mặt trước",
    adminIdCardBack: "CCCD / Hộ chiếu — Mặt sau", adminIdCardBackMissing: "Chưa tải ảnh mặt sau",
    adminFaceScanPhoto: "Ảnh quét khuôn mặt", adminFaceNotVerified2: "Chưa xác thực khuôn mặt",
    adminFingerprintPhoto: "Ảnh vân tay 2 ngón trỏ",
    adminFingerprintRemoved: "Tính năng quét vân tay đã được gỡ bỏ theo yêu cầu — không thu thập ảnh này",
    adminDigitalSignature: "Chữ ký số", adminRelativeFallback: "Thân nhân", adminNotSigned: "Chưa ký",
    adminAttachmentsCount: "Tài liệu đính kèm ({n} ảnh · {s} mục)",
    adminOpenEnlarged: "Mở lớn", adminNoPhotoYet: "Chưa có ảnh",
    adminPendingNoneTitle: "Không có hồ sơ chờ kiểm duyệt", adminTransfersNoneTitle: "Không có hồ sơ cần chuyển giao", adminApprovedNoneTitle: "Chưa có hồ sơ nào được duyệt",
    adminPendingNoneDesc: "Các hồ sơ người dùng gửi lên sẽ tự động hiển thị tại đây.",
    adminTransfersNoneDesc: "Hồ sơ sẽ hiện tại đây ngay khi hết 30 ngày không điểm danh và hệ thống tự động kích hoạt quy trình chuyển giao.",
    adminApprovedNoneDesc: "Các hồ sơ đã duyệt thành công sẽ được lưu trữ cố định tại đây.",
    adminBeneficiaryFallback: "Người thừa kế", adminDonorName: "Tên người tặng", adminDonorPhone: "Điện thoại người tặng",
    adminDonorPi: "Tài khoản Pi người tặng", adminDonorWallet: "Địa chỉ ví Pi người tặng", adminDonorGmail: "Gmail người tặng",
    adminResidence: "Cư trú", adminRecipientPi: "Tài khoản Pi người nhận", adminRecipientWallet: "Địa chỉ ví Pi người nhận",
    adminPiGiftAmount: "Số lượng Pi muốn tặng", adminPiInheritAmount: "Số lượng Pi muốn thừa kế",
    adminFaceVerify: "Xác thực khuôn mặt", adminFaceVerified: "Đã xác thực", adminFaceNotVerified: "Chưa",
    adminContactEmail: "Email liên hệ", adminApprovedAt: "Duyệt lúc", adminKinCount: "Thân nhân ({n})",
    adminApprovedNotice: "Hồ sơ đã được duyệt và lưu trữ cố định.",
    adminExpiredNotice: "Đã hết 30 ngày không điểm danh — kích hoạt lúc {t}.",
    adminTransferInfoTitle: "Thông tin chuyển giao Pi", adminTransferBeneficiary: "Người thụ hưởng",
    adminTransferPiGift: "Số lượng Pi tặng", adminTransferPiInherit: "Số lượng Pi thừa kế",
    adminTransferCompletedNotice: "Đã hoàn tất chuyển giao lúc {t}.", adminApproveAndTransfer: "Duyệt & Thực hiện chuyển giao",
    adminDeleteConfirmTitle: "Xóa hồ sơ?", adminDeleteConfirmMsg: "Hồ sơ và tài liệu đính kèm sẽ bị xóa vĩnh viễn khỏi hệ thống.",
    adminDeleteConfirmBtn: "Xóa", adminTransferConfirmTitle: "Xác nhận đã chuyển giao Pi?",
    adminTransferConfirmMsg: "Chỉ xác nhận sau khi bạn đã tự tay thực hiện xong việc chuyển Pi cho người thụ hưởng theo đúng địa chỉ ví đã ghi nhận. Thao tác này không thể hoàn tác.",
    adminTransferConfirmBtn: "Xác nhận đã chuyển giao", adminDeleteProfileBtn: "Xóa hồ sơ khỏi hệ thống",
    adminApprovedToast: "Đã duyệt hồ sơ", adminRejectedToast: "Đã từ chối hồ sơ", adminTransferApprovedToast: "Đã xác nhận hoàn tất chuyển giao",
    adminDeletedToast: "Đã xóa hồ sơ", adminAttachmentsTitle: "Tài liệu đính kèm ({n} ảnh · {m} mục)",
    adminIdFront: "CCCD / Hộ chiếu — Mặt trước", adminIdBack: "CCCD / Hộ chiếu — Mặt sau",
    adminFaceScanLabel: "Ảnh quét khuôn mặt", adminFingerprintLabel: "Ảnh vân tay 2 ngón trỏ",
    adminFingerprintRemovedNote: "Tính năng quét vân tay đã được gỡ bỏ theo yêu cầu — không thu thập ảnh này",
    adminSignatureLabel: "Chữ ký số", adminBeneficiaryRoleFallback: "Người thụ hưởng", adminRelativeRoleFallback: "Thân nhân",
    adminNotSignedYet: "Chưa ký", adminNoPhotoYet: "Chưa có ảnh", adminMissingFrontNote: "Chưa tải ảnh mặt trước",
    adminMissingBackNote: "Chưa tải ảnh mặt sau", adminFaceNotVerifiedNote: "Chưa xác thực khuôn mặt",
    adminMismatchNote: "Đã ghi nhận {saved} ảnh lúc gửi nhưng hiện chỉ còn {current} ảnh trong bộ nhớ — ảnh đã bị mất khi lưu, không phải lỗi hiển thị. Hãy gửi lại hồ sơ mới.",
    adminZoomOut: "Thu nhỏ ảnh", adminZoomIn: "Phóng to ảnh", adminRotate: "Xoay", adminRotateAria: "Xoay ảnh",
    adminResetView: "Reset", adminResetAria: "Đặt lại ảnh", adminCloseViewer: "Đóng", adminZoomedAlt: "Ảnh tài liệu phóng to",
    adminCantLoadImage: "Không thể tải ảnh", adminOpenLarger: "Mở lớn {label} {n}", adminIdCardLabel: "CCCD",
    adminViewOriginal: "Xem ảnh gốc", adminViewOriginalAria: "Mở ảnh gốc không nén trong tab mới",

    // Create screen
    createOptInheritContract: "Thừa kế có hợp đồng", createOptInheritContractDesc: "Hồ sơ thừa kế có hợp đồng.",
    createOptInheritNoContract: "Thừa kế không hợp đồng", createOptInheritNoContractDesc: "Hồ sơ thừa kế không có hợp đồng.",
    createOptGiftContract: "Tặng cho có hợp đồng", createOptGiftContractDesc: "Hồ sơ tặng cho có hợp đồng.",
    createOptGiftNoContract: "Tặng cho không hợp đồng", createOptGiftNoContractDesc: "Hồ sơ tặng cho không có hợp đồng.",
    personName: "Họ và tên", personPhone: "Số điện thoại", personEmail: "Gmail / Email liên hệ", personEmailPh: "Nhập địa chỉ Gmail...",
    personEmailInvalid: "Địa chỉ email không hợp lệ.", personAddress: "Địa chỉ", personPiAccount: "Tài khoản Pi", personWallet: "Địa chỉ ví Pi",
    feeInvalid: "Tính phí không hợp lệ. Vui lòng nhập Số lượng Pi là một số lớn hơn 0.", feeEstimateTitle: "Tạm tính phí dịch vụ",
    feeProcessing: "Phí xử lý hồ sơ", feeMaintenance: "Phí duy trì & bảo tồn tài sản (20%)", feeTransfer: "Phí chuyển giao người thụ hưởng (2%)",
    feeTotal: "Tổng phí tạm tính", feeNetAmount: "Số Pi người thụ hưởng nhận được", feeEstimateNote: "* Đây là số liệu tạm tính để tham khảo, có thể thay đổi tại thời điểm xử lý hồ sơ thực tế.",
    sigDrawHint: "Vẽ chữ ký bằng ngón tay, bút cảm ứng hoặc chuột.", sigClear: "Xóa ký lại",
    sigKinPlaceholder: "Chạm vào ô để nhập họ tên\nMỗi người một dòng", sigKinAria: "Danh sách họ và tên thân nhân, mỗi người một dòng",
    sigKinNextLine: "Chạm để xuống dòng ghi người tiếp theo", sigBeneficiaryPh: "Nhập họ và tên người thụ hưởng",
    docUnsupportedFormat: "Định dạng ảnh không được hỗ trợ, vui lòng chọn ảnh JPG/PNG/WEBP.", docTooLarge: "Ảnh quá lớn (tối đa 25MB), vui lòng chọn ảnh khác hoặc chụp lại.",
    docNetworkError: "Không thể tải ảnh lên, vui lòng kiểm tra kết nối mạng và thử lại.", docUploadFailed: "Tải ảnh lên thất bại, vui lòng thử lại.",
    docOneFailed: "Không thể xử lý 1 ảnh, vui lòng chọn ảnh khác.", docManyFailed: "Không thể xử lý {n} ảnh, vui lòng chọn ảnh khác cho các ảnh đó.",

    // Face verification
    faceGestureTurnRight: "Quay mặt sang PHẢI", faceInstructTurnRight: "Xoay đầu sang phải",
    faceGestureTurnLeft: "Quay mặt sang TRÁI", faceInstructTurnLeft: "Xoay đầu sang trái",
    faceGestureLookUp: "Ngước mặt LÊN", faceInstructLookUp: "Ngước mặt lên",
    faceGestureLookDown: "Cúi mặt XUỐNG", faceInstructLookDown: "Cúi mặt xuống",
    faceGestureSmile: "Mỉm CƯỜI", faceInstructSmile: "Mỉm cười tự nhiên", faceGestureComplete: "Hoàn tất",
    faceTitle: "Xác thực khuôn mặt", facePermissionDenied: "Quyền truy cập camera bị từ chối. Vui lòng cấp quyền camera trong cài đặt trình duyệt.",
    faceNoCamera: "Không tìm thấy camera. Vui lòng kiểm tra thiết bị.", faceCameraBusy: "Camera đang được sử dụng bởi ứng dụng khác. Vui lòng đóng ứng dụng đó.",
    faceCameraError: "Lỗi camera: {msg}", faceGenericError: "Lỗi: {msg}", faceCantOpenCamera: "Không thể mở camera",
    faceStreamUnavailable: "Camera stream không khả dụng. Vui lòng thử lại.", faceCantRecord: "Không thể bắt đầu quay video",
    facePermissionTitle: "Cấp quyền camera", facePermissionDesc: "Vui lòng cấp quyền camera trong cài đặt trình duyệt, sau đó thử lại.",
    faceScanProgress: "Tiến độ quét", faceCancel: "Hủy", faceRetry: "Thử lại", faceStartScan: "Bắt đầu quét", faceRecording: "Đang quay...",
    createOptInheritanceContractLabel: "Thừa kế có hợp đồng", createOptInheritanceContractDesc: "Hồ sơ thừa kế có hợp đồng.",
    createOptInheritanceNoContractLabel: "Thừa kế không hợp đồng", createOptInheritanceNoContractDesc: "Hồ sơ thừa kế không có hợp đồng.",
    createOptGiftContractLabel: "Tặng cho có hợp đồng", createOptGiftContractDesc: "Hồ sơ tặng cho có hợp đồng.",
    createOptGiftNoContractLabel: "Tặng cho không hợp đồng", createOptGiftNoContractDesc: "Hồ sơ tặng cho không có hợp đồng.",
    fieldFullName: "Họ và tên", fieldPhone: "Số điện thoại", fieldEmail: "Gmail / Email liên hệ",
    fieldEmailPlaceholder: "Nhập địa chỉ Gmail...", fieldEmailInvalid: "Địa chỉ email không hợp lệ.",
    fieldAddress: "Địa chỉ", fieldPiAccount: "Tài khoản Pi", fieldPiWallet: "Địa chỉ ví Pi",
    feeInvalidAmount: "Tính phí không hợp lệ. Vui lòng nhập Số lượng Pi là một số lớn hơn 0.",
    feeEstimateTitle: "Tạm tính phí dịch vụ", feeProcessing: "Phí xử lý hồ sơ",
    feeMaintenance: "Phí duy trì & bảo tồn tài sản (20%)", feeTransfer: "Phí chuyển giao người thụ hưởng (2%)",
    feeTotalEstimate: "Tổng phí tạm tính", feeNetAmount: "Số Pi người thụ hưởng nhận được",
    feeDisclaimer: "* Đây là số liệu tạm tính để tham khảo, có thể thay đổi tại thời điểm xử lý hồ sơ thực tế.",
    sigDrawInstructions: "Vẽ chữ ký bằng ngón tay, bút cảm ứng hoặc chuột.", sigClearButton: "Xóa ký lại",
    sigCanvasAriaLabel: "Khung ký {label}", sigRelativeNamesPlaceholder: "Chạm vào ô để nhập họ tên\nMỗi người một dòng",
    sigRelativeNamesAriaLabel: "Danh sách họ và tên thân nhân, mỗi người một dòng",
    sigAddPersonButton: "Chạm để xuống dòng ghi người tiếp theo",
    sigBeneficiaryNamePlaceholder: "Nhập họ và tên người thụ hưởng",
    docErrUnsupportedFormat: "Định dạng ảnh không được hỗ trợ, vui lòng chọn ảnh JPG/PNG/WEBP.",
    docErrTooLarge: "Ảnh quá lớn (tối đa 25MB), vui lòng chọn ảnh khác hoặc chụp lại.",
    docErrNetwork: "Không thể tải ảnh lên, vui lòng kiểm tra kết nối mạng và thử lại.",
    docErrUploadFailedGeneric: "Tải ảnh lên thất bại, vui lòng thử lại.",
    docErrSingleFail: "Không thể xử lý 1 ảnh, vui lòng chọn ảnh khác.",
    docErrMultiFail: "Không thể xử lý {n} ảnh, vui lòng chọn ảnh khác cho các ảnh đó.",
    docErrGenericSelect: "Không thể xử lý ảnh này, vui lòng chọn ảnh khác.",
    attachTitle: "Tài liệu đính kèm", attachDesc: "Ảnh được lưu trữ riêng ở độ phân giải đầy đủ và hiển thị 100% cho Admin đối soát.",
    attachProcessing: "Đang xử lý ảnh, vui lòng chờ…", attachCccdLabel: "CCCD / Hộ chiếu (2 mặt)",
    attachFront: "Mặt trước", attachBack: "Mặt sau", attachErrorReload: "Ảnh lỗi, vui lòng tải lại",
    attachDeletePhoto: "Xóa ảnh", attachCaptureFront: "Chụp mặt trước", attachCaptureBack: "Chụp mặt sau",
    attachSidesUploaded: "{n}/2 mặt đã tải", attachPhotoN: "Ảnh {n}", attachPhotosCount: "{n}/{cap} ảnh",
    docLabelBirthCert: "Giấy khai sinh", docLabelDeathCert: "Giấy chứng tử",
    docLabelRedContract: "Hợp đồng có dấu đỏ", docLabelPersonalCert: "Giấy tờ thân nhân",
    viewerZoomIn: "+", viewerZoomOut: "−", viewerRotate: "Xoay", viewerReset: "Đặt lại", viewerClose: "Đóng",
    viewerCantDisplay: "Không thể hiển thị ảnh này (tệp bị lỗi).",
    viewerCantDisplayHint: "Vui lòng đóng và tải lại ảnh khác cho ô này.",
    createSubmittedToast: "Đã gửi hồ sơ đi kiểm duyệt.",
  createDraftRestoredToast: "Đã khôi phục hồ sơ đang soạn dở của bạn.",
    createHeaderTitle: "Nhập hồ sơ", createHeaderDesc: "Chọn hoặc chụp ảnh tài liệu, sau đó gửi kiểm duyệt.",
    createStartTitle: "Tạo hồ sơ", createStartDesc: "Chọn một loại hồ sơ để bắt đầu nhập thông tin.", createStartButton: "Bắt đầu",
    createContinueButton: "Tiếp tục", createBackButton: "Quay về",
    createHeirTitleGift: "Phần 1: Thông tin người tặng", createHeirTitleInherit: "Phần 1: Thông tin người thừa kế",
    createHeirDescGift: "Nhập thông tin người tặng cho.", createHeirDescInherit: "Nhập thông tin người thừa kế.",
    createBeneficiaryTitleGift: "Phần 2: Thông tin người được tặng", createBeneficiaryTitleInherit: "Phần 2: Thông tin người thụ hưởng",
    createBeneficiaryDescGift: "Nhập thông tin người sẽ nhận tài sản được tặng cho.",
    createBeneficiaryDescInherit: "Nhập thông tin người sẽ nhận tài sản thừa kế.",
    createPiAmountLabelGift: "Số lượng Pi muốn tặng", createPiAmountLabelInherit: "Số lượng Pi muốn thừa kế",
    createPiAmountPlaceholder: "Nhập số lượng Pi...",
    createFaceVerifyTitle: "Xác thực khuôn mặt", createFaceVerifyDesc: "Quét video khuôn mặt để xác thực danh tính.",
    createFaceVerifiedDone: "Đã hoàn tất xác thực khuôn mặt", createFaceNotVerified: "Chưa quét khuôn mặt",
    createRescanButton: "Quét lại", createStartScanButton: "Bắt đầu quét khuôn mặt",
    createSigSectionTitle: "Chữ ký điện tử",
    createSigSectionDesc: "Hai chữ ký được chuyển thành ảnh PNG và đính kèm cùng hồ sơ để kiểm duyệt.",
    createSigPart1LabelGift: "Phần 1: Người được tặng ký", createSigPart1LabelInherit: "Phần 1: Người thụ hưởng ký",
    createSigPart1NameLabelGift: "Họ và tên Người Được Tặng", createSigPart1NameLabelInherit: "Họ và tên Người Thụ Hưởng",
    createSigPart2Label: "Phần 2: Thân nhân ký", createSigPart2NameLabel: "Họ và tên Thân Nhân",
    createSubmitButton: "Gửi kiểm duyệt", createSubmittingButton: "Đang gửi...",
    createSignaturesTitle: "Phần 3: Chữ ký điện tử", createSignaturesDesc: "Ký vào các khung chữ ký để hoàn tất hồ sơ.",
    createFaceVerifiedBadge: "✓ Xác thực khuôn mặt",
    createSubmittedTitle: "Đã gửi hồ sơ đi kiểm duyệt",
    createSubmittedDesc: "Hồ sơ của bạn đã được gửi và đang chờ Admin kiểm duyệt. Bạn sẽ nhận được thông báo khi có kết quả.",
    createBackHomeButton: "Về màn hình chính",
    backToPreviousScreen: "Quay về màn hình trước", backButtonShort: "Quay về",
    adminAccessTitle: "Khu vực quản trị", adminAccessDesc: "Chỉ quản trị viên mới được truy cập.",
    adminPasswordLabel: "Mật khẩu quản trị", adminPasswordWrong: "Mật khẩu không đúng.",
    adminLoginButton: "Đăng nhập quản trị", preparingAppLabel: "Đang chuẩn bị PiLegacy…",
  },
  en: {
    home: "Home", account: "Account", create: "Submit profile", admin: "Admin",
    greeting: "Hello", heroBadge: "Digital will on Pi Network",
    tagline: "Digital wills & Pi asset inheritance",
    heroText: "Designate beneficiaries for your Pi assets through an Inheritance or Gift profile, protected by face verification and liveness checks.",
    inheritance: "Inheritance", inheritanceDesc: "Transfer Pi assets to a designated beneficiary.",
    gift: "Gift", giftDesc: "Give Pi assets to someone you trust.",
    how: "How it works", face: "Face verification", faceDesc: "Scan your face to confirm ownership during important actions.",
    countdown: "30-day countdown", countdownDesc: "Liveness proof, reset whenever you check in.",
    transfer: "Automatic transfer", transferDesc: "After 30 days without a check-in, Pi is transferred to the beneficiary.",
    ai: "Official AI assistant of", language: "Language", vietnamese: "Tiếng Việt", english: "English",
    welcomeUser: "Welcome", welcomeGuest: "Welcome to PiLegacy", aiTagline: "PiLegacy's official AI assistant is always here to help you.", appSubtitle: "PiLegacy - Digital legacy for the next generation",
    settings: "Settings", languageSection: "Display language",
    accountHello: "Hello", accountVerified: "Verified", accountPending: "Pending verification", accountUnverified: "Not verified", accountNoProfile: "No profile submitted",
    changeLogo: "Change logo", userInfo: "User information", termsPrivacy: "Privacy Policy & Terms of Service", myProfile: "My profile", notifications: "Notifications", guide: "Inheritance & Gifting guide", logout: "Log out",
    contactSupport: "Contact & Support",
    contactSupportDesc: "Need help with a Pi transfer, your profile, or want to file a complaint/appeal? Reach PiLegacy's Admin through the official email below or send feedback right here.",
    contactSupportEmailLabel: "Official support email",
    contactCopyEmail: "Copy email", contactEmailCopied: "Support email copied.",
    contactSubjectLabel: "Subject", contactSubjectTransfer: "Pi transfer support request", contactSubjectAppeal: "Appeal", contactSubjectOther: "Other",
    contactMessageLabel: "Message", contactMessagePh: "Describe the issue, your profile name, when it happened...",
    contactSendEmailBtn: "Send Support Email", contactOpenMailNote: "This opens your device's Email/Gmail app with the message pre-filled.",
  contactSocialTitle: "Official Social Channels", contactSocialDesc: "Follow PiLegacy for news updates and faster support.",
    contactMessageRequired: "Please enter a message before sending.",
    noNotifications: "No new notifications yet.", noProfileSent: "No profile has been submitted yet.",
    submitProfile: "Submit profile", aiAssistant: "AI Assistant", admin: "Admin",
    back: "Back", cancel: "Cancel", confirm: "Confirm", save: "Save", close: "Close", continueBtn: "Continue", send: "Send", retry: "Retry",

    // Dashboard
    dashboard: "Dashboard", dashNoProfile: "No profile yet", dashCancelled: "Profile cancelled",
    dashNoProfileDesc: "Create an inheritance or gift profile to start the proof-of-life cycle.",
    dashCreateProfile: "Create profile", dashPendingActivation: "Awaiting transfer activation", dashActive: "Active",
    dashCountdown: "{n}-day countdown", dashExpired: "Time expired",
    dashExpiredDesc: "The transfer process was automatically triggered because there was no check-in within {n} days. Pi will be transferred to the designated beneficiary once an administrator confirms the final step.",
    dashTriggeredAt: "Triggered at", dashDay: "Days", dashHour: "Hours", dashMinute: "Minutes", dashSecond: "Seconds",
    dashRemaining: "Remaining in the current cycle. Check in to reset to {n} days.",
    dashCheckInNow: "Check in now", dashCheckingIn: "Checking in...",
    dashWillStart: "The countdown will start once your profile is approved.",
    dashLastCheckIn: "Last check-in",
    dashProofNote: "This is a \"proof of life\" mechanism — if {n} days pass without any check-in, the system will automatically trigger the inheritance process.",
    dashStatus: "Status", dashRejectReason: "Rejection reason", dashSubmittedAt: "Submitted at", dashApprovedAt: "Approved at",
    dashBeneficiary: "Designated beneficiary", dashFullName: "Full name", dashDonorPhone: "Donor's phone", dashDonorGmail: "Donor's Gmail",
    dashResidence: "Residence", dashPiAccount: "Pi account", dashPiWallet: "Pi wallet", dashCccd: "ID card", dashKin: "Relatives",
    dashCancelProfile: "Cancel profile", dashCancelConfirmTitle: "Cancel this profile?",
    dashCancelConfirmMsg: "The profile will be marked as cancelled and will no longer be reviewed. You can create a new profile afterward.",
    dashCancelledToast: "Profile cancelled", dashWaitingTransfer: "Awaiting transfer",

    // Chat screen
    chatTitle: "AI Assistant", chatInputLabel: "Type your question", chatPlaceholder: "Type your question...",
    chatWelcome: "Hello, I'm PiLegacy's AI Assistant. I can:\n\n• Explain inheritance and gifting regulations in simple language\n• Guide you step by step through using the app\n• Check the ID/document images you upload — read the information, compare it, and look for signs of forgery\n\nAsk me anything, or tap the camera icon to send a document photo for checking.",
    chatComposing: "Composing a reply...", chatAnalyzing: "Reading and checking the document image...",
    chatPickImageWarn: "Please choose an image file (JPG/PNG).", chatImageTooLarge: "The image is too large (max 15MB), please choose another one.",
    chatCantReadImage: "This image couldn't be read, please try another one.", chatCheckImageRequest: "Please check this document image for me.",
    chatCantAnalyze: "Unable to analyze the image right now. Please try again later.",
    chatSelectedImage: "Selected image", chatSelectedImageDesc: "The AI will read the information and check this image for signs of editing/forgery.",
    chatHideCompare: "Hide comparison fields", chatShowCompare: "Compare with your entered information (optional)",
    chatCancelImage: "Remove image", chatEnteredFullName: "Full name entered in your profile", chatEnteredDob: "Date of birth entered", chatEnteredId: "ID number entered",
    chatSendForCheck: "Send image for AI check", chatChecking: "Checking...",
    chatAttachImage: "Attach a document image for AI to check", chatVoiceHintBtn: "Use your phone keyboard's microphone to speak",
    chatVoiceHint: "To speak instead of typing: tap the input field below, then tap the microphone icon on your phone's keyboard (usually near the space bar) to speak your question — the text will automatically appear in the input field.",
    chatSendQuestion: "Send question", chatSentImageAlt: "Document image sent for checking", chatPendingImageAlt: "Document image to be sent",
    chatResult: "AI check result", chatRiskLow: "Low risk", chatRiskMedium: "Medium risk", chatRiskHigh: "High risk",
    chatBlurWarn: "The image is too blurry or dark; the AI could not read all the information. Please retake a clearer photo.",
    chatReadInfo: "Information read by AI", chatUnknownDocType: "unknown document type",
    chatReadName: "Full name", chatReadDob: "Date of birth", chatReadId: "ID number", chatReadAddress: "Address",
    chatCompareInfo: "Comparison with the information you entered", chatMatch: "Match", chatMismatch: "Mismatch", chatUnknown: "Unknown",
    chatFaceMatch: "Face comparison", chatFraudSignals: "Suspicious signals", chatNoFraud: "No clear signs of editing/forgery detected.",
    chatDisclaimer: "* This is an automated AI screening result for reference only, and does not replace a review by an administrator or notary.",

    // Shared feedback (toasts, dialogs, loading)
    loading: "Loading…", savingNotice: "Saving — your data is still safe.", closeLabel: "Close",

    // Error monitor
    appError: "PiLegacy app error", reloadApp: "Reload app",

    // Account screen — user info / identity block
    piAccountName: "Pi account name", piConnectionStatus: "Pi connection status", piConnected: "Connected", piNotConnected: "Not connected",
    profileFullName: "Full name", profileCccd: "ID card", profileGmail: "Gmail", profileType: "Profile type", profileSentAt: "Submitted on", profileStatus: "Status",
    logoutConfirmTitle: "Log out?", logoutConfirmMsg: "You'll need to sign in again with your Pi account to keep using the app.",
    acctPiUsername: "Pi account name", acctNotConnected: "Not connected", acctConnectionStatus: "Pi connection status", acctConnected: "Connected",
    acctOwnerFallback: "Pi account holder",
    acctProfileGmail: "Gmail", acctProfileType: "Profile type", acctProfileSubmitted: "Submitted on",
    kycUploadedSuffix: "Uploaded", kycReselect: "Reselect", kycDeleteBtn: "Delete", kycProcessingImage: "Processing image...",

    // Identity verification (KYC)
    kycTitle: "Identity verification (KYC)", kycStatusLine: "Status", kycVerifiedNote: "Your identity has been verified.",
    kycPendingNote: "Your profile is awaiting review.", kycRejectedFallback: "Your profile was rejected, please resubmit.",
    kycNoneNote: "You haven't submitted an identity verification profile yet.", kycResubmit: "Resubmit", kycStart: "Start",
    kycStepTitle: "Identity verification · Step {n}/3", kycCantReadImage: "This image couldn't be read, please try again.",
    kycFullName: "Full name", kycFullNamePh: "John Doe", kycDob: "Date of birth", kycCountry: "Country", kycCountryPh: "United States",
    kycAddress: "Detailed address", kycAddressPh: "Street number, street, ward/city, province", kycDocType: "Document type",
    kycDocNumber: "Document number", kycDocNumberPh: "ID / Passport number", kycDocExpiry: "Document expiry date",
    kycFrontCapture: "📷 Take a photo of the front side", kycBackCapture: "📷 Take a photo of the back side", kycSelfieCapture: "📷 Take a selfie holding the document",
    kycBeforeSubmitNote: "Before you submit", kycBeforeSubmitDesc: "Photos must be clear, not glared, not obstructed, and show your face clearly. Only valid ID cards, driver's licenses, or passports are accepted.",
    kycSubmit: "Submit for verification",

    // Admin screen
    adminBackLabel: "Go back to the previous screen", adminBack: "Back", adminBadge: "Admin dashboard", adminHeading: "Review profiles",
    adminSubheading: "Review, approve, or reject submitted profiles.", adminTabProfiles: "Profiles", adminTabApproved: "Approved",
    adminTabTransfers: "Transfers", adminTabKyc: "KYC",
    adminKycNoneTitle: "No KYC profiles awaiting review", adminKycNoneDesc: "User identity verification submissions will appear here.",
    adminUserFallback: "User", adminDob: "Date of birth", adminCountry: "Country", adminAddress: "Address", adminDocType: "Document type",
    adminDocNumber: "Document number", adminDocExpiry: "Expiry date", adminSentAt: "Submitted at", adminRejectReason: "Rejection reason",
    adminFront: "Front", adminBack: "Back", adminSelfie: "Selfie", adminReject: "Reject", adminApprove: "Approve",
    adminKycApprovedToast: "Identity verification approved", adminKycRejectedToast: "KYC profile rejected",
    adminRejectReasonPh: "Rejection reason (optional)", adminConfirmReject: "Confirm rejection",
    adminEmptyPendingTitle: "No profiles awaiting review", adminEmptyTransfersTitle: "No profiles need a transfer",
    adminEmptyApprovedTitle: "No profiles approved yet",
    adminEmptyPendingDesc: "Profiles submitted by users will automatically appear here.",
    adminEmptyTransfersDesc: "A profile will appear here as soon as 30 days pass without check-in and the system automatically triggers the transfer process.",
    adminEmptyApprovedDesc: "Successfully approved profiles are stored here permanently.",
    adminGoBack: "Go back", adminResetImageAria: "Reset image", adminReset: "Reset",
    adminEnlargedImageAlt: "Enlarged document photo",
    adminCantLoadImage: "Could not load image",
    adminPhotoLostNote:
      "{saved} photo(s) were recorded at submission time but only {current} remain in storage now — the photo was lost on save, not a display bug. Please resubmit the profile.",
    adminIdCardFront: "ID Card / Passport — Front", adminIdCardFrontMissing: "Front photo not uploaded yet",
    adminIdCardBack: "ID Card / Passport — Back", adminIdCardBackMissing: "Back photo not uploaded yet",
    adminFaceScanPhoto: "Face scan photo", adminFaceNotVerified2: "Face not verified yet",
    adminFingerprintPhoto: "Fingerprint photo (2 index fingers)",
    adminFingerprintRemoved: "The fingerprint scan feature was removed as requested — this photo is not collected",
    adminDigitalSignature: "Digital signature", adminRelativeFallback: "Relative", adminNotSigned: "Not signed yet",
    adminAttachmentsCount: "Attached documents ({n} photos · {s} sections)",
    adminOpenEnlarged: "Open enlarged", adminNoPhotoYet: "No photo yet",
    adminPendingNoneTitle: "No profiles awaiting review", adminTransfersNoneTitle: "No profiles need a transfer", adminApprovedNoneTitle: "No profiles approved yet",
    adminPendingNoneDesc: "Profiles submitted by users will automatically appear here.",
    adminTransfersNoneDesc: "A profile will appear here as soon as 30 days pass without a check-in and the system automatically triggers the transfer process.",
    adminApprovedNoneDesc: "Successfully approved profiles are permanently archived here.",
    adminBeneficiaryFallback: "Beneficiary", adminDonorName: "Donor's name", adminDonorPhone: "Donor's phone",
    adminDonorPi: "Donor's Pi account", adminDonorWallet: "Donor's Pi wallet address", adminDonorGmail: "Donor's Gmail",
    adminResidence: "Residence", adminRecipientPi: "Recipient's Pi account", adminRecipientWallet: "Recipient's Pi wallet address",
    adminPiGiftAmount: "Amount of Pi to gift", adminPiInheritAmount: "Amount of Pi to inherit",
    adminFaceVerify: "Face verification", adminFaceVerified: "Verified", adminFaceNotVerified: "Not yet",
    adminContactEmail: "Contact email", adminApprovedAt: "Approved at", adminKinCount: "Relatives ({n})",
    adminApprovedNotice: "This profile has been approved and permanently archived.",
    adminExpiredNotice: "30 days passed without a check-in — triggered at {t}.",
    adminTransferInfoTitle: "Pi transfer information", adminTransferBeneficiary: "Beneficiary",
    adminTransferPiGift: "Amount of Pi to gift", adminTransferPiInherit: "Amount of Pi to inherit",
    adminTransferCompletedNotice: "Transfer completed at {t}.", adminApproveAndTransfer: "Approve & complete transfer",
    adminDeleteConfirmTitle: "Delete profile?", adminDeleteConfirmMsg: "The profile and its attached documents will be permanently deleted from the system.",
    adminDeleteConfirmBtn: "Delete", adminTransferConfirmTitle: "Confirm the Pi transfer?",
    adminTransferConfirmMsg: "Only confirm after you have personally completed the Pi transfer to the beneficiary at the recorded wallet address. This action cannot be undone.",
    adminTransferConfirmBtn: "Confirm transfer completed", adminDeleteProfileBtn: "Delete profile from the system",
    adminApprovedToast: "Profile approved", adminRejectedToast: "Profile rejected", adminTransferApprovedToast: "Transfer confirmed as completed",
    adminDeletedToast: "Profile deleted", adminAttachmentsTitle: "Attached documents ({n} photos · {m} items)",
    adminIdFront: "ID card / Passport — Front side", adminIdBack: "ID card / Passport — Back side",
    adminFaceScanLabel: "Face scan photo", adminFingerprintLabel: "Two index finger fingerprint photo",
    adminFingerprintRemovedNote: "Fingerprint scanning has been removed per request — this photo is not collected",
    adminSignatureLabel: "Digital signature", adminBeneficiaryRoleFallback: "Beneficiary", adminRelativeRoleFallback: "Relative",
    adminNotSignedYet: "Not signed yet", adminNoPhotoYet: "No photo yet", adminMissingFrontNote: "Front photo not uploaded yet",
    adminMissingBackNote: "Back photo not uploaded yet", adminFaceNotVerifiedNote: "Face not verified yet",
    adminMismatchNote: "{saved} photos were recorded at submission but only {current} remain in storage now — the photos were lost when saving, not a display error. Please resubmit a new profile.",
    adminZoomOut: "Zoom out", adminZoomIn: "Zoom in", adminRotate: "Rotate", adminRotateAria: "Rotate image",
    adminResetView: "Reset", adminResetAria: "Reset image", adminCloseViewer: "Close", adminZoomedAlt: "Zoomed document photo",
    adminCantLoadImage: "Couldn't load image", adminOpenLarger: "Open {label} {n} larger", adminIdCardLabel: "ID card",
    adminViewOriginal: "View Full Size", adminViewOriginalAria: "Open the uncompressed original image in a new tab",
    
    // Create screen
    createOptInheritContract: "Inheritance with contract", createOptInheritContractDesc: "Inheritance profile with a contract.",
    createOptInheritNoContract: "Inheritance without contract", createOptInheritNoContractDesc: "Inheritance profile without a contract.",
    createOptGiftContract: "Gift with contract", createOptGiftContractDesc: "Gift profile with a contract.",
    createOptGiftNoContract: "Gift without contract", createOptGiftNoContractDesc: "Gift profile without a contract.",
    personName: "Full name", personPhone: "Phone number", personEmail: "Gmail / Contact email", personEmailPh: "Enter a Gmail address...",
    personEmailInvalid: "Invalid email address.", personAddress: "Address", personPiAccount: "Pi account", personWallet: "Pi wallet address",
    feeInvalid: "Invalid fee calculation. Please enter a Pi amount greater than 0.", feeEstimateTitle: "Estimated service fees",
    feeProcessing: "Processing fee", feeMaintenance: "Asset maintenance & preservation fee (20%)", feeTransfer: "Beneficiary transfer fee (2%)",
    feeTotal: "Estimated total fee", feeNetAmount: "Amount the beneficiary will receive", feeEstimateNote: "* This is an estimate for reference only and may change when the profile is actually processed.",
    sigDrawHint: "Draw your signature with your finger, a stylus, or your mouse.", sigClear: "Clear and sign again",
    sigKinPlaceholder: "Tap this field to enter names\nOne person per line", sigKinAria: "List of relatives' full names, one per line",
    sigKinNextLine: "Tap to go to a new line for the next person", sigBeneficiaryPh: "Enter the beneficiary's full name",
    docUnsupportedFormat: "Unsupported image format, please choose a JPG/PNG/WEBP image.", docTooLarge: "The image is too large (max 25MB), please choose another or retake the photo.",
    docNetworkError: "Couldn't upload the image, please check your network connection and try again.", docUploadFailed: "Image upload failed, please try again.",
    docOneFailed: "Couldn't process 1 image, please choose a different one.", docManyFailed: "Couldn't process {n} images, please choose different ones for those.",

    // Face verification
    faceGestureTurnRight: "Turn your face RIGHT", faceInstructTurnRight: "Turn your head to the right",
    faceGestureTurnLeft: "Turn your face LEFT", faceInstructTurnLeft: "Turn your head to the left",
    faceGestureLookUp: "Look UP", faceInstructLookUp: "Tilt your face up",
    faceGestureLookDown: "Look DOWN", faceInstructLookDown: "Tilt your face down",
    faceGestureSmile: "SMILE", faceInstructSmile: "Smile naturally", faceGestureComplete: "Done",
    faceTitle: "Face verification", facePermissionDenied: "Camera access was denied. Please allow camera access in your browser settings.",
    faceNoCamera: "No camera found. Please check your device.", faceCameraBusy: "The camera is being used by another app. Please close that app.",
    faceCameraError: "Camera error: {msg}", faceGenericError: "Error: {msg}", faceCantOpenCamera: "Couldn't open the camera",
    faceStreamUnavailable: "Camera stream unavailable. Please try again.", faceCantRecord: "Couldn't start recording",
    facePermissionTitle: "Grant camera access", facePermissionDesc: "Please allow camera access in your browser settings, then try again.",
    faceScanProgress: "Scan progress", faceCancel: "Cancel", faceRetry: "Retry", faceStartScan: "Start scan", faceRecording: "Recording...",
    createOptInheritanceContractLabel: "Inheritance with contract", createOptInheritanceContractDesc: "Inheritance profile with a contract.",
    createOptInheritanceNoContractLabel: "Inheritance without contract", createOptInheritanceNoContractDesc: "Inheritance profile without a contract.",
    createOptGiftContractLabel: "Gift with contract", createOptGiftContractDesc: "Gift profile with a contract.",
    createOptGiftNoContractLabel: "Gift without contract", createOptGiftNoContractDesc: "Gift profile without a contract.",
    fieldFullName: "Full name", fieldPhone: "Phone number", fieldEmail: "Gmail / Contact email",
    fieldEmailPlaceholder: "Enter your Gmail address...", fieldEmailInvalid: "Invalid email address.",
    fieldAddress: "Address", fieldPiAccount: "Pi account", fieldPiWallet: "Pi wallet address",
    feeInvalidAmount: "Invalid fee estimate. Please enter a Pi amount greater than 0.",
    feeEstimateTitle: "Estimated service fee", feeProcessing: "Profile processing fee",
    feeMaintenance: "Asset maintenance & preservation fee (20%)", feeTransfer: "Beneficiary transfer fee (2%)",
    feeTotalEstimate: "Estimated total fee", feeNetAmount: "Pi the beneficiary will receive",
    feeDisclaimer: "* This is an estimate for reference only; it may change when the profile is actually processed.",
    sigDrawInstructions: "Draw your signature with your finger, a stylus, or a mouse.", sigClearButton: "Clear & sign again",
    sigCanvasAriaLabel: "Signature pad {label}", sigRelativeNamesPlaceholder: "Tap this field to enter names\nOne person per line",
    sigRelativeNamesAriaLabel: "List of relatives' full names, one per line",
    sigAddPersonButton: "Tap to add a new line for the next person",
    sigBeneficiaryNamePlaceholder: "Enter the beneficiary's full name",
    docErrUnsupportedFormat: "Unsupported image format, please choose a JPG/PNG/WEBP image.",
    docErrTooLarge: "Image too large (max 25MB), please choose another image or retake the photo.",
    docErrNetwork: "Could not upload the image, please check your network connection and try again.",
    docErrUploadFailedGeneric: "Image upload failed, please try again.",
    docErrSingleFail: "Could not process 1 image, please choose another one.",
    docErrMultiFail: "Could not process {n} images, please choose different ones for those.",
    docErrGenericSelect: "Could not process this image, please choose another one.",
    attachTitle: "Attached documents", attachDesc: "Photos are stored separately at full resolution and shown at 100% for the admin's review.",
    attachProcessing: "Processing image, please wait…", attachCccdLabel: "ID Card / Passport (both sides)",
    attachFront: "Front side", attachBack: "Back side", attachErrorReload: "Image failed, please reload it",
    attachDeletePhoto: "Delete photo", attachCaptureFront: "Capture front side", attachCaptureBack: "Capture back side",
    attachSidesUploaded: "{n}/2 sides uploaded", attachPhotoN: "Photo {n}", attachPhotosCount: "{n}/{cap} photos",
    docLabelBirthCert: "Birth certificate", docLabelDeathCert: "Death certificate",
    docLabelRedContract: "Red-stamped contract", docLabelPersonalCert: "Relative's documents",
    viewerZoomIn: "+", viewerZoomOut: "−", viewerRotate: "Rotate", viewerReset: "Reset", viewerClose: "Close",
    viewerCantDisplay: "This image cannot be displayed (the file is corrupted).",
    viewerCantDisplayHint: "Please close and upload a different image for this slot.",
    createSubmittedToast: "Your profile has been sent for review.",
  createDraftRestoredToast: "Your in-progress draft has been restored.",
    createHeaderTitle: "Submit profile", createHeaderDesc: "Choose or capture document photos, then submit for review.",
    createStartTitle: "Create a profile", createStartDesc: "Choose a profile type to start entering information.", createStartButton: "Start",
    createContinueButton: "Continue", createBackButton: "Back",
    createHeirTitleGift: "Part 1: Donor information", createHeirTitleInherit: "Part 1: Testator information",
    createHeirDescGift: "Enter the donor's information.", createHeirDescInherit: "Enter the testator's information.",
    createBeneficiaryTitleGift: "Part 2: Recipient information", createBeneficiaryTitleInherit: "Part 2: Beneficiary information",
    createBeneficiaryDescGift: "Enter the information of who will receive the gifted asset.",
    createBeneficiaryDescInherit: "Enter the information of who will receive the inherited asset.",
    createPiAmountLabelGift: "Amount of Pi to gift", createPiAmountLabelInherit: "Amount of Pi to leave as inheritance",
    createPiAmountPlaceholder: "Enter Pi amount...",
    createFaceVerifyTitle: "Face verification", createFaceVerifyDesc: "Scan a face video to verify identity.",
    createFaceVerifiedDone: "Face verification complete", createFaceNotVerified: "Face not scanned yet",
    createRescanButton: "Rescan", createStartScanButton: "Start face scan",
    createSigSectionTitle: "Digital signature",
    createSigSectionDesc: "Both signatures are converted into PNG images and attached to the profile for review.",
    createSigPart1LabelGift: "Part 1: Recipient signs", createSigPart1LabelInherit: "Part 1: Beneficiary signs",
    createSigPart1NameLabelGift: "Recipient's full name", createSigPart1NameLabelInherit: "Beneficiary's full name",
    createSigPart2Label: "Part 2: Relative signs", createSigPart2NameLabel: "Relative's full name",
    createSubmitButton: "Submit for review", createSubmittingButton: "Submitting...",
    createSignaturesTitle: "Part 3: Digital signature", createSignaturesDesc: "Sign in the signature boxes to complete the profile.",
    createFaceVerifiedBadge: "✓ Face verification",
    createSubmittedTitle: "Profile sent for review",
    createSubmittedDesc: "Your profile has been submitted and is awaiting admin review. You will be notified of the result.",
    createBackHomeButton: "Back to home",
    backToPreviousScreen: "Back to previous screen", backButtonShort: "Back",
    adminAccessTitle: "Admin area", adminAccessDesc: "Only administrators may access this area.",
    adminPasswordLabel: "Admin password", adminPasswordWrong: "Incorrect password.",
    adminLoginButton: "Admin login", preparingAppLabel: "Preparing PiLegacy\u2026",
  },
} as const;

// Lớp bảo vệ an toàn: nếu một màn hình truy cập một khóa dịch (translation key) chưa được
// thêm cho ngôn ngữ đang chọn (ví dụ thiếu bản tiếng Anh của một chuỗi mới), Proxy này sẽ tự
// động trả về bản Tiếng Việt tương ứng thay vì trả "undefined" — tránh làm vỡ giao diện hoặc
// gây lỗi khi mã khác (ví dụ fillTemplate) gọi .replaceAll trên giá trị bị thiếu.
function withSafeFallback(language: Language): typeof rawTranslations.vi {
  const target = rawTranslations[language] as Record<string, unknown>;
  const fallback = rawTranslations.vi as Record<string, unknown>;
  if (language === "vi") return target as typeof rawTranslations.vi;
  return new Proxy(target, {
    get(obj, prop: string | symbol) {
      const value = obj[prop as string];
      if (value !== undefined) return value;
      const fallbackValue = fallback[prop as string];
      return fallbackValue !== undefined ? fallbackValue : prop;
    },
  }) as typeof rawTranslations.vi;
}

export const translations: Record<Language, typeof rawTranslations.vi> = {
  vi: rawTranslations.vi,
  en: withSafeFallback("en"),
};

export type GuideContent = {
  title: string;
  quickGuideTitle: string;
  quickGuideSteps: string[];
  part1Title: string;
  contract1Title: string;
  contract1Steps: string[];
  noContract1Title: string;
  noContract1Steps: string[];
  noContract1RelTitle: string;
  noContract1RelList: string[];
  noContract1Steps2: string[];
  part2Title: string;
  gift1Title: string;
  gift1Steps: string[];
  gift2Title: string;
  gift2Step1: string;
  gift2RelTitle: string;
  gift2RelList: string[];
  gift2Steps2: string[];
  noticeTitle: string;
  lockTitle: string;
  lockDesc: string;
  feeTitle: string;
  feeList: string[];
  legalNotesExtra: string[];
  disclaimerTitle: string;
  disclaimerDesc: string;
  multilangTitle: string;
  multilangDesc: string;
};

export const GUIDE_CONTENT: Record<Language, GuideContent> = {
  vi: {
    title: "Quy trình Thừa kế & Tặng cho tài sản Pi",
    quickGuideTitle: "Hướng dẫn quy trình Thừa kế & Tặng cho",
    quickGuideSteps: [
      "Thiết lập Người thụ hưởng: Vào mục Hồ sơ → chọn Thừa kế hoặc Tặng cho → nhập đầy đủ thông tin Người thụ hưởng (họ tên, CCCD, địa chỉ ví Pi).",
      "Điểm danh xác nhận còn sống (Check-in 30 ngày): Vào trang Tổng quan và nhấn nút Điểm danh ngay theo định kỳ. Nếu quá 30 ngày không điểm danh, hệ thống sẽ tự động kích hoạt quy trình chuyển giao tài sản cho Người thụ hưởng.",
      "Tải lên giấy tờ xác minh: Tải ảnh CCCD/Hộ chiếu, hợp đồng/di chúc (nếu có) và các giấy tờ chứng minh quan hệ thân nhân theo hướng dẫn chi tiết bên dưới.",
      "Thực thi chuyển giao tài sản: Sau khi hồ sơ được duyệt và hết thời gian niêm yết 30 ngày không có tranh chấp, Người thụ hưởng xác thực khuôn mặt & ký số để nhận tài sản Pi.",
    ],
    part1Title: "Phần 1: Quy trình Thừa kế (Inheritance)",
    contract1Title: "1. Thừa kế CÓ HỢP ĐỒNG (Di chúc / Văn bản thừa kế hợp pháp)",
    contract1Steps: [
      "Nhập đầy đủ thông tin Người thừa kế (Người để lại tài sản) & Người thụ hưởng (Người nhận).",
      "Tải lên ảnh Hợp đồng/Di chúc có dấu đỏ (xác nhận & đóng dấu của cơ quan/tổ chức có thẩm quyền).",
      "Tải lên ảnh CCCD/Hộ chiếu của cả 2 bên.",
      "Bắt buộc Xác thực khuôn mặt (Face ID/Liveness Check) & Ký số của Người thụ hưởng.",
      "Ghi rõ số lượng Pi thừa kế và thời gian chính xác được nhận.",
      "Kiểm tra lại toàn bộ thông tin → Thanh toán phí hồ sơ 1 Pi → Gửi kiểm duyệt & chờ thông báo kết quả.",
    ],
    noContract1Title: "2. Thừa kế KHÔNG HỢP ĐỒNG (Theo quy định pháp luật)",
    noContract1Steps: [
      "Nhập thông tin Người thừa kế + tải lên Giấy chứng tử của người để lại tài sản.",
      "Nhập thông tin Người thụ hưởng + tải lên CCCD & Giấy khai sinh của Người thụ hưởng.",
    ],
    noContract1RelTitle: "Bước 3: Tải lên giấy tờ chứng minh mối quan hệ thân nhân:",
    noContract1RelList: [
      "Vợ / Chồng: Giấy đăng ký kết hôn.",
      "Cha / Mẹ ruột: Giấy khai sinh của người thụ hưởng.",
      "Anh / Chị / Em ruột: Giấy khai sinh của cả Người thừa kế và Người thụ hưởng.",
      "Cháu ruột: Giấy khai sinh Người thừa kế + Giấy khai sinh của Cha/Mẹ người thụ hưởng + Giấy khai sinh Người thụ hưởng.",
      "Con nuôi: Giấy xác nhận con nuôi hợp pháp do cơ quan có thẩm quyền cấp.",
      "Giấy thỏa thuận người đại diện nhận tài sản Pi, có cơ quan thẩm quyền xác nhận.",
    ],
    noContract1Steps2: [
      "Ghi rõ số lượng Pi thừa kế và thời gian nhận.",
      "Kiểm tra thông tin → Thanh toán phí hồ sơ 1 Pi → Gửi kiểm duyệt & chờ thông báo.",
    ],
    part2Title: "Phần 2: Quy trình Tặng cho (Gifting)",
    gift1Title: "1. Tặng cho CÓ HỢP ĐỒNG",
    gift1Steps: [
      "Nhập thông tin Người tặng & Người được tặng + tải lên ảnh CCCD của cả 2 bên.",
      "Tải lên Hợp đồng tặng cho có dấu đỏ xác nhận của cơ quan/tổ chức có thẩm quyền.",
      "Ghi rõ số Pi nhận và thời gian được nhận.",
      "Quét khuôn mặt & ký số vân tay.",
      "Kiểm tra thông tin → Thanh toán phí hồ sơ 1 Pi → Gửi kiểm duyệt & chờ thông báo.",
    ],
    gift2Title: "2. Tặng cho KHÔNG HỢP ĐỒNG",
    gift2Step1: "Nhập thông tin Người tặng & Người được tặng + ảnh CCCD của cả 2 bên.",
    gift2RelTitle: "Bước 2: Tải lên giấy tờ chứng minh quan hệ thân nhân:",
    gift2RelList: [
      "Cha / Mẹ ruột: Giấy khai sinh người được tặng.",
      "Anh / Chị / Em ruột: Giấy khai sinh của cả 2 bên.",
      "Cháu ruột: Giấy khai sinh người tặng + Giấy khai sinh Cha/Mẹ người được tặng + Giấy khai sinh người được tặng.",
      "Con nuôi: Giấy xác nhận con nuôi hợp pháp.",
      "Vợ / Chồng: Giấy đăng ký kết hôn.",
    ],
    gift2Steps2: [
      "Ghi rõ số Pi tặng cho và thời gian được nhận.",
      "Kiểm tra thông tin → Thanh toán phí hồ sơ 1 Pi → Gửi kiểm duyệt & chờ thông báo.",
    ],
    noticeTitle: "⚠️ Chú ý quan trọng & Điều khoản pháp lý",
    lockTitle: "Thời gian niêm yết (Lock-up Period)",
    lockDesc: "Hồ sơ sau khi duyệt thành công sẽ được niêm yết công khai trong 30 ngày. Sau 30 ngày nếu không có tranh chấp/khiếu nại, Người thụ hưởng mới được mở khóa để di chuyển/sử dụng số Pi được hưởng.",
    feeTitle: "Biểu phí dịch vụ & Cắt giảm tài sản",
    feeList: [
      "Phí xử lý hồ sơ: 1 Pi (thanh toán qua Pi SDK khi gửi hồ sơ). Phí được gửi về ví chính thức của ứng dụng PiLegacy: GCBTFZLASYP5M6U7KNJH7GPL2KYXYF3AFMOPJ5EVNPMC2TEN2QHV6PTO.",
      "Phí duy trì & bảo tồn tài sản hệ thống: 20% tổng tài sản hưởng thụ.",
      "Phí chuyển giao người thụ hưởng: 2% tổng tài sản hưởng thụ.",
    ],
    legalNotesExtra: [
      "Người nhận thừa kế hoặc tặng cho phải KYC, xác minh danh tính trong tài khoản Pilegacy của mình.",
      "Khuyên dùng: Thừa kế hoặc tặng cho nên có hợp đồng (tránh rắc rối pháp lý về sau).",
    ],
    disclaimerTitle: "Miễn trừ trách nhiệm",
    disclaimerDesc: "Người dùng tự chịu mọi trách nhiệm trước pháp luật nước sở tại nếu gian lận, làm giả hồ sơ hoặc khai báo sai sự thật. PiLegacy không chịu trách nhiệm đối với các tranh chấp phát sinh giữa người dùng.",
    multilangTitle: "Hỗ trợ đa ngôn ngữ",
    multilangDesc: "Toàn bộ văn bản hướng dẫn này sẽ tự động chuyển sang Tiếng Anh khi bạn đổi ngôn ngữ ứng dụng sang Tiếng Anh.",
  },
  en: {
    title: "Pi Asset Inheritance & Gifting Process",
    quickGuideTitle: "Inheritance & Gifting Process Guide",
    quickGuideSteps: [
      "Set up the Beneficiary: Go to Profile → choose Inheritance or Gifting → enter the Beneficiary's full details (full name, ID number, Pi wallet address).",
      "30-day proof-of-life check-in: On the Dashboard, tap Check in now on a regular basis. If you miss check-ins for more than 30 days, the system automatically triggers the asset transfer process to the Beneficiary.",
      "Upload verification documents: Upload ID card/Passport photos, the contract/will (if any), and the relevant family-relationship documents as detailed below.",
      "Execute the asset transfer: Once the profile is approved and the 30-day public listing period passes with no disputes, the Beneficiary completes face verification & a digital signature to receive the Pi assets.",
    ],
    part1Title: "Part 1: Inheritance Process",
    contract1Title: "1. Inheritance WITH A CONTRACT (Will / legal inheritance document)",
    contract1Steps: [
      "Enter full information for the Heir (asset owner) & the Beneficiary (recipient).",
      "Upload a photo of the Contract/Will bearing an official red seal (confirmed & stamped by an authorized agency/organization).",
      "Upload ID card/Passport photos of both parties.",
      "Mandatory face verification (Face ID/Liveness Check) & digital signature of the Beneficiary.",
      "Clearly state the amount of Pi inherited and the exact time it will be received.",
      "Review all the information → Pay the 1 Pi processing fee → Submit for review & await the result.",
    ],
    noContract1Title: "2. Inheritance WITHOUT A CONTRACT (Under the law)",
    noContract1Steps: [
      "Enter the Heir's information + upload the Death Certificate of the asset owner.",
      "Enter the Beneficiary's information + upload their ID card & Birth Certificate.",
    ],
    noContract1RelTitle: "Step 3: Upload documents proving the family relationship:",
    noContract1RelList: [
      "Spouse: Marriage certificate.",
      "Biological parent: Beneficiary's birth certificate.",
      "Biological sibling: Birth certificates of both the Heir and the Beneficiary.",
      "Grandchild: Heir's birth certificate + birth certificate of the Beneficiary's parent + Beneficiary's birth certificate.",
      "Adopted child: Legal adoption certificate issued by an authorized agency.",
      "Authorized representative agreement to receive the Pi assets, confirmed by a competent authority.",
    ],
    noContract1Steps2: [
      "Clearly state the amount of Pi inherited and when it will be received.",
      "Review the information → Pay the 1 Pi processing fee → Submit for review & await notification.",
    ],
    part2Title: "Part 2: Gifting Process",
    gift1Title: "1. Gifting WITH A CONTRACT",
    gift1Steps: [
      "Enter the Giver's & Recipient's information + upload ID card photos of both parties.",
      "Upload the Gift Contract bearing an official red seal from an authorized agency/organization.",
      "Clearly state the amount of Pi received and when it will be received.",
      "Scan your face & provide a digital fingerprint signature.",
      "Review the information → Pay the 1 Pi processing fee → Submit for review & await notification.",
    ],
    gift2Title: "2. Gifting WITHOUT A CONTRACT",
    gift2Step1: "Enter the Giver's & Recipient's information + ID card photos of both parties.",
    gift2RelTitle: "Step 2: Upload documents proving the family relationship:",
    gift2RelList: [
      "Biological parent: Recipient's birth certificate.",
      "Biological sibling: Birth certificates of both parties.",
      "Grandchild: Giver's birth certificate + birth certificate of the Recipient's parent + Recipient's birth certificate.",
      "Adopted child: Legal adoption certificate.",
      "Spouse: Marriage certificate.",
    ],
    gift2Steps2: [
      "Clearly state the amount of Pi gifted and when it will be received.",
      "Review the information → Pay the 1 Pi processing fee → Submit for review & await notification.",
    ],
    noticeTitle: "⚠️ Important notice & legal terms",
    lockTitle: "Lock-up period",
    lockDesc: "Once a profile is approved, it will be listed publicly for 30 days. After 30 days, if there is no dispute or complaint, the Beneficiary will be unlocked to move/use the Pi they are entitled to.",
    feeTitle: "Service fees & asset deductions",
    feeList: [
      "Processing fee: 1 Pi (paid via the Pi SDK when submitting the profile). The fee is sent to the official PiLegacy app wallet: GCBTFZLASYP5M6U7KNJH7GPL2KYXYF3AFMOPJ5EVNPMC2TEN2QHV6PTO.",
      "System maintenance & asset preservation fee: 20% of the total asset received.",
      "Beneficiary transfer fee: 2% of the total asset received.",
    ],
    legalNotesExtra: [
      "The heir or gift recipient must complete KYC and verify their identity within their own PiLegacy account.",
      "Recommended: An inheritance or gift should be backed by a contract (to avoid legal complications later).",
    ],
    disclaimerTitle: "Disclaimer",
    disclaimerDesc: "Users are solely responsible before the law of their home country for any fraud, forged documents, or false declarations. PiLegacy is not liable for disputes arising between users.",
    multilangTitle: "Multilingual support",
    multilangDesc: "All of this guidance text will automatically switch to English when you change the app language to English.",
  },
} as const;

export type TermsSection = { title: string; paragraphs: string[]; list?: string[] };
export type TermsContent = {
  title: string;
  part1Title: string;
  sections: TermsSection[];
  part2Title: string;
  privacySections: TermsSection[];
};

export const TERMS_CONTENT: Record<Language, TermsContent> = {
  vi: {
    title: "Điều khoản Dịch vụ & Chính sách Bảo mật",
    part1Title: "Phần 1: Điều khoản Dịch vụ",
    sections: [
      { title: "1. Chấp thuận điều khoản", paragraphs: ["Bằng việc truy cập hoặc sử dụng ứng dụng PiLegacy (\"Nền tảng\"), bạn đồng ý tuân thủ và chịu ràng buộc bởi các Điều khoản Dịch vụ này. Nếu bạn không đồng ý với các điều khoản, vui lòng không sử dụng Nền tảng."] },
      { title: "2. Mô tả nền tảng", paragraphs: ["PiLegacy là nền tảng số hỗ trợ người dùng tạo, lưu trữ và quản lý thông tin hồ sơ, tài sản số và di sản cá nhân trong hệ sinh thái Pi Network. Hiện tại, PiLegacy đang trong giai đoạn thử nghiệm (Testnet / Developer Sandbox). Mọi giao dịch thử nghiệm chỉ nhằm mục đích kiểm tra tính năng, độ bảo mật và khả năng vận hành trước khi chính thức phát hành."] },
      { title: "3. Tài khoản và Thông tin người dùng", paragraphs: [
        "Người dùng chịu trách nhiệm cung cấp thông tin trung thực, chính xác khi thực hiện xác thực hoặc tải lên hồ sơ.",
        "Bạn có trách nhiệm bảo mật thông tin đăng nhập và cụm mật khẩu ví Pi của mình. PiLegacy không bao giờ yêu cầu bạn cung cấp Cụm mật khẩu ví (Passphrase 24 từ).",
      ]},
      { title: "4. Quy định sử dụng", paragraphs: ["Bạn đồng ý chỉ sử dụng Nền tảng cho các mục đích hợp pháp. Nghiêm cấm các hành vi:"], list: [
        "Tải lên tài liệu giả mạo, hình ảnh vi phạm pháp luật hoặc xâm phạm quyền lợi của người khác.",
        "Lợi dụng lỗi hệ thống, can thiệp vào mã nguồn hoặc thực hiện các hành vi gian lận.",
      ]},
      { title: "5. Giao dịch và Thanh toán", paragraphs: ["Mọi thanh toán trên PiLegacy được thực hiện thông qua Pi SDK v2.0. Chúng tôi không chịu trách nhiệm đối với các tổn thất phát sinh do người dùng nhập sai địa chỉ ví, nhầm lẫn thông tin giao dịch hoặc các sự cố ngoài tầm kiểm soát của ứng dụng."] },
      { title: "6. Giới hạn trách nhiệm", paragraphs: ["PiLegacy không chịu trách nhiệm đối với bất kỳ thiệt hại trực tiếp hay gián tiếp nào phát sinh từ việc gián đoạn dịch vụ, lỗi kết nối mạng, sự cố từ phía Pi Browser/Pi Network hoặc việc truy cập trái phép do người dùng làm lộ thông tin cá nhân."] },
      { title: "7. Thay đổi điều khoản", paragraphs: ["Chúng tôi có quyền cập nhật hoặc thay đổi Điều khoản Dịch vụ này bất kỳ lúc nào để phù hợp với định hướng phát triển và quy định của Pi Network."] },
    ],
    part2Title: "Phần 2: Chính sách Bảo mật",
    privacySections: [
      { title: "1. Thu thập thông tin", paragraphs: ["PiLegacy chỉ thu thập các thông tin thực sự cần thiết do người dùng chủ động cung cấp, bao gồm:"], list: [
        "Tên người dùng (Username) và Mã định danh Pi Network (UID).",
        "Các hình ảnh/tài liệu do người dùng chủ động tải lên (hình ảnh xác minh, tài liệu hồ sơ).",
        "Lịch sử giao dịch thanh toán Pi trên hệ thống.",
      ]},
      { title: "2. Mục đích sử dụng thông tin", paragraphs: ["Dữ liệu thu thập được sử dụng duy nhất cho các mục đích:"], list: [
        "Xác minh và hoàn tất quy trình lưu trữ hồ sơ trên ứng dụng PiLegacy.",
        "Xử lý giao dịch thanh toán phí dịch vụ qua Pi SDK.",
        "Hỗ trợ kỹ thuật, xử lý sự cố và cải thiện trải nghiệm người dùng.",
      ]},
      { title: "3. Bảo mật dữ liệu", paragraphs: [], list: [
        "Chúng tôi áp dụng các biện pháp bảo mật kỹ thuật để bảo vệ dữ liệu và tệp tin của bạn khỏi việc truy cập hoặc tiết lộ trái phép.",
        "PiLegacy cam kết không bán, trao đổi hoặc chia sẻ dữ liệu cá nhân của người dùng cho bất kỳ bên thứ ba nào vì mục đích thương mại.",
      ]},
      { title: "4. Quyền của người dùng", paragraphs: ["Bạn có quyền yêu cầu kiểm tra, cập nhật hoặc xóa bỏ các thông tin/tài liệu cá nhân đã tải lên hệ thống bằng cách liên hệ với bộ phận hỗ trợ của PiLegacy."] },
    ],
  },
  en: {
    title: "Terms of Service & Privacy Policy",
    part1Title: "Part 1: Terms of Service",
    sections: [
      { title: "1. Acceptance of terms", paragraphs: ["By accessing or using the PiLegacy application (the \"Platform\"), you agree to comply with and be bound by these Terms of Service. If you do not agree to these terms, please do not use the Platform."] },
      { title: "2. Platform description", paragraphs: ["PiLegacy is a digital platform that helps users create, store, and manage profile information, digital assets, and personal legacy within the Pi Network ecosystem. PiLegacy is currently in a testing phase (Testnet / Developer Sandbox). All test transactions are solely for verifying features, security, and operational readiness before an official launch."] },
      { title: "3. Account and user information", paragraphs: [
        "Users are responsible for providing truthful and accurate information when completing verification or submitting a profile.",
        "You are responsible for keeping your login credentials and Pi wallet passphrase secure. PiLegacy will never ask you to provide your wallet passphrase (24-word phrase).",
      ]},
      { title: "4. Usage rules", paragraphs: ["You agree to use the Platform only for lawful purposes. The following are strictly prohibited:"], list: [
        "Uploading forged documents, or images that violate the law or infringe on the rights of others.",
        "Exploiting system vulnerabilities, tampering with source code, or committing any form of fraud.",
      ]},
      { title: "5. Transactions and payments", paragraphs: ["All payments on PiLegacy are processed through the Pi SDK v2.0. We are not responsible for losses arising from users entering an incorrect wallet address, mistaken transaction information, or incidents beyond the app's control."] },
      { title: "6. Limitation of liability", paragraphs: ["PiLegacy is not liable for any direct or indirect damages arising from service interruptions, network connection errors, issues on the Pi Browser/Pi Network side, or unauthorized access caused by a user exposing their own personal information."] },
      { title: "7. Changes to the terms", paragraphs: ["We reserve the right to update or change these Terms of Service at any time to align with Pi Network's development direction and regulations."] },
    ],
    part2Title: "Part 2: Privacy Policy",
    privacySections: [
      { title: "1. Information collection", paragraphs: ["PiLegacy only collects information that is genuinely necessary and voluntarily provided by users, including:"], list: [
        "Username and Pi Network identifier (UID).",
        "Images/documents voluntarily uploaded by the user (verification photos, profile documents).",
        "Pi payment transaction history on the system.",
      ]},
      { title: "2. Purpose of use", paragraphs: ["The data collected is used solely for the following purposes:"], list: [
        "Verifying and completing the profile storage process on the PiLegacy application.",
        "Processing service fee payment transactions via the Pi SDK.",
        "Providing technical support, resolving issues, and improving the user experience.",
      ]},
      { title: "3. Data security", paragraphs: [], list: [
        "We apply technical security measures to protect your data and files from unauthorized access or disclosure.",
        "PiLegacy commits to never selling, trading, or sharing users' personal data with any third party for commercial purposes.",
      ]},
      { title: "4. User rights", paragraphs: ["You have the right to request that we review, update, or delete any personal information/documents you have uploaded to the system by contacting PiLegacy support."] },
    ],
  },
} as const;

export type TranslationKey = keyof typeof translations.vi;
export function getTranslation(language: Language, key: TranslationKey): string {
  return translations[language][key];
}
export const LANGUAGE_KEY = "pilegacy.language";
export const LANGUAGE_OPTIONS: { id: Language; label: string; flag: string }[] = [
  { id: "vi", label: "Tiếng Việt", flag: "🇻🇳" },
  { id: "en", label: "English", flag: "🇺🇸" },
];

export function isLanguage(value: unknown): value is Language {
  return value === "vi" || value === "en";
}
export function languageToBlob(language: Language) { return { language }; }
export function languageFromBlob(value: unknown): Language {
  if (value && typeof value === "object" && "language" in value && isLanguage((value as { language?: unknown }).language)) return (value as { language: Language }).language;
  return "vi";
}
export type Dictionary = typeof translations.vi;
export function useDictionary(language: Language): Dictionary { return translations[language]; }
export const t = getTranslation;
export const languageStorageKey = LANGUAGE_KEY;
export const languages = LANGUAGE_OPTIONS;
export const defaultLanguage: Language = "vi";
export const translationKeys = Object.keys(translations.vi) as TranslationKey[];
export const languageLabel = (language: Language) => language === "vi" ? "Tiếng Việt" : "English";
export const languageFlag = (language: Language) => language === "vi" ? "🇻🇳" : "🇺🇸";
export const languageNames = { vi: "Tiếng Việt", en: "English" } as const;
export const languageFlags = { vi: "🇻🇳", en: "🇺🇸" } as const;
export const languageMenuLabel = (language: Language) => `${languageFlag(language)} ${languageLabel(language)}`;
export const languagePair: Language[] = ["vi", "en"];
export const isEnglish = (language: Language) => language === "en";
export const isVietnamese = (language: Language) => language === "vi";
export const nextLanguage = (language: Language): Language => language === "vi" ? "en" : "vi";
export const languageDescription = (language: Language) => language === "vi" ? "Chọn ngôn ngữ" : "Choose language";
export const translatedText = (language: Language, key: TranslationKey) => translations[language][key];
export const dictionary = translations;
export const I18N = translations;
export const supportedLanguages = LANGUAGE_OPTIONS;
export const defaultLang = defaultLanguage;
export const LANGUAGES = LANGUAGE_OPTIONS;
export const LOCALE_KEY = LANGUAGE_KEY;
export const getDict = (language: Language) => translations[language];
export const translate = getTranslation;
export const languageSchema = { vi: "vi", en: "en" } as const;
export const languageCount = LANGUAGE_OPTIONS.length;
export const languageVersion = 1;
export const languageNotice = { vi: "Ngôn ngữ đã được cập nhật", en: "Language updated" } as const;
export const languagePersistence = "Pi account storage" as const;
export const languageStorageDescription = "Stored with the authenticated Pi account." as const;
export const languageAccessibility = { vi: "Chọn ngôn ngữ", en: "Select language" } as const;
export const languageSwitcherLabel = languageAccessibility;
export const languageMenuOptions = LANGUAGE_OPTIONS;
export const languageValue = languageToBlob;
export const parseLanguage = languageFromBlob;
export const serializeLanguage = languageToBlob;
export const deserializeLanguage = languageFromBlob;
export const LANGUAGE_STATE_KEY = LANGUAGE_KEY;
export const languageDefaults = { language: defaultLanguage } as const;
export const languageMeta = { vi: { flag: "🇻🇳", label: "Tiếng Việt" }, en: { flag: "🇺🇸", label: "English" } } as const;
export const languageOrder = ["vi", "en"] as const;
export const languageIds = languageOrder;
export const languageToggleLabel = (language: Language) => language === "vi" ? "English" : "Tiếng Việt";
export const languageToggleFlag = (language: Language) => language === "vi" ? "🇺🇸" : "🇻🇳";
export const languageCopy = translations;
export const languageDictionary = translations;
export const getLanguageCopy = getDict;
export const localeKey = LANGUAGE_KEY;
export const localeDefaults = languageDefaults;
export const localeOptions = LANGUAGE_OPTIONS;
export const localeMeta = languageMeta;
export const localeOrder = languageOrder;
export const localeIds = languageIds;
export const localeLabel = languageLabel;
export const localeFlag = languageFlag;
export const localeToggleLabel = languageToggleLabel;
export const localeToggleFlag = languageToggleFlag;
export const localePersistence = languagePersistence;
export const localeNotice = languageNotice;
export const localeDescription = languageDescription;
export const localeAccessibility = languageAccessibility;
export const localeSchema = languageSchema;
export const localeVersion = languageVersion;
export const localeCount = languageCount;
export const localePair = languagePair;
export const localeNext = nextLanguage;
export const localeIsEnglish = isEnglish;
export const localeIsVietnamese = isVietnamese;
export const localeTranslatedText = translatedText;
export const localeTranslate = translate;
export const localeDictionary = dictionary;
export const localeGetDict = getDict;
export const localeParse = parseLanguage;
export const localeSerialize = serializeLanguage;
export const localeStorageKey = LANGUAGE_KEY;
export const localeStateKey = LANGUAGE_STATE_KEY;
export const localeLanguageMeta = languageMeta;
export const localeSupported = supportedLanguages;
export const localeDefault = defaultLanguage;
export const localeDefaultLang = defaultLang;
export const localeLanguages = LANGUAGES;
export const localeI18n = I18N;
export const localeTranslations = translations;
export const localeText = translatedText;
export const localeNames = languageNames;
export const localeFlags = languageFlags;
export const localeMenu = languageMenuOptions;
export const localeSwitcher = languageSwitcherLabel;
export const localeValue = languageValue;
export const localeFromBlob = parseLanguage;
export const localeToBlob = serializeLanguage;
export const localeStorageDescription = languageStorageDescription;
export const localeAccessibilityLabels = languageAccessibility;
export const localeMenuLabel = languageMenuLabel;
export const localeOptionsList = LANGUAGE_OPTIONS;
export const localeVersionNumber = languageVersion;
export const localeAppName = "PiLegacy";
export const localeDirection = "ltr" as const;
export const localeEncoding = "UTF-8" as const;
export const localeReady = true;
export const localeNoHtml = true;
export const localeNoLocalStorage = true;
export const localePersistedPerUser = true;
export const localeEnd = true;
export default translations;
