from pathlib import Path
import sys,json
sys.path.insert(0,str(Path(__file__).parent/'.python'))
from docx import Document
from docx.shared import Cm,Pt,RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from PIL import Image

ROOT=Path(__file__).resolve().parent.parent
EVIDENCE=ROOT/'evidence'
OUTPUT=ROOT/'reports'
OUTPUT.mkdir(exist_ok=True)
checks=json.loads((EVIDENCE/'browser-checks.json').read_text(encoding='utf-8'))

def document():
    doc=Document()
    section=doc.sections[0]
    section.page_width=Cm(21); section.page_height=Cm(29.7)
    section.top_margin=Cm(1.7); section.bottom_margin=Cm(1.7)
    section.left_margin=Cm(1.7); section.right_margin=Cm(1.7)
    normal=doc.styles['Normal']; normal.font.name='Arial'; normal.font.size=Pt(10)
    normal.paragraph_format.space_after=Pt(7)
    for style in ['Title','Heading 1','Heading 2']:
        doc.styles[style].font.name='Arial'; doc.styles[style].font.color.rgb=RGBColor.from_string('243750')
    footer=section.footer.paragraphs[0]
    footer.text='LAB 5 · HW1 / HW2 / HW3 · Minh chứng kiểm thử thực tế'
    footer.alignment=WD_ALIGN_PARAGRAPH.CENTER
    return doc

def photo(doc,name,caption):
    path=EVIDENCE/f'{name}.png'
    if not path.exists(): return
    doc.add_heading(caption,2)
    width,height=Image.open(path).size
    scale=min(17.4/width,21.0/height)
    p=doc.add_paragraph(); p.alignment=WD_ALIGN_PARAGRAPH.CENTER
    p.add_run().add_picture(str(path),width=Cm(width*scale),height=Cm(height*scale))
    p=doc.add_paragraph(f'Ảnh chụp trực tiếp từ Chrome: evidence/{name}.png')
    p.runs[0].font.size=Pt(8)
    doc.add_page_break()

titles={1:'Esports Reels & Evidence',2:'WebMCP Evidence & Appeal Copilot',3:'Multi-Room Real-Time Chat'}
items={
1:[('React/Vite, EvidenceGrid/ReelCard/Telemetry HUD','Đạt: build và test; UI desktop/mobile.'),('Bộ lọc player + stage; video/telemetry theo kết quả lọc','Đạt: TanVuu + Final còn 1 item, recoil 0.82°.'),('Video, scroll snap, cleanup/AbortController','Đạt: video thực chạy và pause; browser/unit checks.'),('Endorse + MongoDB transaction + chống vote trùng','Đạt: API thật, dữ liệu tồn tại sau reload, vote lặp trả 409.')],
2:[('Dashboard, profiles, telemetry, ban timeline','Đạt: dữ liệu demo được gắn nhãn mô phỏng.'),('Chat, draft có thể sửa, consent trước ghi','Đạt: gửi prompt, decline/Escape không ghi; confirm tạo draft.'),('WebMCP 3 tools, validation/security/cleanup','Đạt qua bộ test và kiểm tra trình duyệt; xem evidence.'),('Bàn phím, responsive, discovery files','Đạt: focus trap/restore; llms.txt và robots.txt.')],
3:[('Hai phòng và adaptive drawer 600px','Đạt: phòng độc lập; drawer và responsive đã kiểm tra.'),('Authentication và bảo vệ HTTP API','Đạt: Google OAuth thật qua tài khoản School; API xác minh token, chặn thiếu/sai token bằng HTTP 401.'),('MongoDB Change Streams / Pusher, 20+ tin nhắn','Đạt trên môi trường local + dịch vụ thật: 22 tin, 1 socket ID trong giai đoạn gửi; tab thứ hai nhận tin 23 không reload; room isolation và logout cleanup đạt.'),('Deployment toàn bộ frontend và backend','Frontend Firebase Hosting đã deploy và xác minh HTTP 200. Backend Express/MongoDB chạy local; deployment backend công khai còn thiếu.')]
}
photos={
1:[('ui-desktop','Giao diện desktop'),('function-filter','Chức năng lọc kết hợp player và stage'),('function-endorse','Endorse cập nhật bộ đếm từ API'),('function-duplicate','Chặn Endorse trùng'),('responsive-390','Responsive: điện thoại 390px'),('responsive-390-evidence','Responsive: dashboard và Endorse truy cập được dưới video'),('responsive-768','Responsive: tablet 768px')],
2:[('ui-desktop','Giao diện desktop'),('function-chat','Gửi prompt và nhận phản hồi demo'),('function-consent','Xác nhận trước khi tạo bản nháp'),('function-draft','Bản nháp đã tạo và chỉnh sửa'),('function-native-webmcp','Ba WebMCP tools native: thực thi tool tạo draft sau consent'),('responsive-390','Responsive: điện thoại 390px'),('responsive-390-copilot','Responsive: Copilot trên điện thoại'),('responsive-768','Responsive: tablet 768px')],
3:[('ui-desktop','Giao diện desktop'),('function-room2','Chuyển sang phòng Hẹn Hò Nhưng Không Yêu'),('function-auth-gate','Chức năng chặn gửi khi chưa đăng nhập'),('function-live','Google Sign-in thật, tab thứ hai nhận tin 23 qua Pusher không reload'),('function-room-isolation','Phòng thứ hai chỉ chứa tin riêng số 24'),('responsive-390','Responsive: điện thoại 390px'),('responsive-768','Responsive: tablet 768px'),('deployed-frontend','Frontend Firebase Hosting đã deploy; backend còn chạy local')]
}

