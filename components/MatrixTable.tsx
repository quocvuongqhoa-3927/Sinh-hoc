
import React from 'react';
import { DetailedExamMatrix, ExamMatrixTopicRow } from '../types';

interface MatrixTableProps {
  matrix: DetailedExamMatrix;
}

export const MatrixTable: React.FC<MatrixTableProps> = ({ matrix }) => {
  const { matrixRows, overallTargetPercentages, pointsPerQuestion } = matrix;

  // Helper function to sum up counts or scores for a specific level across all question types for a row
  const sumLevel = (row: ExamMatrixTopicRow, level: 'nb' | 'th' | 'vd', type: 'counts' | 'scores') => {
    return (
      row.tnkq_multipleChoice_counts[level] * (type === 'counts' ? 1 : 0) +
      row.tnkq_multipleChoice_scores[level] * (type === 'scores' ? 1 : 0) +
      row.tnkq_trueFalse_counts[level] * (type === 'counts' ? 1 : 0) +
      row.tnkq_trueFalse_scores[level] * (type === 'scores' ? 1 : 0) +
      row.tnkq_shortAnswer_counts[level] * (type === 'counts' ? 1 : 0) +
      row.tnkq_shortAnswer_scores[level] * (type === 'scores' ? 1 : 0) +
      row.essay_counts[level] * (type === 'counts' ? 1 : 0) +
      row.essay_scores[level] * (type === 'scores' ? 1 : 0)
    );
  };

  // Calculate totals for the footer rows
  const totals = matrixRows.reduce((acc, row) => {
    // Total questions per question type and level
    acc.tnkq_multipleChoice_counts.nb += row.tnkq_multipleChoice_counts.nb;
    acc.tnkq_multipleChoice_counts.th += row.tnkq_multipleChoice_counts.th;
    acc.tnkq_multipleChoice_counts.vd += row.tnkq_multipleChoice_counts.vd;

    acc.tnkq_trueFalse_counts.nb += row.tnkq_trueFalse_counts.nb;
    acc.tnkq_trueFalse_counts.th += row.tnkq_trueFalse_counts.th;
    acc.tnkq_trueFalse_counts.vd += row.tnkq_trueFalse_counts.vd;

    acc.tnkq_shortAnswer_counts.nb += row.tnkq_shortAnswer_counts.nb;
    acc.tnkq_shortAnswer_counts.th += row.tnkq_shortAnswer_counts.th;
    acc.tnkq_shortAnswer_counts.vd += row.tnkq_shortAnswer_counts.vd;

    acc.essay_counts.nb += row.essay_counts.nb;
    acc.essay_counts.th += row.essay_counts.th;
    acc.essay_counts.vd += row.essay_counts.vd;

    // Total scores per question type and level
    acc.tnkq_multipleChoice_scores.nb += row.tnkq_multipleChoice_scores.nb;
    acc.tnkq_multipleChoice_scores.th += row.tnkq_multipleChoice_scores.th;
    acc.tnkq_multipleChoice_scores.vd += row.tnkq_multipleChoice_scores.vd;

    acc.tnkq_trueFalse_scores.nb += row.tnkq_trueFalse_scores.nb;
    acc.tnkq_trueFalse_scores.th += row.tnkq_trueFalse_scores.th;
    acc.tnkq_trueFalse_scores.vd += row.tnkq_trueFalse_scores.vd;

    acc.tnkq_shortAnswer_scores.nb += row.tnkq_shortAnswer_scores.nb;
    acc.tnkq_shortAnswer_scores.th += row.tnkq_shortAnswer_scores.th;
    acc.tnkq_shortAnswer_scores.vd += row.tnkq_shortAnswer_scores.vd;

    acc.essay_scores.nb += row.essay_scores.nb;
    acc.essay_scores.th += row.essay_scores.th;
    acc.essay_scores.vd += row.essay_scores.vd;

    return acc;
  }, {
    tnkq_multipleChoice_counts: { nb: 0, th: 0, vd: 0 },
    tnkq_trueFalse_counts: { nb: 0, th: 0, vd: 0 },
    tnkq_shortAnswer_counts: { nb: 0, th: 0, vd: 0 },
    essay_counts: { nb: 0, th: 0, vd: 0 },
    tnkq_multipleChoice_scores: { nb: 0, th: 0, vd: 0 },
    tnkq_trueFalse_scores: { nb: 0, th: 0, vd: 0 },
    tnkq_shortAnswer_scores: { nb: 0, th: 0, vd: 0 },
    essay_scores: { nb: 0, th: 0, vd: 0 },
  });

  // Calculate overall totals
  const totalQuestionsOverall = 
    totals.tnkq_multipleChoice_counts.nb + totals.tnkq_multipleChoice_counts.th + totals.tnkq_multipleChoice_counts.vd +
    totals.tnkq_trueFalse_counts.nb + totals.tnkq_trueFalse_counts.th + totals.tnkq_trueFalse_counts.vd +
    totals.tnkq_shortAnswer_counts.nb + totals.tnkq_shortAnswer_counts.th + totals.tnkq_shortAnswer_counts.vd +
    totals.essay_counts.nb + totals.essay_counts.th + totals.essay_counts.vd;

  const totalScoreOverall = 
    totals.tnkq_multipleChoice_scores.nb + totals.tnkq_multipleChoice_scores.th + totals.tnkq_multipleChoice_scores.vd +
    totals.tnkq_trueFalse_scores.nb + totals.tnkq_trueFalse_scores.th + totals.tnkq_trueFalse_scores.vd +
    totals.tnkq_shortAnswer_scores.nb + totals.tnkq_shortAnswer_scores.th + totals.tnkq_shortAnswer_scores.vd +
    totals.essay_scores.nb + totals.essay_scores.th + totals.essay_scores.vd;

  // Calculate percentages for the bottom row
  const overallNBScores = totals.tnkq_multipleChoice_scores.nb + totals.tnkq_trueFalse_scores.nb + totals.tnkq_shortAnswer_scores.nb + totals.essay_scores.nb;
  const overallTHScores = totals.tnkq_multipleChoice_scores.th + totals.tnkq_trueFalse_scores.th + totals.tnkq_shortAnswer_scores.th + totals.essay_scores.th;
  const overallVDScores = totals.tnkq_multipleChoice_scores.vd + totals.tnkq_trueFalse_scores.vd + totals.tnkq_shortAnswer_scores.vd + totals.essay_scores.vd;
  
  // Note: VDC is handled as a separate target percentage, questions fall under VD counts/scores
  // So, the total VD score for percentage calculation should be (actual VD + VDC portion based on target)
  // For simplicity and alignment with CV 7991 image, we'll calculate percentages based on explicit NB, TH, VD scores.
  // The AI's job is to ensure overallTargetPercentages are met through the question distribution.
  const actualVDScoresForPercentage = overallVDScores - (totalScoreOverall * overallTargetPercentages.vdc / 100); // Attempt to back out VDC
  const actualVDCScore = totalScoreOverall * overallTargetPercentages.vdc / 100;


  const renderCountAndScore = (count: number, score: number) => {
    if (count === 0 && score === 0) return '';
    return <>{count}{count > 0 && score > 0 ? <span className="text-[9px] font-normal text-slate-500 italic"> ({score.toFixed(1)})</span> : ''}</>;
  };
  
  return (
    <div className="mt-8 mb-8 overflow-x-auto">
      <h3 className="text-lg font-bold mb-4 text-center uppercase">MA TRẬN ĐỀ KIỂM TRA ĐỊNH KỲ</h3>
      <table className="min-w-full border-collapse border border-slate-800 text-sm">
        <thead>
          <tr className="bg-slate-100 font-bold">
            <th className="border border-slate-800 p-2 text-center" rowSpan={3}>STT</th>
            <th className="border border-slate-800 p-2 text-center" rowSpan={3}>Chủ đề/Đơn vị kiến thức</th>
            <th className="border border-slate-800 p-2 text-center" colSpan={12}>Mức độ đánh giá</th>
            <th className="border border-slate-800 p-2 text-center" colSpan={4}>Tổng</th>
            <th className="border border-slate-800 p-2 text-center" rowSpan={3}>Tỉ lệ % điểm</th>
          </tr>
          <tr className="bg-slate-50 text-[10px] font-bold">
            <th className="border border-slate-800 p-2 text-center" colSpan={9}>TNKQ</th>
            <th className="border border-slate-800 p-2 text-center" colSpan={3}>Tự luận</th>
            <th className="border border-slate-800 p-2 text-center" rowSpan={2}>Tổng số câu</th>
            <th className="border border-slate-800 p-2 text-center" rowSpan={2}>Tổng số điểm</th>
            <th className="border border-slate-800 p-2 text-center" colSpan={2}>Tỉ lệ % điểm</th>
          </tr>
          <tr className="bg-slate-50 text-[9px] font-bold">
            <th className="border border-slate-800 p-1 text-center" colSpan={3}>Nhiều lựa chọn</th>
            <th className="border border-slate-800 p-1 text-center" colSpan={3}>"Đúng – Sai"</th>
            <th className="border border-slate-800 p-1 text-center" colSpan={3}>Trả lời ngắn</th>
            <th className="border border-slate-800 p-1 text-center" colSpan={3}>Vận dụng</th>
            <th className="border border-slate-800 p-1 text-center">TNKQ</th>
            <th className="border border-slate-800 p-1 text-center">Tự luận</th>
          </tr>
          <tr className="bg-slate-50 text-[9px] font-bold">
            <th className="border border-slate-800 p-1 text-center">(n)</th>
            <th className="border border-slate-800 p-1 text-center">(n)</th>
            <th className="border border-slate-800 p-1 text-center">(n)</th>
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
            <th className="border border-slate-800 p-1 text-center"></th>
            <th className="border border-slate-800 p-1 text-center"></th>
            <th className="border border-slate-800 p-1 text-center"></th>
            <th className="border border-slate-800 p-1 text-center"></th>
          </tr>
        </thead>
        <tbody>
          {matrixRows.map((row, idx) => {
            const totalQuestionsRow = 
              row.tnkq_multipleChoice_counts.nb + row.tnkq_multipleChoice_counts.th + row.tnkq_multipleChoice_counts.vd +
              row.tnkq_trueFalse_counts.nb + row.tnkq_trueFalse_counts.th + row.tnkq_trueFalse_counts.vd +
              row.tnkq_shortAnswer_counts.nb + row.tnkq_shortAnswer_counts.th + row.tnkq_shortAnswer_counts.vd +
              row.essay_counts.nb + row.essay_counts.th + row.essay_counts.vd;

            const totalScoresRow = 
              row.tnkq_multipleChoice_scores.nb + row.tnkq_multipleChoice_scores.th + row.tnkq_multipleChoice_scores.vd +
              row.tnkq_trueFalse_scores.nb + row.tnkq_trueFalse_scores.th + row.tnkq_trueFalse_scores.vd +
              row.tnkq_shortAnswer_scores.nb + row.tnkq_shortAnswer_scores.th + row.tnkq_shortAnswer_scores.vd +
              row.essay_scores.nb + row.essay_scores.th + row.essay_scores.vd;

            return (
              <tr key={idx}>
                <td className="border border-slate-800 p-2 text-center font-bold">{row.stt}</td>
                <td className="border border-slate-800 p-2 font-medium">{row.topic}</td>
                {/* TNKQ - Nhiều lựa chọn */}
                <td className="border border-slate-800 p-1 text-center">{renderCountAndScore(row.tnkq_multipleChoice_counts.nb, row.tnkq_multipleChoice_scores.nb)}</td>
                <td className="border border-slate-800 p-1 text-center">{renderCountAndScore(row.tnkq_multipleChoice_counts.th, row.tnkq_multipleChoice_scores.th)}</td>
                <td className="border border-slate-800 p-1 text-center">{renderCountAndScore(row.tnkq_multipleChoice_counts.vd, row.tnkq_multipleChoice_scores.vd)}</td>
                {/* TNKQ - Đúng – Sai */}
                <td className="border border-slate-800 p-1 text-center">{renderCountAndScore(row.tnkq_trueFalse_counts.nb, row.tnkq_trueFalse_scores.nb)}</td>
                <td className="border border-slate-800 p-1 text-center">{renderCountAndScore(row.tnkq_trueFalse_counts.th, row.tnkq_trueFalse_scores.th)}</td>
                <td className="border border-slate-800 p-1 text-center">{renderCountAndScore(row.tnkq_trueFalse_counts.vd, row.tnkq_trueFalse_scores.vd)}</td>
                {/* TNKQ - Trả lời ngắn */}
                <td className="border border-slate-800 p-1 text-center">{renderCountAndScore(row.tnkq_shortAnswer_counts.nb, row.tnkq_shortAnswer_scores.nb)}</td>
                <td className="border border-slate-800 p-1 text-center">{renderCountAndScore(row.tnkq_shortAnswer_counts.th, row.tnkq_shortAnswer_scores.th)}</td>
                <td className="border border-slate-800 p-1 text-center">{renderCountAndScore(row.tnkq_shortAnswer_counts.vd, row.tnkq_shortAnswer_scores.vd)}</td>
                {/* Tự luận */}
                <td className="border border-slate-800 p-1 text-center">{renderCountAndScore(row.essay_counts.nb, row.essay_scores.nb)}</td>
                <td className="border border-slate-800 p-1 text-center">{renderCountAndScore(row.essay_counts.th, row.essay_scores.th)}</td>
                <td className="border border-slate-800 p-1 text-center">{renderCountAndScore(row.essay_counts.vd, row.essay_scores.vd)}</td>
                {/* Tổng */}
                <td className="border border-slate-800 p-1 text-center font-bold">{totalQuestionsRow > 0 ? totalQuestionsRow : ''}</td>
                <td className="border border-slate-800 p-1 text-center font-bold">{totalScoresRow > 0 ? totalScoresRow.toFixed(1) : ''}</td>
                {/* Tỉ lệ % điểm (trong tổng số điểm của cả bài) */}
                <td className="border border-slate-800 p-1 text-center">{(totalScoreOverall > 0 ? (totalScoresRow / totalScoreOverall * 100) : 0).toFixed(0)}%</td>
              </tr>
            );
          })}
          {/* Footer Rows */}
          <tr className="bg-slate-100 font-bold">
            <td className="border border-slate-800 p-2 text-center" colSpan={2}>Tổng số câu</td>
            {/* TNKQ - Nhiều lựa chọn */}
            <td className="border border-slate-800 p-1 text-center">{totals.tnkq_multipleChoice_counts.nb}</td>
            <td className="border border-slate-800 p-1 text-center">{totals.tnkq_multipleChoice_counts.th}</td>
            <td className="border border-slate-800 p-1 text-center">{totals.tnkq_multipleChoice_counts.vd}</td>
            {/* TNKQ - Đúng – Sai */}
            <td className="border border-slate-800 p-1 text-center">{totals.tnkq_trueFalse_counts.nb}</td>
            <td className="border border-slate-800 p-1 text-center">{totals.tnkq_trueFalse_counts.th}</td>
            <td className="border border-slate-800 p-1 text-center">{totals.tnkq_trueFalse_counts.vd}</td>
            {/* TNKQ - Trả lời ngắn */}
            <td className="border border-slate-800 p-1 text-center">{totals.tnkq_shortAnswer_counts.nb}</td>
            <td className="border border-slate-800 p-1 text-center">{totals.tnkq_shortAnswer_counts.th}</td>
            <td className="border border-slate-800 p-1 text-center">{totals.tnkq_shortAnswer_counts.vd}</td>
            {/* Tự luận */}
            <td className="border border-slate-800 p-1 text-center">{totals.essay_counts.nb}</td>
            <td className="border border-slate-800 p-1 text-center">{totals.essay_counts.th}</td>
            <td className="border border-slate-800 p-1 text-center">{totals.essay_counts.vd}</td>
            {/* Tổng */}
            <td className="border border-slate-800 p-1 text-center">{totalQuestionsOverall}</td>
            <td className="border border-slate-800 p-1 text-center" colSpan={3}></td> {/* Span for scores and percentages */}
          </tr>
          <tr className="bg-slate-100 font-bold">
            <td className="border border-slate-800 p-2 text-center" colSpan={2}>Tổng số điểm</td>
            {/* TNKQ - Nhiều lựa chọn */}
            <td className="border border-slate-800 p-1 text-center">{totals.tnkq_multipleChoice_scores.nb.toFixed(1)}</td>
            <td className="border border-slate-800 p-1 text-center">{totals.tnkq_multipleChoice_scores.th.toFixed(1)}</td>
            <td className="border border-slate-800 p-1 text-center">{totals.tnkq_multipleChoice_scores.vd.toFixed(1)}</td>
            {/* TNKQ - Đúng – Sai */}
            <td className="border border-slate-800 p-1 text-center">{totals.tnkq_trueFalse_scores.nb.toFixed(1)}</td>
            <td className="border border-slate-800 p-1 text-center">{totals.tnkq_trueFalse_scores.th.toFixed(1)}</td>
            <td className="border border-slate-800 p-1 text-center">{totals.tnkq_trueFalse_scores.vd.toFixed(1)}</td>
            {/* TNKQ - Trả lời ngắn */}
            <td className="border border-slate-800 p-1 text-center">{totals.tnkq_shortAnswer_scores.nb.toFixed(1)}</td>
            <td className="border border-slate-800 p-1 text-center">{totals.tnkq_shortAnswer_scores.th.toFixed(1)}</td>
            <td className="border border-slate-800 p-1 text-center">{totals.tnkq_shortAnswer_scores.vd.toFixed(1)}</td>
            {/* Tự luận */}
            <td className="border border-slate-800 p-1 text-center">{totals.essay_scores.nb.toFixed(1)}</td>
            <td className="border border-slate-800 p-1 text-center">{totals.essay_scores.th.toFixed(1)}</td>
            <td className="border border-slate-800 p-1 text-center">{totals.essay_scores.vd.toFixed(1)}</td>
            {/* Tổng */}
            <td className="border border-slate-800 p-1 text-center">{totalScoreOverall.toFixed(1)}</td>
            <td className="border border-slate-800 p-1 text-center">{(totalScoreOverall > 0 ? (overallNBScores / totalScoreOverall * 100) : 0).toFixed(0)}%</td>
            <td className="border border-slate-800 p-1 text-center">{(totalScoreOverall > 0 ? (overallTHScores / totalScoreOverall * 100) : 0).toFixed(0)}%</td>
            <td className="border border-slate-800 p-1 text-center">{(totalScoreOverall > 0 ? (overallVDScores / totalScoreOverall * 100) : 0).toFixed(0)}%</td>
            <td className="border border-slate-800 p-1 text-center">{(totalScoreOverall > 0 ? (actualVDCScore / totalScoreOverall * 100) : 0).toFixed(0)}%</td>
          </tr>
          <tr className="bg-slate-100 font-bold">
            <td className="border border-slate-800 p-2 text-center" colSpan={2}>Tỉ lệ % điểm</td>
            {/* TNKQ - Nhiều lựa chọn */}
            <td className="border border-slate-800 p-1 text-center">{(totalScoreOverall > 0 ? (totals.tnkq_multipleChoice_scores.nb + totals.tnkq_multipleChoice_scores.th + totals.tnkq_multipleChoice_scores.vd) / totalScoreOverall * 100 : 0).toFixed(0)}%</td>
            <td className="border border-slate-800 p-1 text-center"></td>
            <td className="border border-slate-800 p-1 text-center"></td>
            {/* TNKQ - Đúng – Sai */}
            <td className="border border-slate-800 p-1 text-center">{(totalScoreOverall > 0 ? (totals.tnkq_trueFalse_scores.nb + totals.tnkq_trueFalse_scores.th + totals.tnkq_trueFalse_scores.vd) / totalScoreOverall * 100 : 0).toFixed(0)}%</td>
            <td className="border border-slate-800 p-1 text-center"></td>
            <td className="border border-slate-800 p-1 text-center"></td>
            {/* TNKQ - Trả lời ngắn */}
            <td className="border border-slate-800 p-1 text-center">{(totalScoreOverall > 0 ? (totals.tnkq_shortAnswer_scores.nb + totals.tnkq_shortAnswer_scores.th + totals.tnkq_shortAnswer_scores.vd) / totalScoreOverall * 100 : 0).toFixed(0)}%</td>
            <td className="border border-slate-800 p-1 text-center"></td>
            <td className="border border-slate-800 p-1 text-center"></td>
            {/* Tự luận */}
            <td className="border border-slate-800 p-1 text-center">{(totalScoreOverall > 0 ? (totals.essay_scores.nb + totals.essay_scores.th + totals.essay_scores.vd) / totalScoreOverall * 100 : 0).toFixed(0)}%</td>
            <td className="border border-slate-800 p-1 text-center"></td>
            <td className="border border-slate-800 p-1 text-center"></td>
            {/* Tổng */}
            <td className="border border-slate-800 p-1 text-center" colSpan={5}>100%</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};
