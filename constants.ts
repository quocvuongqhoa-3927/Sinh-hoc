
import { CognitiveLevel, Grade, Subject } from './types';

export const COGNITIVE_LEVEL_COLORS = {
  [CognitiveLevel.KNOWLEDGE]: 'bg-blue-100 text-blue-800 border-blue-200',
  [CognitiveLevel.COMPREHENSION]: 'bg-green-100 text-green-800 border-green-200',
  [CognitiveLevel.APPLICATION]: 'bg-orange-100 text-orange-800 border-orange-200',
  [CognitiveLevel.HIGH_APPLICATION]: 'bg-purple-100 text-purple-800 border-purple-200',
};

export const DEFAULT_EXAM_CONFIG = {
  part1Count: 12, // 3.0 pts
  part2Count: 2,  // 2.0 pts
  part3Count: 4,  // 2.0 pts
  part4Count: 1,  // 3.0 pts
  duration: 45,
};

export const KNTT_CURRICULUM: any = {
  [Grade.G10]: {
    [Subject.BIOLOGY]: [
      { chapter: "Chương 1: Mở đầu", lessons: ["Bài 1: Giới thiệu khái quát chương trình môn Sinh học", "Bài 2: Phương pháp nghiên cứu và học tập môn Sinh học", "Bài 3: Các cấp độ tổ chức của thế giới sống"] },
      { chapter: "Chương 2: Thành phần hóa học của tế bào", lessons: ["Bài 4: Các nguyên tố hóa học và nước", "Bài 5: Các phân tử sinh học", "Bài 6: Thực hành nhận biết một số phân tử sinh học"] },
      { chapter: "Chương 3: Cấu trúc tế bào", lessons: ["Bài 7: Tế bào nhân sơ", "Bài 8: Tế bào nhân thực", "Bài 9: Thực hành quan sát tế bào"] },
      { chapter: "Chương 4: Trao đổi chất và chuyển hóa năng lượng ở tế bào", lessons: ["Bài 10: Trao đổi chất qua màng tế bào", "Bài 11: Thực hành thí nghiệm về trao đổi chất qua màng tế bào", "Bài 12: Truyền tin tế bào", "Bài 13: Khái quát về năng lượng và chuyển hóa vật chất", "Bài 14: Enzyme và vai trò của enzyme", "Bài 15: Tổng hợp và phân giải các chất trong tế bào"] },
      { chapter: "Chương 5: Chu kì tế bào và phân bào", lessons: ["Bài 16: Chu kì tế bào và nguyên phân", "Bài 17: Giảm phân", "Bài 18: Thực hành làm và quan sát tiêu bản quá trình phân bào"] },
      { chapter: "Chương 6: Sinh học vi sinh vật", lessons: ["Bài 19: Khái quát về vi sinh vật", "Bài 20: Thành tựu của công nghệ vi sinh vật", "Bài 21: Trao đổi chất, sinh trưởng và sinh sản ở vi sinh vật", "Bài 22: Vai trò và ứng dụng của vi sinh vật", "Bài 23: Thực hành một số phương pháp nghiên cứu vi sinh vật"] },
      { chapter: "Chương 7: Virus", lessons: ["Bài 24: Khái quát về virus", "Bài 25: Một số bệnh do virus và các thành tựu nghiên cứu ứng dụng virus", "Bài 26: Thực hành điều tra một số bệnh do virus gây ra"] }
    ],
    [Subject.TECH_AGRICULTURE]: [
      { chapter: "Chương 1: Giới thiệu chung về trồng trọt", lessons: ["Bài 1: Giới thiệu về trồng trọt", "Bài 2: Cây trồng và các yếu tố chính trong trồng trọt", "Bài 3: Giới thiệu về một số loại cây trồng phổ biến"] },
      { chapter: "Chương 2: Đất trồng", lessons: ["Bài 4: Thành phần và tính chất của đất trồng", "Bài 5: Sử dụng, cải tạo và bảo vệ đất trồng", "Bài 6: Ứng dụng công nghệ cao trong sản xuất giá thể trồng cây"] },
      { chapter: "Chương 3: Phân bón", lessons: ["Bài 7: Giới thiệu về phân bón", "Bài 8: Sử dụng và bảo quản phân bón", "Bài 9: Ứng dụng công nghệ cao trong sản xuất phân bón"] },
      { chapter: "Chương 4: Công nghệ giống cây trồng", lessons: ["Bài 10: Giống cây trồng", "Bài 11: Phương pháp chọn tạo giống cây trồng", "Bài 12: Sản xuất giống cây trồng", "Bài 13: Ứng dụng công nghệ sinh học trong chọn tạo và nhân giống cây trồng"] },
      { chapter: "Chương 5: Phòng trừ sâu, bệnh hại cây trồng", lessons: ["Bài 14: Sâu hại cây trồng", "Bài 15: Bệnh hại cây trồng", "Bài 16: Quy trình phòng trừ tổng hợp dịch hại cây trồng", "Bài 17: Một số loài sâu, bệnh hại cây trồng thường gặp và biện pháp phòng trừ", "Bài 18: Ứng dụng công nghệ cao trong phòng trừ sâu, bệnh hại cây trồng"] },
      { chapter: "Chương 6: Kĩ thuật trồng trọt", lessons: ["Bài 19: Quy trình kĩ thuật trồng trọt", "Bài 20: Trồng trọt trong nhà màng và nhà kính", "Bài 21: Trồng trọt công nghệ cao", "Bài 22: Thu hoạch, bảo quản và chế biến sản phẩm trồng trọt"] },
      { chapter: "Chương 7: Bảo vệ môi trường trong trồng trọt", lessons: ["Bài 23: Bảo vệ môi trường trong trồng trọt", "Bài 24: Doanh nghiệp nông nghiệp"] }
    ]
  },
  [Grade.G11]: {
    [Subject.BIOLOGY]: [
      { chapter: "Chương 1: Trao đổi chất và chuyển hóa năng lượng ở sinh vật", lessons: ["Bài 1: Khái quát về trao đổi chất và chuyển hóa năng lượng", "Bài 2: Trao đổi nước và khoáng ở thực vật", "Bài 3: Thực hành trao đổi nước và khoáng ở thực vật", "Bài 4: Quang hợp ở thực vật", "Bài 5: Thực hành quang hợp ở thực vật", "Bài 6: Hô hấp ở thực vật", "Bài 7: Thực hành hô hấp ở thực vật", "Bài 8: Dinh dưỡng và tiêu hóa ở động vật", "Bài 9: Hô hấp ở động vật", "Bài 10: Tuần hoàn ở động vật", "Bài 11: Thực hành một số thí nghiệm về hệ tuần hoàn", "Bài 12: Bài tiết và cân bằng nội môi"] },
      { chapter: "Chương 2: Cảm ứng ở sinh vật", lessons: ["Bài 13: Khái quát về cảm ứng", "Bài 14: Cảm ứng ở thực vật", "Bài 15: Thực hành cảm ứng ở thực vật", "Bài 16: Cảm ứng ở động vật", "Bài 17: Tập tính ở động vật"] },
      { chapter: "Chương 3: Sinh trưởng và phát triển ở sinh vật", lessons: ["Bài 18: Khái quát về sinh trưởng và phát triển", "Bài 19: Sinh trưởng và phát triển ở thực vật", "Bài 20: Thực hành quan sát sinh trưởng và phát triển ở thực vật", "Bài 21: Sinh trưởng và phát triển ở động vật"] },
      { chapter: "Chương 4: Sinh sản ở sinh vật", lessons: ["Bài 22: Khái quát về sinh sản ở sinh vật", "Bài 23: Sinh sản ở thực vật", "Bài 24: Thực hành nhân giống vô tính ở thực vật", "Bài 25: Sinh sản ở động vật"] },
      { chapter: "Chương 5: Mối quan hệ giữa các quá trình sinh lí trong cơ thể sinh vật và cơ thể với môi trường", lessons: ["Bài 26: Mối quan hệ giữa các quá trình sinh lí trong cơ thể sinh vật", "Bài 27: Một số ngành nghề liên quan đến sinh học cơ thể"] }
    ],
    [Subject.TECH_AGRICULTURE]: [
      { chapter: "Chương 1: Giới thiệu chung về chăn nuôi", lessons: ["Bài 1: Khái quát về chăn nuôi", "Bài 2: Xu hướng phát triển của chăn nuôi", "Bài 3: Phân loại vật nuôi"] },
      { chapter: "Chương 2: Công nghệ giống vật nuôi", lessons: ["Bài 4: Chọn giống vật nuôi", "Bài 5: Nhân giống vật nuôi", "Bài 6: Ứng dụng công nghệ cao trong chọn tạo và nhân giống vật nuôi"] },
      { chapter: "Chương 3: Dinh dưỡng và thức ăn vật nuôi", lessons: ["Bài 7: Thức ăn và nhu cầu dinh dưỡng của vật nuôi", "Bài 8: Sản xuất và bảo quản thức ăn chăn nuôi", "Bài 9: Ứng dụng công nghệ cao trong chế biến và bảo quản thức ăn chăn nuôi"] },
      { chapter: "Chương 4: Phòng, trị bệnh cho vật nuôi", lessons: ["Bài 10: Khái quát về bệnh và phòng, trị bệnh cho vật nuôi", "Bài 11: Một số bệnh phổ biến ở lợn và biện pháp phòng, trị", "Bài 12: Một số bệnh phổ biến ở gia cầm và biện pháp phòng, trị", "Bài 13: Một số bệnh phổ biến ở trâu, bò và biện pháp phòng, trị", "Bài 14: Ứng dụng công nghệ cao trong phòng, trị bệnh cho vật nuôi"] },
      { chapter: "Chương 5: Công nghệ chăn nuôi", lessons: ["Bài 15: Quy trình nuôi dưỡng và chăm sóc vật nuôi", "Bài 16: Ứng dụng công nghệ cao trong nuôi dưỡng và chăm sóc vật nuôi", "Bài 17: Chuồng nuôi và vệ sinh trong chăn nuôi"] },
      { chapter: "Chương 6: Bảo vệ môi trường trong chăn nuôi", lessons: ["Bài 18: Ô nhiễm môi trường trong chăn nuôi", "Bài 19: Các biện pháp xử lí chất thải chăn nuôi và bảo vệ môi trường"] }
    ]
  },
  [Grade.G12]: {
    [Subject.BIOLOGY]: [
      { chapter: "Chương 1: Di truyền phân tử", lessons: ["Bài 1: DNA và cơ chế tái bản DNA", "Bài 2: Nguyên lí chung của sự truyền tin di truyền", "Bài 3: Điều hòa biểu hiện gene", "Bài 4: Đột biến gene"] },
      { chapter: "Chương 2: Di truyền nhiễm sắc thể", lessons: ["Bài 5: Nhiễm sắc thể và đột biến cấu trúc nhiễm sắc thể", "Bài 6: Đột biến số lượng nhiễm sắc thể", "Bài 7: Di truyền học Mendelian", "Bài 8: Các quy luật di truyền mở rộng", "Bài 9: Di truyền liên kết và hoán vị gene", "Bài 10: Di truyền giới tính và di truyền ngoài nhân", "Bài 11: Mối quan hệ giữa kiểu gene, môi trường và kiểu hình"] },
      { chapter: "Chương 3: Mở rộng học thuyết di truyền", lessons: ["Bài 12: Di truyền học quần thể", "Bài 13: Thành tựu chọn giống và ứng dụng công nghệ gene"] },
      { chapter: "Chương 4: Di truyền người", lessons: ["Bài 14: Di truyền y học và tư vấn di truyền"] },
      { chapter: "Chương 5: Bằng chứng và các học thuyết tiến hóa", lessons: ["Bài 15: Bằng chứng tiến hóa", "Bài 16: Học thuyết tiến hóa cổ điển", "Bài 17: Học thuyết tiến hóa tổng hợp hiện đại"] },
      { chapter: "Chương 6: Sự phát sinh và phát triển của sự sống trên Trái Đất", lessons: ["Bài 18: Nguồn gốc sự sống", "Bài 19: Sự phát triển của sinh giới qua các đại địa chất"] },
      { chapter: "Chương 7: Sinh thái học quần thể", lessons: ["Bài 20: Môi trường và các nhân tố sinh thái", "Bài 21: Quần thể sinh vật", "Bài 22: Mối quan hệ giữa các cá thể trong quần thể"] },
      { chapter: "Chương 8: Sinh thái học quần xã và hệ sinh thái", lessons: ["Bài 23: Quần xã sinh vật", "Bài 24: Hệ sinh thái", "Bài 25: Trao đổi vật chất và chuyển hóa năng lượng trong hệ sinh thái", "Bài 26: Chu trình sinh địa hóa và sinh quyển", "Bài 27: Sinh thái học phục hồi và bảo tồn đa dạng sinh học"] }
    ],
    [Subject.TECH_AGRICULTURE]: [
      { chapter: "Chương 1: Giới thiệu chung về Lâm nghiệp", lessons: ["Bài 1: Vai trò và triển vọng của Lâm nghiệp", "Bài 2: Đặc điểm cơ bản của sản xuất Lâm nghiệp", "Bài 3: Các loại rừng phổ biến ở Việt Nam"] },
      { chapter: "Chương 2: Trồng và chăm sóc rừng", lessons: ["Bài 4: Chọn và nhân giống cây rừng", "Bài 5: Kĩ thuật trồng rừng", "Bài 6: Chăm sóc và bảo vệ rừng"] },
      { chapter: "Chương 3: Khai thác và bảo vệ tài nguyên rừng", lessons: ["Bài 7: Khai thác tài nguyên rừng bền vững", "Bài 8: Bảo vệ và phát triển tài nguyên rừng"] },
      { chapter: "Chương 4: Giới thiệu chung về Thủy sản", lessons: ["Bài 9: Vai trò và triển vọng của Thủy sản", "Bài 10: Một số loài thủy sản có giá trị kinh tế ở Việt Nam", "Bài 11: Môi trường nuôi thủy sản"] },
      { chapter: "Chương 5: Công nghệ nuôi thủy sản", lessons: ["Bài 12: Chọn và nhân giống thủy sản", "Bài 13: Thức ăn và dinh dưỡng thủy sản", "Bài 14: Quy trình nuôi một số loài thủy sản phổ biến", "Bài 15: Ứng dụng công nghệ cao trong nuôi thủy sản"] },
      { chapter: "Chương 6: Bảo vệ môi trường và nguồn lợi thủy sản", lessons: ["Bài 16: Phòng, trị bệnh thủy sản", "Bài 17: Bảo vệ môi trường nuôi thủy sản", "Bài 18: Khai thác và bảo vệ nguồn lợi thủy sản bền vững"] }
    ]
  }
};
