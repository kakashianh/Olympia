// Dữ liệu câu hỏi mẫu; sau này có thể thay bằng dữ liệu lấy từ API.
export const QUESTIONS = [
  { id: 'q1', text: 'Hành tinh nào trong Hệ Mặt Trời được mệnh danh là “hành tinh đỏ”?', answer: 'Sao Hỏa' },
  { id: 'q2', text: 'Chất khí nào chiếm tỉ lệ lớn nhất trong khí quyển Trái Đất?', answer: 'Nitơ' },
  { id: 'q3', text: 'Ai là tác giả của tác phẩm Truyện Kiều?', answer: 'Nguyễn Du' },
  { id: 'q4', text: 'Đại dương nào có diện tích lớn nhất trên Trái Đất?', answer: 'Thái Bình Dương' },
]
export const ROUND_THREE_QUESTIONS = [
  {
    id: 'r3-q1',
    type: 'text',
    text: 'Hiện tượng thiên nhiên nào được gọi là “ánh sáng phương Bắc”, thường xuất hiện ở các vùng gần Bắc Cực?',
    answer: 'Cực quang',
  },
  {
    id: 'r3-q2',
    type: 'image',
    text: 'Quan sát hình ảnh và cho biết công trình kiến trúc nổi tiếng này nằm ở thành phố nào?',
    mediaUrl: 'https://upload.wikimedia.org/wikipedia/commons/9/97/The_Earth_seen_from_Apollo_17.jpg',
    answer: 'Không gian / Trái Đất nhìn từ Apollo 17',
  },
  {
    id: 'r3-q3',
    type: 'youtube',
    text: 'Video ghi lại cảnh thiên nhiên nào?',
    mediaUrl: 'https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ',
    answer: 'Video minh họa Big Buck Bunny',
  },
  {
    id: 'r3-q4',
    type: 'video',
    text: 'Theo dõi đoạn video và cho biết con vật xuất hiện trong video là con gì?',
    mediaUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    answer: 'Thỏ',
  },
]
export const QUESTION = QUESTIONS[0].text
export const AVATAR = '/avatar.jpg'
export const INITIAL_CANDIDATES = [
  { id: 1, name: 'Quang Minh', score: 10, ring: '#4fd1ff' },
  { id: 2, name: 'Anh Đức', score: 50, ring: '#7ee787' },
  { id: 3, name: 'Gia Bảo', score: 35, ring: '#ffb86b' },
  { id: 4, name: 'Thái Dương', score: 75, ring: '#c792ea' },
]
export const MC_NAME = 'MC Olympia'
export const TIMER = '09:29'
