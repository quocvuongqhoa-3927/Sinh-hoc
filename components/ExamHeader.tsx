
import React from 'react';
import { ExamPackage } from '../types';

interface ExamHeaderProps {
  // Use ExamPackage instead of the non-existent Exam type as it contains subject, grade, and duration
  exam: ExamPackage;
  code: string;
}

export const ExamHeader: React.FC<ExamHeaderProps> = ({ exam, code }) => {
  return (
    <div className="border-b-2 border-slate-800 pb-4 mb-6">
      <div className="flex justify-between items-start">
        <div className="text-sm font-semibold uppercase">
          SỞ GD&ĐT THANH HÓA<br />
          TRƯỜNG THPT YÊN ĐỊNH 1
        </div>
        <div className="text-center">
          <div className="font-bold text-lg uppercase">KIỂM TRA ĐỊNH KỲ NĂM HỌC 2024 - 2025</div>
          <div className="font-semibold">Môn: {exam.subject} - {exam.grade}</div>
          <div className="text-sm">Thời gian làm bài: {exam.duration} phút</div>
        </div>
        <div className="border-2 border-slate-800 p-2 text-center w-24">
          <div className="text-xs uppercase font-bold">Mã đề</div>
          <div className="text-xl font-bold">{code}</div>
        </div>
      </div>
      <div className="mt-4 flex justify-between">
        <div className="flex-1 border-b border-dotted border-slate-500 mr-4">Họ và tên thí sinh: ................................................................................</div>
        <div className="w-48 border-b border-dotted border-slate-500">Số báo danh: ...........................</div>
      </div>
    </div>
  );
};
