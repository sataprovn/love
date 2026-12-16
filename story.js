// Điểm chạm dùng tọa độ % trong ảnh gốc, kèm tọa độ của góc nhìn thứ nhất.
export const rooms = {
  bed: {
    name: 'Phòng ngủ',
    line: 'Em thích những lúc chỉ có hai đứa mình thế này…',
    spots: [['curtain', 31, 25, 19, 29], ['wine', 12, 45, 12, 47], ['lamp', 80, 21, 86, 22]],
    actions: ['lamp', 'curtain', 'wine', 'rose', 'music', 'private']
  },
  window: {
    name: 'Cửa sổ',
    line: 'Nhìn kìa, từ tầng 28 thấy cả khúc sông mình hay đi bộ.',
    spots: [['wine', 22, 64, 20, 68], ['view', 42, 34, 78, 32], ['dance', 86, 50, 36, 62]],
    actions: ['view', 'dance', 'wine', 'music', 'rose']
  },
  sofa: {
    name: 'Phòng khách',
    line: 'Em tìm thấy chiếc đĩa nhạc cũ rồi. Anh còn nhớ bài này không?',
    spots: [['music', 90, 35, 88, 32], ['fruit', 50, 79, 81, 80], ['wine', 65, 66, 94, 74]],
    actions: ['music', 'fruit', 'wine', 'dance', 'rose']
  },
  hall: {
    name: 'Hành lang',
    line: 'Hình như ai đó đã chuẩn bị hoa cho em thì phải…',
    spots: [['door', 21, 50, 16, 56], ['rose', 89, 53, 90, 51]],
    actions: ['door', 'rose', 'mirror', 'music']
  },
  bath: {
    name: 'Phòng tắm',
    line: 'Áo choàng ở đây mềm ghê. Anh thử nước xem ấm chưa nhé?',
    spots: [['shower', 26, 65, 17, 65], ['mirror', 91, 31, 88, 32], ['towel', 93, 77, 87, 78]],
    actions: ['shower', 'towel', 'mirror', 'exit']
  }
}

export const gestures = {
  hold: ['Nắm tay', 'Tay anh ấm quá. Cho em nắm thêm một lát nhé.', 'Mình cứ đan tay như vậy, chẳng cần nói gì cả.'],
  hug: ['Ôm', 'Em nghe được cả tiếng tim anh đập này…', 'Vòng tay này vẫn là nơi em thấy bình yên nhất.'],
  kiss: ['Hôn', 'Lại gần em thêm chút nữa đi anh…', 'Sao lần nào hôn anh, em cũng hồi hộp như lần đầu thế nhỉ?']
}

export const keepsakes = {
  chat: ['Chuyện của hai ta', 'Trò chuyện với Linh'],
  hold: ['Đan tay', 'Nắm tay Linh'],
  hug: ['Một cái ôm', 'Ôm Linh vào lòng'],
  kiss: ['Nụ hôn', 'Hôn Linh'],
  view: ['Thành phố không ngủ', 'Ngắm Sài Gòn bên cửa sổ'],
  dance: ['Điệu nhảy chậm', 'Khiêu vũ cùng Linh'],
  rose: ['Một đóa hồng', 'Tặng Linh một bông hoa'],
  shower: ['Cơn mưa mùa hạ', 'Tắm cùng nhau ở phòng tắm']
}

