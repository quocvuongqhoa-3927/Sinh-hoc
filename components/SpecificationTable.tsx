
import React from 'react';
import { DetailedSpecificationTable, DetailedSpecificationTableRow, SpecificationTopicContentRow, SpecificationLearningOutcomeDetail } from '../types';

interface SpecificationTableProps {
  specificationTable: DetailedSpecificationTable;
}

export const SpecificationTable: React.FC<SpecificationTableProps> = ({ specificationTable }) => {
  const { tableRows, totalScoresPerQuestionType, percentageScoresPerQuestionType, totalQuestionsPerCognitiveLevel } = specificationTable;

  // Function to determine if a value should be displayed in a cognitive level cell
  const renderCognitiveLevelCount = (actualLevel: 'Biết' | 'Hiểu' | 'Vận dụng', targetLevel: 'Biết' | 'Hiểu' | 'Vận dụng', count: number) => {
    if (actualLevel === targetLevel && count > 0) {
      return count;
    }
    return '';
  };
  
  return (
    <div className="mt-8 mb-8 overflow-x-auto">
      <h3 className="text-lg font-bold text-center uppercase mb-4">BẢN ĐẶC TẢ ĐỀ KIỂM TRA ĐỊNH KỲ</h3>
      <table className="min-w-full border-collapse border border-slate-800 text-sm">
        <thead>
          <tr className="bg-slate-100 font-bold text-center">
            <th className="border border-slate-800 p-2" rowSpan={3}>STT</th>
            <th className="border border-slate-800 p-2" rowSpan={3}>Chủ đề/Chương</th>
            <th className="border border-slate-800 p-2" rowSpan={3}>Nội dung/Đơn vị kiến thức</th>
            <th className="border border-slate-800 p-2" rowSpan={3}>Yêu cầu cần đạt</th>
            <th className="border border-slate-800 p-2" colSpan={12}>Số câu hỏi ở các mức độ đánh giá</th>
          </tr>
          <tr className="bg-slate-50 text-[10px] font-bold">
            <th className="border border-slate-800 p-2" colSpan={9}>TNKQ</th>
            <th className="border border-slate-800 p-2" colSpan={3}>Tự luận</th>
          </tr>
          <tr className="bg-slate-50 text-[9px] font-bold">
            <th className="border border-slate-800 p-1" colSpan={3}>Nhiều lựa chọn</th>
            <th className="border border-slate-800 p-1" colSpan={3}>"Đúng – Sai"</th>
            <th className="border border-slate-800 p-1" colSpan={3}>Trả lời ngắn</th>
            <th className="border border-slate-800 p-1" colSpan={3}>Tự luận</th> {/* Changed from Vận dụng to Tự luận consistent with Matrix */}
          </tr>
          <tr className="bg-slate-50 text-[9px] font-bold">
            {/* Empty cells for STT, Chủ đề/Chương, Nội dung/Đơn vị kiến thức, Yêu cầu cần đạt */}
            <th className="border border-slate-800 p-1"></th>
            <th className="border border-slate-800 p-1"></th>
            <th className="border border-slate-800 p-1"></th>
            <th className="border border-slate-800 p-1"></th>
            {/* Mức độ đánh giá for each question type */}
            <th className="border border-slate-800 p-1 text-center">Biết</th>
            <th className="border border-slate-800 p-1 text-center">Hiểu</th>
            <th className="border border-slate-800 p-1 text-center">Vận dụng</th>
            <th className="border border-slate-800 p-1 text-center">Biết</th>
            <th className="border border-slate-800 p-1 text-center">Hiểu</th>
            <th className="border border-slate-800 p-1 text-center">Vận dụng</th>
            <th className="border border-slate-800 p-1 text-center">Biết</th>
            <th className="border border-slate-800 p-1 text-center">Hiểu</th>
            <th className="border border-slate-800 p-1 text-center">Vận dụng</th>
            <th className="border border-slate-800 p-1 text-center">Biết</th>
            <th className="border border-slate-800 p-1 text-center">Hiểu</th>
            <th className="border border-slate-800 p-1 text-center">Vận dụng</th>
          </tr>
        </thead>
        <tbody>
          {tableRows.map((row, rowIdx) => (
            row.contentRows.map((contentRow, contentRowIdx) => (
              contentRow.learningOutcomes.map((loDetail, loIdx) => (
                <tr key={`${rowIdx}-${contentRowIdx}-${loIdx}`}>
                  {contentRowIdx === 0 && loIdx === 0 && (
                    <td className="border border-slate-800 p-2 text-center font-bold" rowSpan={row.contentRows.reduce((sum, cr) => sum + cr.learningOutcomes.length, 0)}>
                      {row.stt}
                    </td>
                  )}
                  {contentRowIdx === 0 && loIdx === 0 && (
                    <td className="border border-slate-800 p-2 font-medium" rowSpan={row.contentRows.reduce((sum, cr) => sum + cr.learningOutcomes.length, 0)}>
                      {row.chapter}
                    </td>
                  )}
                  {loIdx === 0 && (
                    <td className="border border-slate-800 p-2 font-medium" rowSpan={contentRow.learningOutcomes.length}>
                      {contentRow.topicContent}
                    </td>
                  )}
                  <td className="border border-slate-800 p-2 italic text-slate-700">
                    - {loDetail.level}
                  </td>
                  {/* Question Counts for each type and cognitive level */}
                  {/* Nhiều lựa chọn */}
                  <td className="border border-slate-800 p-1 text-center">{renderCognitiveLevelCount(loDetail.level, 'Biết', loDetail.questionCounts.multipleChoice)}</td>
                  <td className="border border-slate-800 p-1 text-center">{renderCognitiveLevelCount(loDetail.level, 'Hiểu', loDetail.questionCounts.multipleChoice)}</td>
                  <td className="border border-slate-800 p-1 text-center">{renderCognitiveLevelCount(loDetail.level, 'Vận dụng', loDetail.questionCounts.multipleChoice)}</td>
                  {/* Đúng-Sai */}
                  <td className="border border-slate-800 p-1 text-center">{renderCognitiveLevelCount(loDetail.level, 'Biết', loDetail.questionCounts.trueFalse)}</td>
                  <td className="border border-slate-800 p-1 text-center">{renderCognitiveLevelCount(loDetail.level, 'Hiểu', loDetail.questionCounts.trueFalse)}</td>
                  <td className="border border-slate-800 p-1 text-center">{renderCognitiveLevelCount(loDetail.level, 'Vận dụng', loDetail.questionCounts.trueFalse)}</td>
                  {/* Trả lời ngắn */}
                  <td className="border border-slate-800 p-1 text-center">{renderCognitiveLevelCount(loDetail.level, 'Biết', loDetail.questionCounts.shortAnswer)}</td>
                  <td className="border border-slate-800 p-1 text-center">{renderCognitiveLevelCount(loDetail.level, 'Hiểu', loDetail.questionCounts.shortAnswer)}</td>
                  <td className="border border-slate-800 p-1 text-center">{renderCognitiveLevelCount(loDetail.level, 'Vận dụng', loDetail.questionCounts.shortAnswer)}</td>
                  {/* Tự luận */}
                  <td className="border border-slate-800 p-1 text-center">{renderCognitiveLevelCount(loDetail.level, 'Biết', loDetail.questionCounts.essay)}</td>
                  <td className="border border-slate-800 p-1 text-center">{renderCognitiveLevelCount(loDetail.level, 'Hiểu', loDetail.questionCounts.essay)}</td>
                  <td className="border border-slate-800 p-1 text-center">{renderCognitiveLevelCount(loDetail.level, 'Vận dụng', loDetail.questionCounts.essay)}</td>
                </tr>
              ))
            ))
          ))}
          {/* Footer Rows */}
          <tr className="bg-slate-100 font-bold">
            <td className="border border-slate-800 p-2 text-center" colSpan={4}>Tổng số câu</td>
            {/* Tổng số câu theo từng mức độ nhận thức */}
            <td className="border border-slate-800 p-1 text-center" colSpan={3}>{totalQuestionsPerCognitiveLevel['Biết']}</td>
            <td className="border border-slate-800 p-1 text-center" colSpan={3}>{totalQuestionsPerCognitiveLevel['Hiểu']}</td>
            <td className="border border-slate-800 p-1 text-center" colSpan={3}>{totalQuestionsPerCognitiveLevel['Vận dụng']}</td>
            <td className="border border-slate-800 p-1 text-center" colSpan={3}></td> {/* Span for the overall total if needed, or simply empty */}
          </tr>
          <tr className="bg-slate-100 font-bold">
            <td className="border border-slate-800 p-2 text-center" colSpan={4}>Tổng số điểm</td>
            <td className="border border-slate-800 p-1 text-center">{totalScoresPerQuestionType.multipleChoice.toFixed(1)}</td>
            <td className="border border-slate-800 p-1 text-center" colSpan={3}>{totalScoresPerQuestionType.trueFalse.toFixed(1)}</td>
            <td className="border border-slate-800 p-1 text-center" colSpan={3}>{totalScoresPerQuestionType.shortAnswer.toFixed(1)}</td>
            <td className="border border-slate-800 p-1 text-center" colSpan={3}>{totalScoresPerQuestionType.essay.toFixed(1)}</td>
          </tr>
          <tr className="bg-slate-100 font-bold">
            <td className="border border-slate-800 p-2 text-center" colSpan={4}>Tỉ lệ % điểm</td>
            <td className="border border-slate-800 p-1 text-center">{percentageScoresPerQuestionType.multipleChoice.toFixed(0)}%</td>
            <td className="border border-slate-800 p-1 text-center" colSpan={3}>{percentageScoresPerQuestionType.trueFalse.toFixed(0)}%</td>
            <td className="border border-slate-800 p-1 text-center" colSpan={3}>{percentageScoresPerQuestionType.shortAnswer.toFixed(0)}%</td>
            <td className="border border-slate-800 p-1 text-center" colSpan={3}>{percentageScoresPerQuestionType.essay.toFixed(0)}%</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};
