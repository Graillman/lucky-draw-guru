import type { LocalePage } from '../types';

const page: LocalePage = {
  title: 'Vòng quay may mắn – Quay tên ngẫu nhiên miễn phí',
  description: 'Nhập tên rồi quay: người thắng được chọn ngẫu nhiên trong vài giây. Vòng quay may mắn miễn phí, không cần đăng ký, dùng bộ sinh số ngẫu nhiên mật mã của trình duyệt.',
  h1: 'Vòng quay may mắn',
  sub: 'Nhập tên rồi quay. Miễn phí, không cần đăng ký',
  stepsTitle: 'Cách quay số bằng vòng quay',
  steps: [
    { t: 'Nhập tên', d: 'Mỗi dòng một tên hoặc một lựa chọn. Bạn cũng có thể dán danh sách chép từ Excel hay Google Trang tính.' },
    { t: 'Quay vòng quay', d: 'Bấm vào giữa vòng quay hoặc vào nút. Vòng quay chạy, chậm dần rồi dừng ở một cái tên.' },
    { t: 'Công bố kết quả', d: 'Người thắng hiện chữ lớn. “Loại người thắng & quay lại” bỏ tên đó ra trước lượt sau, nên không ai thắng hai lần.' },
  ],
  fairTitle: 'Quay số công bằng, giải thích được',
  fairLede: 'Khi giải thưởng hay lượt chơi phụ thuộc vào kết quả, câu “cứ tin tôi” là không đủ. Đây là điều xảy ra khi bạn quay.',
  fair: [
    { t: 'Ngẫu nhiên theo chuẩn mật mã', d: 'Người thắng do bộ sinh số mật mã của trình duyệt chọn (crypto.getRandomValues). Trước khi quay, kết quả chưa tồn tại và mọi tên đều có cơ hội như nhau.' },
    { t: 'Danh sách ở lại với bạn', d: 'Danh sách lưu trong trình duyệt của bạn. Nó chỉ tới máy chủ của chúng tôi khi bạn chia sẻ hoặc đăng vòng quay: “Chia sẻ” lưu một bản sao và tạo liên kết ngắn để người nhận mở đúng vòng quay này, còn “Đăng” gửi vòng quay lên thư viện. Cửa sổ chia sẻ cũng có liên kết không lưu gì.' },
    { t: 'Kết quả kiểm tra được', d: 'Với minigame có giải thưởng, hãy dùng trang “Quay thưởng chính thức”: dấu vân tay hiện trước khi quay, ai cũng kiểm tra được chứng nhận.' },
  ],
  toolsTitle: 'Công cụ khác',
  tools: [
    { href: '/chia-nhom-ngau-nhien', t: 'Chia nhóm ngẫu nhiên', d: 'Dán danh sách tên, chia thành các nhóm đều nhau chỉ trong vài giây.' },
    { href: '/sap-xep-ngau-nhien', t: 'Sắp xếp ngẫu nhiên', d: 'Xáo trộn danh sách thành thứ tự có đánh số: thuyết trình, thi đấu, trực nhật.' },
    { href: '/quay-so-ngau-nhien', t: 'Quay số ngẫu nhiên', d: 'Một hoặc nhiều số trong khoảng bạn chọn, có thể không trùng.' },
    { href: '/that-hay-thach', t: 'Thật hay thách', d: 'Vòng quay chọn người chơi: 480 câu hỏi và thử thách, từ trẻ em đến bữa tiệc.' },
    { href: '/wheel-spinner-for-presentations', t: 'Quay thưởng chính thức có chứng nhận', d: 'Người thắng và dự bị lần lượt, chứng nhận kiểm tra được và ảnh đăng story (tiếng Anh).' },
    { href: '/weighted-random-picker', t: 'Vòng quay theo phần trăm', d: 'Đặt cho mỗi lựa chọn một tỉ lệ riêng tính bằng phần trăm (tiếng Anh).' },
    { href: '/instagram-giveaway-picker', t: 'Quay thưởng Instagram', d: 'Lấy toàn bộ bình luận của bài viết chỉ với một cú bấm, bỏ trùng lặp (tiếng Anh).' },
    { href: '/yes-no-wheel', t: 'Vòng quay có hay không', d: 'Phân vân quá? Để vòng quay trả lời: có, không hoặc có thể (tiếng Anh).' },
  ],
  faqTitle: 'Câu hỏi thường gặp',
  faq: [
    { q: 'Quay số online như thế nào?', a: 'Nhập mỗi dòng một tên vào danh sách rồi bấm vào giữa vòng quay. Vòng quay dừng ở một tên được chọn ngẫu nhiên. Miễn phí, không cần đăng ký.' },
    { q: 'Kết quả có thật sự ngẫu nhiên không?', a: 'Có. Người thắng do bộ sinh số mật mã của trình duyệt chọn, không phải công thức đoán trước được. Mọi tên đều có cơ hội như nhau.' },
    { q: 'Có chọn được nhiều người thắng không?', a: 'Được. Sau mỗi lượt, “Loại người thắng & quay lại” bỏ tên đó khỏi danh sách và quay tiếp: không ai thắng hai lần.' },
    { q: 'Tên tôi nhập có bị gửi đi đâu không?', a: 'Chỉ khi bạn chia sẻ hoặc đăng vòng quay. Ngoài ra, danh sách ở lại trong trình duyệt của bạn. “Chia sẻ” lưu một bản sao và tạo liên kết ngắn để người bạn gửi mở đúng vòng quay này, còn “Đăng” gửi vòng quay lên thư viện công khai. Cửa sổ chia sẻ cũng có liên kết không lưu gì: tên nằm sau dấu #, phần này không gửi tới máy chủ.' },
    { q: 'Có dùng được cho minigame trên mạng xã hội không?', a: 'Được. Hãy công bố trước điều kiện tham gia và cách quay, rồi quay màn hình khi quay. Nếu cần chứng nhận, dùng trang “Quay thưởng chính thức”.' },
  ],
};
export default page;
