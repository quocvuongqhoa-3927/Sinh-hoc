
import { GoogleGenAI, Type } from "@google/genai";
import { 
  Grade, Subject, BookSeries, 
  DetailedExamMatrix, ExamMatrixTopicRow, 
  ExamSpec, ExamData, ExamType, 
  CognitiveLevelCounts, CognitiveLevelScores,
  DetailedSpecificationTable, DetailedSpecificationTableRow, SpecificationTopicContentRow, SpecificationLearningOutcomeDetail, SpecificationQuestionCounts
} from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Define an interface that matches the expected JSON output structure for matrix and spec
export interface GeminiMatrixAndSpecResponse {
  title: string;
  matrixRows: ExamMatrixTopicRow[];
  overallTargetPercentages: {
    nb: number;
    th: number;
    vd: number;
    vdc: number;
  };
  pointsPerQuestion: {
    part1_mcq: number;
    part2_tf_sub: number;
    part3_short_answer: number;
    part4_essay: number;
  };
  specification: ExamSpec[]; // Detailed per-question specification list
  detailedSpecificationTable: DetailedSpecificationTable; // Summary table specification
}

// Schema for SpecificationQuestionCounts
const specificationQuestionCountsSchema = {
  type: Type.OBJECT,
  properties: {
    multipleChoice: { type: Type.NUMBER },
    trueFalse: { type: Type.NUMBER },
    shortAnswer: { type: Type.NUMBER },
    essay: { type: Type.NUMBER },
  },
  required: ["multipleChoice", "trueFalse", "shortAnswer", "essay"],
};

// Schema for SpecificationLearningOutcomeDetail
const specificationLearningOutcomeDetailSchema = {
  type: Type.OBJECT,
  properties: {
    level: { type: Type.STRING, enum: ['Biết', 'Hiểu', 'Vận dụng'] },
    questionCounts: specificationQuestionCountsSchema,
  },
  required: ["level", "questionCounts"],
};

// Schema for SpecificationTopicContentRow
const specificationTopicContentRowSchema = {
  type: Type.OBJECT,
  properties: {
    topicContent: { type: Type.STRING },
    learningOutcomes: { type: Type.ARRAY, items: specificationLearningOutcomeDetailSchema },
  },
  required: ["topicContent", "learningOutcomes"],
};

// Schema for DetailedSpecificationTableRow
const detailedSpecificationTableRowSchema = {
  type: Type.OBJECT,
  properties: {
    stt: { type: Type.NUMBER },
    chapter: { type: Type.STRING },
    contentRows: { type: Type.ARRAY, items: specificationTopicContentRowSchema },
  },
  required: ["stt", "chapter", "contentRows"],
};

// Schema for DetailedSpecificationTable
const detailedSpecificationTableSchema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    tableRows: { type: Type.ARRAY, items: detailedSpecificationTableRowSchema },
    totalScoresPerQuestionType: {
      type: Type.OBJECT,
      properties: {
        multipleChoice: { type: Type.NUMBER },
        trueFalse: { type: Type.NUMBER },
        shortAnswer: { type: Type.NUMBER },
        essay: { type: Type.NUMBER },
      },
      required: ["multipleChoice", "trueFalse", "shortAnswer", "essay"],
    },
    percentageScoresPerQuestionType: {
      type: Type.OBJECT,
      properties: {
        multipleChoice: { type: Type.NUMBER },
        trueFalse: { type: Type.NUMBER },
        shortAnswer: { type: Type.NUMBER },
        essay: { type: Type.NUMBER },
      },
      required: ["multipleChoice", "trueFalse", "shortAnswer", "essay"],
    },
    totalQuestionsPerCognitiveLevel: { // New field for footer total counts by cognitive level
      type: Type.OBJECT,
      properties: {
        Biết: { type: Type.NUMBER },
        Hiểu: { type: Type.NUMBER },
        'Vận dụng': { type: Type.NUMBER },
      },
      required: ["Biết", "Hiểu", "Vận dụng"],
    }
  },
  required: ["title", "tableRows", "totalScoresPerQuestionType", "percentageScoresPerQuestionType", "totalQuestionsPerCognitiveLevel"],
};


