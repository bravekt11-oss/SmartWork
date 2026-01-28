
import React from 'react';

export const Architecture: React.FC = () => {
  const appsScriptCode = `/**
 * GOOGLE APPS SCRIPT BACKEND V6.0 - SMART CSKH
 * 1. Dán mã này vào trình soạn thảo Apps Script.
 * 2. CHỌN HÀM "setupSheet" VÀ NHẤN "RUN" ĐỂ KHỞI TẠO (Bắt buộc).
 * 3. Deploy -> New Deployment -> Web App -> Anyone.
 */

function setupSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheets()[0];
  var headers = [
    "STT",             // Cột A (1)
    "TG tạo",          // Cột B (2)
    "Tên công việc",   // Cột C (3)
    "Tên MC",          // Cột D (4)
    "Số điện thoại",   // Cột E (5)
    "Email MC",        // Cột F (6)
    "Loại thiết bị",   // Cột G (7)
    "Loại MC",         // Cột H (8)
    "ID giao dịch",    // Cột I (9)
    "Mô tả",           // Cột J (10)
    "Giá trị GD",      // Cột K (11)
    "Kênh tiếp nhận",  // Cột L (12)
    "Trạng thái",      // Cột M (13)
    "Ghi chú/Note"     // Cột N (14)
  ];
  
  sheet.clear();
  sheet.appendRow(headers);
  sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold").setBackground("#f1f5f9");
  sheet.setFrozenRows(1);
  Logger.log("Thiết lập thành công!");
}

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheets()[0];
    var rows = sheet.getDataRange().getValues();
    
    var idToFind = data.id;
    var rowIndex = -1;

    // Tìm dòng cũ nếu đã tồn tại để cập nhật
    for (var i = 1; i < rows.length; i++) {
      if (rows[i][0] == idToFind) {
        rowIndex = i + 1;
        break;
      }
    }

    var rowData = [
      data.id,              // A: STT
      data.timestamp,       // B: TG tạo
      data.taskName,        // C: Tên công việc
      data.merchantName,    // D: Tên MC
      data.phoneNumber,     // E: Số điện thoại
      data.merchantEmail,   // F: Email MC
      data.deviceType,      // G: Loại thiết bị
      data.merchantType,    // H: Loại MC
      data.transactionId,   // I: ID giao dịch
      data.description,     // J: Mô tả
      data.transactionValue,// K: Giá trị GD
      data.channel,         // L: Kênh tiếp nhận
      data.status,          // M: Trạng thái
      data.notes            // N: Ghi chú
    ];

    if (rowIndex !== -1) {
      // Cập nhật dòng hiện có
      sheet.getRange(rowIndex, 1, 1, rowData.length).setValues([rowData]);
    } else {
      // Thêm dòng mới
      sheet.appendRow(rowData);
    }

    return ContentService.createTextOutput("SUCCESS").setMimeType(ContentService.MimeType.TEXT);
  } catch (err) {
    return ContentService.createTextOutput("ERROR: " + err.message).setMimeType(ContentService.MimeType.TEXT);
  }
}`;

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-1000 pb-20">
      <section className="bg-rose-50 border-2 border-rose-200 rounded-3xl p-8 shadow-sm">
        <h3 className="text-rose-800 font-black text-xl mb-4 flex items-center uppercase tracking-tight">
          <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
          KHẮC PHỤC LỖI NHẦM CỘT & THIẾU THÔNG TIN
        </h3>
        <div className="space-y-4 text-sm text-rose-900 leading-relaxed">
          <p className="font-medium">Hệ thống đã được nâng cấp lên <b>V6.0</b> với các cải tiến quan trọng:</p>
          <ul className="list-disc pl-5 space-y-2 font-medium">
            <li><b>Mapping 1:1:</b> Đảm bảo thứ tự cột trong App và Sheet trùng khớp tuyệt đối.</li>
            <li><b>Smart Sync:</b> Khi bạn thay đổi trạng thái hoặc thêm Ghi chú (Note) trong tab History, dữ liệu sẽ được cập nhật trực tiếp vào dòng cũ trên Sheet thay vì tạo dòng mới.</li>
            <li><b>Lưu ý:</b> Bạn <b>PHẢI</b> chạy lại hàm <code className="bg-rose-200 px-1 rounded">setupSheet</code> sau khi dán mã mới để làm sạch Header.</li>
          </ul>
        </div>
      </section>

      <div className="bg-slate-900 rounded-[2rem] p-1 shadow-2xl">
        <div className="bg-slate-800 rounded-[1.8rem] p-8 md:p-12">
          <div className="flex items-center justify-between mb-8">
            <h4 className="text-white font-bold uppercase tracking-widest text-xs">Mã nguồn Apps Script V6.0 (Update Support)</h4>
            <button 
              onClick={() => {
                navigator.clipboard.writeText(appsScriptCode);
                alert("Đã sao chép mã mới!");
              }}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-indigo-500 transition-all shadow-lg"
            >
              SAO CHÉP MÃ MỚI
            </button>
          </div>
          <pre className="text-indigo-300 text-xs md:text-sm font-mono overflow-x-auto leading-relaxed custom-scrollbar max-h-[500px]">
            {appsScriptCode}
          </pre>
        </div>
      </div>
    </div>
  );
};
