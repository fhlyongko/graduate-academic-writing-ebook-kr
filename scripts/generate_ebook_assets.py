from __future__ import annotations

import json
import shutil
import uuid
import zipfile
from pathlib import Path
from xml.sax.saxutils import escape

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
SOURCE_DIR = ROOT.parent / "outputs" / "20260803_korean_academic_writing_pdf_restore" / "rendered_pages"
SOURCE_PDF = Path.home() / "Desktop" / "대학원생을_위한_학술영어_논문작성_개정확장판_한글복원_최종본.pdf"
PUBLIC = ROOT / "public"
PAGES = PUBLIC / "pages"
EPUB = PUBLIC / "대학원생을_위한_학술영어_논문작성_개정확장판.epub"
PDF_COPY = PUBLIC / "대학원생을_위한_학술영어_논문작성_개정확장판.pdf"

CHAPTERS = [
    ("cover", "표지", 1), ("principles", "이 책의 편집 원칙", 2),
    ("preface", "머리말", 3), ("contents", "목차", 5),
    ("ch01", "1. 근거로 이끄는 소통으로서의 학술 글쓰기", 8),
    ("ch02", "2. 질문·근거·분석·주장의 정렬", 11),
    ("ch03", "3. 연구 설계의 선택과 정당화", 14),
    ("ch04", "4. 연구윤리, 저자됨, 책임 있는 수행", 16),
    ("ch05", "5. 데이터 거버넌스, 프라이버시, 재현성", 18),
    ("ch06", "6. 명료한 학술 문장 설계", 21),
    ("ch07", "7. 기능하는 문단 만들기", 23),
    ("ch08", "8. 제목·초록·키워드", 25),
    ("ch09", "9. 필요를 확립하는 서론 쓰기", 27),
    ("ch10", "10. 비판적 문헌 검토의 수행과 집필", 29),
    ("ch11", "11. 투명한 논증으로서의 방법", 31),
    ("ch12", "12. 양적·질적 발견의 제시", 33),
    ("ch13", "13. 논의·한계·결론 쓰기", 35),
    ("ch14", "14. 전역·문단·문장 수준의 수정", 37),
    ("ch15", "15. 인용·바꿔쓰기·근거 검증", 39),
    ("ch16", "16. AI 지원 집필의 역할·경계·공개", 42),
    ("ch17", "17. AI 지원 수정과 검증 감사", 44),
    ("ch18", "18. 저널 선택과 투고 준비", 47),
    ("ch19", "19. 편집 결정과 심사 보고서 읽기", 49),
    ("ch20", "20. 추적 가능한 심사 답변서 쓰기", 51),
    ("ch21", "21. 반박·부분 동의·추가 분석", 53),
    ("ch22", "22. 수정·버전·협업 결정 관리", 56),
    ("ch23", "23. 축소 사례: 질문에서 수정까지", 58),
    ("ch24", "24. 12주 원고 완성 계획", 59),
    ("ch25", "25. 국내 대학 연구 환경에서 일하기", 61),
    ("ch26", "26. 학위논문을 학술지 논문으로 전환", 63),
    ("ch27", "27. 학술지 논문을 넘어선 연구 소통", 65),
    ("ch28", "28. 지속 가능한 연구자 포트폴리오 만들기", 67),
    ("appendix-a", "부록 A. 연구 정렬 워크시트", 70),
    ("appendix-b", "부록 B. 인용·수치 검증 원장", 71),
    ("appendix-c", "부록 C. AI 활용·검증·공개 기록", 72),
    ("appendix-d", "부록 D. 심사 의견-수정 추적표", 73),
    ("appendix-e", "부록 E. 학술 영어 표현 은행", 74),
    ("appendix-f", "부록 F. 30분 투고 체크리스트", 75),
]


def create_images() -> list[Path]:
    PAGES.mkdir(parents=True, exist_ok=True)
    sources = sorted(SOURCE_DIR.glob("page-*.jpg"))
    if len(sources) != 75:
        raise RuntimeError(f"Expected 75 source pages, found {len(sources)}")
    outputs = []
    for i, source in enumerate(sources, 1):
        output = PAGES / f"page-{i:03}.jpg"
        with Image.open(source) as image:
            image = image.convert("RGB")
            if image.width > 1400:
                height = round(image.height * 1400 / image.width)
                image = image.resize((1400, height), Image.Resampling.LANCZOS)
            image.save(output, "JPEG", quality=82, optimize=True, progressive=True)
        outputs.append(output)
    shutil.copy2(outputs[0], PUBLIC / "cover.jpg")
    shutil.copy2(SOURCE_PDF, PDF_COPY)
    return outputs