// Updated matrixSpecSchema to match DetailedExamMatrix and include specification (both types)
const matrixSpecSchema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "Tiêu đề của đề thi" },
    matrixRows: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          stt: { type: Type.NUMBER },
          topic: { type: Type.STRING },
          tnkq_multipleChoice_counts: {
            type: Type.OBJECT,
            properties: { nb: { type: Type.NUMBER }, th: { type: Type.NUMBER }, vd: { type: Type.NUMBER } },
            required: ["nb", "th", "vd"]
          },
          tnkq_multipleChoice_scores: {
            type: Type.OBJECT,
            properties: { nb: { type: Type.NUMBER }, th: { type: Type.NUMBER }, vd: { type: Type.NUMBER } },
            required: ["nb", "th", "vd"]
          },
          tnkq_trueFalse_counts: {
            type: Type.OBJECT,
            properties: { nb: { type: Type.NUMBER }, th: { type: Type.NUMBER }, vd: { type: Type.NUMBER } },
            required: ["nb", "th", "vd"]
          },
          tnkq_trueFalse_scores: {
            type: Type.OBJECT,
            properties: { nb: { type: Type.NUMBER }, th: { type: Type.NUMBER }, vd: { type: Type.NUMBER } },
            required: ["nb", "th", "vd"]
          },
          tnkq_shortAnswer_counts: {
            type: Type.OBJECT,
            properties: { nb: { type: Type.NUMBER }, th: { type: Type.NUMBER }, vd: { type: Type.NUMBER } },
            required: ["nb", "th", "vd"]
          },
          tnkq_shortAnswer_scores: {
            type: Type.OBJECT,
            properties: { nb: { type: Type.NUMBER }, th: { type: Type.NUMBER }, vd: { type: Type.NUMBER } },
            required: ["nb", "th", "vd"]
          },
          essay_counts: {
            type: Type.OBJECT,
            properties: { nb: { type: Type.NUMBER }, th: { type: Type.NUMBER }, vd: { type: Type.NUMBER } },
            required: ["nb", "th", "vd"]
          },
          essay_scores: {
            type: Type.OBJECT,
            properties: { nb: { type: Type.NUMBER }, th: { type: Type.NUMBER }, vd: { type: Type.NUMBER } },
            required: ["nb", "th", "vd"]
          },
        },
        required: [
          "stt", "topic",
          "tnkq_multipleChoice_counts", "tnkq_multipleChoice_scores",
          "tnkq_trueFalse_counts", "tnkq_trueFalse_scores",
          "tnkq_shortAnswer_counts", "tnkq_shortAnswer_scores",
          "essay_counts", "essay_scores"
        ]
      }
    },
    overallTargetPercentages: {
      type: Type.OBJECT,
      properties: {
        nb: { type: Type.NUMBER },
        th: { type: Type.NUMBER },
        vd: { type: Type.NUMBER },
        vdc: { type: Type.NUMBER }
      },
      required: ["nb", "th", "vd", "vdc"]
    },
    pointsPerQuestion: {
      type: Type.OBJECT,
      properties: {
        part1_mcq: { type: Type.NUMBER },
        part2_tf_sub: { type: Type.NUMBER },
        part3_short_answer: { type: Type.NUMBER },
        part4_essay: { type: Type.NUMBER }
      },
      required: ["part1_mcq", "part2_tf_sub", "part3_short_answer", "part4_essay"]
    },
    // Add original specification schema (detailed list)
    specification: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          part: { type: Type.STRING },
          questionRange: { type: Type.STRING },
          topic: { type: Type.STRING },
          learningOutcome: { type: Type.STRING }, // Yêu cầu cần đạt
          level: { type: Type.STRING }
        },
        required: ["part", "questionRange", "topic", "learningOutcome", "level"]
      },
    },
    // Add new detailed specification table schema (summary table)
    detailedSpecificationTable: detailedSpecificationTableSchema,
  },
  required: ["title", "matrixRows", "overallTargetPercentages", "pointsPerQuestion", "specification", "detailedSpecificationTable"]
};