export const conversations = [
  ['Em đang nghĩ gì vậy?', 'Em đang nghĩ… giá mà mỗi tuần mình đều có một tối chỉ dành cho nhau.'],
  ['Anh yêu em.', 'Em cũng yêu anh. Dù anh hay giành hết chăn của em.'],
  ['Mình gặp nhau lần đầu ở đâu nhỉ?', 'Quán cà phê cạnh Nhà thờ Đức Bà. Anh đến muộn, còn mang theo một bông hồng ướt mưa.'],
  ['Em nhớ nhất điều gì ở anh?', 'Là lúc anh đứng đợi dưới hiên, áo ướt sũng mà vẫn che khô bó hoa.'],
  ['Anh ôm em được không?', 'Được chứ. Em đang định hỏi anh câu đó đấy.'],
  ['Em chọn một bài nhạc đi.', 'Bài piano mình nghe ở Đà Lạt nhé. Lần này anh phải mời em nhảy cơ.'],
  ['Sáng mai mình làm gì?', 'Mình dậy sớm đi ăn bánh mì rồi dạo một vòng bờ sông nhé?'],
  ['Cho anh một điều ước nhé?', 'Được thôi, nhưng anh phải nhắm mắt lại. Rồi, giờ nắm lấy tay em.'],
  ['Em có muốn ngắm sao không?', 'Ở Sài Gòn khó thấy sao lắm. Hay mình đếm đèn trên cầu thay cho sao nhé?']
]

const replies = [
  [/\b(buon|met|lo lang|te qua|co don|ap luc)\b/, 'Anh có thể kể em nghe mà. Em ngồi đây với anh, mình không cần vội.'],
  [/\b(khong muon|dung lai|thoi nhe)\b/, 'Ừ, mình dừng lại nhé. Em ở đây nếu anh muốn nói chuyện.'],
  [/\b(xin chao|chao|hello|hi|linh oi|em oi)\b/, 'Em đây. Hôm nay có chuyện gì khiến anh mỉm cười không?'],
  [/\b(yeu|thuong|nho em)\b/, conversations[1][1]],
  [/\b(hon|kiss)\b/, 'Em cũng muốn hôn anh. Anh lại đây nào.'],
  [/\b(om|vong tay)\b/, conversations[4][1]],
  [/\b(nam tay|ban tay)\b/, 'Đưa tay đây nào. Anh còn nhớ lần đầu mình nắm tay không?'],
  [/\b(hoa|hong|qua tang)\b/, 'Em thích hoa hồng. Một bông thôi là đủ làm em vui cả ngày rồi.'],
  [/\b(mai|sang som)\b/, conversations[6][1]],
  [/\b(mua|lan dau|ca phe|gap nhau)\b/, conversations[2][1]],
  [/\b(de thuong|xinh|dep|quyen ru|goi cam)\b/, 'Anh cứ nhìn em như thế này thì em đỏ mặt mất.'],
  [/\b(tam|nuoc am)\b/, 'Mình qua phòng tắm nhé? Em muốn thử vòi sen ở đó.'],
  [/\b(nhac|nhay|dan|hat)\b/, conversations[5][1]],
  [/\b(thanh pho|sai gon|cua so|ngam sao)\b/, conversations[8][1]],
  [/\b(ngu|khuya|muon roi)\b/, 'Còn một chút nữa thôi. Em muốn nghe anh kể chuyện trước khi ngủ.'],
  [/\b(em ten|tuoi|em la ai)\b/, 'Em là Linh, 28 tuổi. Còn anh Minh năm nay tròn 30 rồi đấy!'],
  [/\b(cam on|vui|hanh phuc)\b/, 'Em cũng vui lắm. Mình nhớ lấy đêm nay nhé.'],
  [/\b(nghi|cam thay)\b/, conversations[0][1]]
]

export function reply(message, turn) {
  const exact = conversations.find(([q]) => q === message)
  if (exact) return exact[1]
  const key = message.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd')
  const match = replies.find(([pattern]) => pattern.test(key))
  return match ? match[1] : [
    'Em muốn nghe thêm. Kể tiếp cho em đi anh.',
    'Nếu phải chọn một khoảnh khắc để giữ lại đêm nay, anh sẽ chọn lúc nào?',
    'Giờ em chỉ muốn ngồi sát bên anh, nghe anh nói thôi.',
    'Anh có muốn mình cùng ra cửa sổ ngắm thành phố một lát không?'
  ][turn % 4]
}