def write_book_data() -> None:
    data = {"title": "대학원생을 위한 학술 영어 논문 작성", "subtitle": "개정 확장판", "author": "이용직 (Yong-Jik Lee, Ph.D.)", "pageCount": 75, "chapters": [{"id": i, "title": t, "page": p} for i, t, p in CHAPTERS]}
    (ROOT / "app" / "book-data.json").write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")


def create_epub(images: list[Path]) -> None:
    identifier = str(uuid.uuid5(uuid.NAMESPACE_URL, "academic-writing-ebook-kr-2026"))
    container = '<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>'
    nav_items = "".join(f'<li><a href="pages/page-{page:03}.xhtml">{escape(title)}</a></li>' for _, title, page in CHAPTERS)
    nav = f'<?xml version="1.0" encoding="utf-8"?><html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><head><title>목차</title></head><body><nav epub:type="toc" id="toc"><h1>목차</h1><ol>{nav_items}</ol></nav></body></html>'
    style = 'html,body{margin:0;padding:0;width:100%;height:100%;background:#f6f2e9}body{display:flex;align-items:center;justify-content:center}img{display:block;width:100%;height:100%;object-fit:contain}'
    manifest = ['<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>', '<item id="css" href="styles/book.css" media-type="text/css"/>']
    spine = []
    pages = {}
    for i, image in enumerate(images, 1):
        manifest.append(f'<item id="p{i}" href="pages/page-{i:03}.xhtml" media-type="application/xhtml+xml"/>')
        manifest.append(f'<item id="img{i}" href="images/page-{i:03}.jpg" media-type="image/jpeg" properties="{("cover-image" if i == 1 else "")}"/>')
        spine.append(f'<itemref idref="p{i}"/>')
        pages[f"OEBPS/pages/page-{i:03}.xhtml"] = f'<?xml version="1.0" encoding="utf-8"?><html xmlns="http://www.w3.org/1999/xhtml"><head><title>{i}쪽</title><link rel="stylesheet" href="../styles/book.css"/></head><body><img src="../images/page-{i:03}.jpg" alt="{i}쪽"/></body></html>'
    opf = f'''<?xml version="1.0" encoding="utf-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="bookid" prefix="rendition: http://www.idpf.org/vocab/rendition/#">
<metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="bookid">urn:uuid:{identifier}</dc:identifier><dc:title>대학원생을 위한 학술 영어 논문 작성</dc:title><dc:creator>이용직 (Yong-Jik Lee, Ph.D.)</dc:creator><dc:language>ko</dc:language><meta property="dcterms:modified">2026-08-03T00:00:00Z</meta><meta property="rendition:layout">pre-paginated</meta><meta property="rendition:orientation">portrait</meta><meta property="rendition:spread">none</meta></metadata>
<manifest>{''.join(manifest)}</manifest><spine page-progression-direction="ltr">{''.join(spine)}</spine></package>'''
    with zipfile.ZipFile(EPUB, "w") as archive:
        archive.writestr("mimetype", "application/epub+zip", compress_type=zipfile.ZIP_STORED)
        archive.writestr("META-INF/container.xml", container)
        archive.writestr("OEBPS/content.opf", opf)
        archive.writestr("OEBPS/nav.xhtml", nav)
        archive.writestr("OEBPS/styles/book.css", style)
        for name, content in pages.items():
            archive.writestr(name, content)
        for i, image in enumerate(images, 1):
            archive.write(image, f"OEBPS/images/page-{i:03}.jpg")


if __name__ == "__main__":
    PUBLIC.mkdir(parents=True, exist_ok=True)
    page_images = create_images()
    write_book_data()
    create_epub(page_images)
    print(f"pages={len(page_images)}")
    print(f"epub={EPUB.stat().st_size}")
    print(f"pdf={PDF_COPY.stat().st_size}")