const examContentSchema = {
  type: Type.OBJECT,
  properties: {
    part1: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          content: { type: Type.STRING },
          options: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: { key: { type: Type.STRING }, text: { type: Type.STRING } },
              required: ["key", "text"]
            }
          },
          correctAnswer: { type: Type.STRING },
          level: { type: Type.STRING }
        },
        required: ["id", "content", "options", "correctAnswer", "level"]
      }
    },
    part2: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          content: { type: Type.STRING },
          subQuestions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: { text: { type: Type.STRING }, isCorrect: { type: Type.BOOLEAN } },
              required: ["text", "isCorrect"]
            }
          },
          level: { type: Type.STRING }
        },
        required: ["id", "content", "subQuestions", "level"]
      }
    },
    part3: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          content: { type: Type.STRING },
          answer: { type: Type.STRING },
          level: { type: Type.STRING }
        },
        required: ["id", "content", "answer", "level"]
      }
    },
    part4: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          content: { type: Type.STRING },
          suggestedAnswer: { type: Type.STRING },
          level: { type: Type.STRING }
        },
        required: ["id", "content", "suggestedAnswer", "level"]
      }
    }
  },
  required: ["part1", "part2", "part3", "part4"]
};

export async function generateMatrixAndSpec(params: {
  grade: Grade;
  subject: Subject;
  type: ExamType;
  book: BookSeries;
  topic: string;
  config: any;
}): Promise<{ title: string; matrix: DetailedExamMatrix; specification: ExamSpec[]; detailedSpecificationTable: DetailedSpecificationTable }> { // Updated return type
  const prompt = `Bạn là chuyên gia khảo thí THPT. Với sự am hiểu sâu sắc Công văn 7991/BGDĐT-GDTrH về hướng dẫn xây dựng ma trận, bản đặc tả và đề kiểm tra định kỳ, hãy lập MA TRẬN, BẢN ĐẶC TẢ CHI TIẾT (dạng danh sách câu hỏi), và BẢN ĐẶC TẢ TỔNG HỢP (dạng bảng) cho đề thi ${params.type} môn ${params.subject} (${params.grade}), bộ sách ${params.book}. 

Nội dung kiến thức trọng tâm: ${params.topic}. 
Thời gian làm bài: ${params.config.duration} phút.

YÊU CẦU NGHIÊM NGẶT VỀ CẤU TRÚC VÀ NỘI DUNG CỦA TẤT CẢ CÁC OUTPUT SAU:

**I. MA TRẬN ĐỀ KIỂM TRA ĐỊNH KỲ (output field: \`matrixRows\` và các trường liên quan):**
1.  **Cấu trúc Ma trận:** Tạo ma trận theo đúng mẫu chuẩn của Công văn 7991/BGDĐT-GDTrH, với các cột "Mức độ đánh giá" được chia thành "TNKQ" (Nhiều lựa chọn, Đúng-Sai, Trả lời ngắn) và "Tự luận", và mỗi dạng câu hỏi này lại được chia nhỏ thành "Nhận biết", "Thông hiểu", "Vận dụng".
2.  **Đơn vị hiển thị:** Trong mỗi ô của ma trận, cung cấp **số lượng câu hỏi** và **điểm số tương ứng**.
3.  **Điểm cho từng dạng câu hỏi (để tính điểm số trong ma trận - output field: \`pointsPerQuestion\`):**
    *   Trắc nghiệm nhiều phương án (Part 1): 0.25 điểm/câu.
    *   Trắc nghiệm Đúng/Sai (Part 2): 0.25 điểm/ý (mỗi câu Part 2 có 4 ý nhỏ, tổng 1 điểm/câu).
    *   Trắc nghiệm trả lời ngắn (Part 3): 0.5 điểm/câu.
    *   Tự luận (Part 4): 3.0 điểm/câu.
4.  **Tỉ lệ mức độ nhận thức tổng thể cho toàn bài (PHẢI TUÂN THỦ TUYỆT ĐỐI - output field: \`overallTargetPercentages\`):**
    *   Nhận biết (NB): 40%
    *   Thông hiểu (TH): 30%
    *   Vận dụng (VD): 20%
    *   Vận dụng cao (VDC): 10%
    LƯU Ý: Đối với các ô chi tiết trong ma trận (theo dạng câu hỏi), câu hỏi ở mức độ Vận dụng cao sẽ được tính vào cột "Vận dụng". Tuy nhiên, tổng thể toàn bài phải đảm bảo đúng tỉ lệ VDC là 10%.
5.  **Cấu trúc đề dự kiến theo phần:** ${params.config.part1Count} câu Part 1 (Trắc nghiệm nhiều phương án), ${params.config.part2Count} câu Part 2 (Trắc nghiệm Đúng/Sai), ${params.config.part3Count} câu Part 3 (Trắc nghiệm trả lời ngắn), ${params.config.part4Count} câu Part 4 (Tự luận). Các số lượng này PHẢI được phản ánh chính xác trong tổng số câu của ma trận.

**II. BẢN ĐẶC TẢ CHI TIẾT DẠNG DANH SÁCH CÂU HỎI (output field: \`specification\`):**
1.  **Độ chi tiết:** Mỗi dòng phải mô tả rõ ràng: Phần, phạm vi câu hỏi (ví dụ: "Câu 1-3"), Nội dung kiến thức, đơn vị kiến thức cụ thể, các năng lực thành phần của môn ${params.subject} (ví dụ: nhận thức sinh học, tìm hiểu thế giới sống, vận dụng kiến thức kỹ năng) mà câu hỏi tương ứng đánh giá, và Mức độ nhận thức.
2.  **Yêu cầu cần đạt:** Cụ thể, bám sát thông tư 32/2018 chương trình GDPT.
3.  **Số lượng dòng:** Phải có đúng ${params.config.part1Count + params.config.part2Count + params.config.part3Count + params.config.part4Count} dòng tương ứng với tổng số câu hỏi.

**III. BẢN ĐẶC TẢ TỔNG HỢP DẠNG BẢNG (output field: \`detailedSpecificationTable\`):**
1.  **Cấu trúc bảng:** Phải tuân thủ MẪU CỦA CÔNG VĂN 7991/BGDĐT-GDTrH cho bản đặc tả dạng bảng.
    *   Cột đầu tiên là "STT", "Chủ đề/Chương".
    *   Cột thứ hai là "Nội dung/Đơn vị kiến thức".
    *   Cột thứ ba là "Yêu cầu cần đạt". Cột này sẽ chứa các dòng con như "- Biết...", "- Hiểu...", "- Vận dụng..." cho mỗi nội dung kiến thức.
    *   Các cột tiếp theo là "Số câu hỏi ở các mức độ đánh giá", được chia thành "TNKQ" (Nhiều lựa chọn, Đúng-Sai, Trả lời ngắn) và "Tự luận".
    *   **Trong mỗi ô dữ liệu (TD) tương ứng với (Yêu cầu cần đạt x Dạng câu hỏi x Mức độ nhận thức), cung cấp số lượng câu hỏi.**
        *   Ví dụ: Nếu Yêu cầu cần đạt là "- Biết", thì số câu hỏi sẽ được điền vào cột "Biết" của từng dạng câu hỏi, các cột "Hiểu" và "Vận dụng" của dạng câu hỏi đó sẽ trống.
2.  **Tính toán tổng cộng ở cuối bảng:**
    *   Hàng "Tổng số câu": Cung cấp tổng số câu của toàn bài theo từng mức độ nhận thức (Biết, Hiểu, Vận dụng) TỔNG THỂ, không phải theo từng dạng câu hỏi.
    *   Hàng "Tổng số điểm": Tính tổng điểm cho từng dạng câu hỏi (Nhiều lựa chọn, Đúng-Sai, Trả lời ngắn, Tự luận) dựa trên số câu hỏi và \`pointsPerQuestion\` đã định nghĩa ở mục I.3.
    *   Hàng "Tỉ lệ % điểm": Tính tỉ lệ phần trăm điểm của mỗi dạng câu hỏi so với tổng điểm toàn bài.
    *   Các giá trị này phải được cung cấp trong các trường \`totalScoresPerQuestionType\`, \`percentageScoresPerQuestionType\` và \`totalQuestionsPerCognitiveLevel\` của \`detailedSpecificationTable\`.
3.  **Phân bổ nội dung và tính nhất quán:** Số câu hỏi trong bảng đặc tả này phải nhất quán với số câu hỏi trong Ma trận và Bản đặc tả chi tiết dạng danh sách.

**YÊU CẦU CHUNG:**
*   **Tích hợp thực tiễn địa phương:** Đưa vào các tình huống thực tiễn đặc thù của môn ${params.subject} tại Việt Nam và Thanh Hóa (đặc biệt vùng Yên Định như thâm canh lúa, nuôi trồng thủy sản nước ngọt, cây ăn quả đặc sản) một cách phù hợp.
*   **Phong cách:** Khoa học, ngắn gọn, trình bày bảng biểu rõ ràng, sử dụng đúng thuật ngữ chuyên ngành theo quy định của BGDĐT.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: matrixSpecSchema,
      thinkingConfig: { thinkingBudget: 4000 }
    },
  });

  const text = response.text;
  if (!text) throw new Error("AI did not return any text for Matrix/Spec.");
  // Add type assertion to ensure `result` has the expected properties
  const result = JSON.parse(text) as GeminiMatrixAndSpecResponse;
  
  // Return the new structure
  return {
    title: result.title,
    matrix: { // Ensure the matrix object is structured correctly as DetailedExamMatrix
      title: result.title,
      matrixRows: result.matrixRows,
      overallTargetPercentages: result.overallTargetPercentages,
      pointsPerQuestion: result.pointsPerQuestion,
    },
    // Extract specification from the parsed result
    specification: result.specification,
    detailedSpecificationTable: result.detailedSpecificationTable, // Extract the new summary table
  };
}

export async function generateFinalExam(params: {
  packageInfo: { grade: Grade; subject: Subject; type: ExamType; book: BookSeries; title: string };
  matrix: DetailedExamMatrix; // Updated type
  specification: ExamSpec[];
  config: any;
}): Promise<ExamData> {
  const prompt = `BẠN LÀ CHUYÊN GIA BIÊN SOẠN ĐỀ THI CHUẨN CÔNG VĂN 7991/BGDĐT-GDTrH CHO TRƯỜNG THPT YÊN ĐỊNH 1. 
HÃY SOẠN ĐỀ THI CHÍNH THỨC MÔN ${params.packageInfo.subject} DỰA TRÊN BẢN ĐẶC TẢ VÀ MA TRẬN ĐÃ CUNG CẤP:
  
MA TRẬN: ${JSON.stringify(params.matrix)}
BẢN ĐẶC TẢ CHI TIẾT: ${JSON.stringify(params.specification)}
  
QUY TẮC VÀ YÊU CẦU NGHIÊM NGẶT ĐỐI VỚI ĐỀ THI:
1.  **KHỚP LỆNH TUYỆT ĐỐI:** Tạo đúng số lượng câu hỏi theo từng phần và từng mức độ nhận thức như đã quy định trong Bản đặc tả.
2.  **PHẦN I (Trắc nghiệm nhiều phương án):** Mỗi câu hỏi phải có đúng 4 phương án (A, B, C, D) và chỉ 1 phương án là đáp án đúng duy nhất.
3.  **PHẦN II (Trắc nghiệm Đúng/Sai):** Mỗi câu hỏi phải có 4 ý (a, b, c, d). Các ý này phải ĐỘC LẬP HOÀN TOÀN về mặt kiến thức, không được gợi ý hoặc suy luận lẫn nhau. Đảm bảo tính phân hóa cao.
4.  **Tích hợp thực tiễn địa phương sâu sắc:** Lồng ghép các vấn đề thực tiễn của ngành ${params.packageInfo.subject} tại Thanh Hóa, đặc biệt vùng Yên Định (ví dụ: kỹ thuật bón phân cho lúa, mô hình chăn nuôi gia súc vùng trung du, ứng dụng công nghệ sinh học trong bảo quản nông sản sau thu hoạch) vào nội dung câu hỏi một cách tự nhiên và khoa học.
5.  **Chất lượng khoa học và sư phạm:**
    *   Văn phong câu hỏi rõ ràng, tường minh, không gây hiểu lầm.
    *   Đáp án phải chính xác 100%.
    *   Cung cấp HƯỚNG DẪN CHẤM (RUBRIC) CHI TIẾT và khoa học cho các câu hỏi tự luận (Phần IV), không chỉ là một đáp án ngắn gọn. Rubric phải bao gồm các ý chính cần đạt và cách phân chia điểm hợp lý.
6.  **Định dạng đầu ra:** Trả về dữ liệu JSON theo đúng cấu trúc schema đã được định nghĩa.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: examContentSchema
    },
  });

  const text = response.text;
  if (!text) throw new Error("AI did not return any text for Exam Content.");
  const raw = JSON.parse(text);
  return { ...raw, code: "101" };
}