def add_homework(doc,hw):
    doc.add_heading(f'HW{hw} — {titles[hw]}',0)
    doc.add_paragraph('BÁO CÁO ĐỐI CHIẾU TASK VÀ MINH CHỨNG OUTPUT')
    doc.add_paragraph('Ngày kiểm tra: '+checks['timestamp']+' | Chrome '+checks['browser'])
    doc.add_paragraph(f'Bản production chạy tại http://127.0.0.1:{4300+hw}/. Yêu cầu đối chiếu: hw1/TASK_DECOMPOSITION.md và project_rules.md. Các ảnh là ảnh chụp trình duyệt thực, có thao tác kiểm tra trước khi chụp.')
    table=doc.add_table(rows=1,cols=2); table.style='Light Shading Accent 1'
    table.rows[0].cells[0].text='Yêu cầu'; table.rows[0].cells[1].text='Kết quả đối chiếu'
    for a,b in items[hw]:
        row=table.add_row().cells; row[0].text=a; row[1].text=b
    doc.add_heading('Lighthouse desktop',1)
    report=json.loads((EVIDENCE/f'hw{hw}-lighthouse-desktop.json').read_text(encoding='utf-8'))
    scores={v['title']:round(v['score']*100) if v['score'] is not None else 'Lỗi đo' for v in report['categories'].values()}
    doc.add_paragraph(' | '.join(f'{k}: {v}/100' for k,v in scores.items()))
    doc.add_paragraph(f'Lighthouse {report["lighthouseVersion"]}; thời điểm {report["fetchTime"]}; formFactor desktop; 1350×940; CPU slowdown 1×; simulated throttling. Báo cáo gốc: evidence/hw{hw}-lighthouse-desktop.html và .json. Điểm là kết quả đo của lần chạy này, có thể dao động theo tải máy. Điểm UI không chứng minh dịch vụ OAuth/realtime/deployment hoạt động.')
    if hw==3 and (EVIDENCE/'hw3-live-checks.json').exists():
        doc.add_heading('Kết quả dịch vụ HW3',1)
        live=json.loads((EVIDENCE/'hw3-live-checks.json').read_text(encoding='utf-8'))
        for entry in live.get('checks',[]): doc.add_paragraph(str(entry))
        deployment=json.loads((EVIDENCE/'deployment.json').read_text(encoding='utf-8'))
        doc.add_paragraph('Frontend công khai: '+deployment['frontend']['url']+' | HTTP '+str(deployment['frontend']['status']))
        doc.add_paragraph('Backend production: chưa deploy. Các ảnh đăng nhập và chat thật được chụp tại localhost với Firebase/Pusher thật và MongoDB Replica Set thật trên máy.')
    if hw==2 and (EVIDENCE/'hw2-native-webmcp.json').exists():
        native=json.loads((EVIDENCE/'hw2-native-webmcp.json').read_text(encoding='utf-8'))
        for entry in native['checks']: doc.add_paragraph(entry)
    doc.add_page_break()
    for suffix,caption in photos[hw]: photo(doc,f'hw{hw}-{suffix}',f'HW{hw} · {caption}')
    photo(doc,f'hw{hw}-lighthouse-desktop',f'HW{hw} · Báo cáo Lighthouse desktop thực tế')
    doc.add_heading('Chi tiết kiểm tra trình duyệt',1)
    for c in checks['checks']:
        if c['name'].startswith(f'HW{hw} '):
            doc.add_paragraph(c['status']+' — '+c['name'])
            if c['details']: doc.add_paragraph(json.dumps(c['details'],ensure_ascii=False) if not isinstance(c['details'],str) else c['details'])
    doc.add_paragraph('Nguồn tham khảo WebMCP: https://developer.chrome.com/docs/ai/webmcp/imperative-api và https://webmachinelearning.github.io/webmcp/.')

combined=document()
combined.add_heading('LAB 5 — HOMEWORK 1, 2, 3',0)
combined.add_paragraph('Kiểm tra hoàn thành task · Sửa lỗi · Screenshot UI/chức năng/responsive · Lighthouse desktop')
combined.add_paragraph('Bộ tài liệu gồm báo cáo tổng hợp này, ba báo cáo riêng theo HW và thư mục evidence chứa ảnh PNG cùng báo cáo Lighthouse HTML/JSON gốc.')
combined.add_page_break()
for hw in (1,2,3):
    doc=document(); add_homework(doc,hw); doc.save(OUTPUT/f'HW{hw}_Bao_cao_kiem_thu.docx')
    add_homework(combined,hw)
    if hw<3: combined.add_page_break()
combined.save(OUTPUT/'Lab5_HW1_HW2_HW3_Bao_cao_Final.docx')
for path in OUTPUT.glob('*.docx'): print(path.name,path.stat().st_size)
