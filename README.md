# Google Calendar Extend

Google Calendar를 더 보기 좋게 만들어주는 Chrome 확장 프로그램입니다.

A Chrome extension that makes Google Calendar more visually organized.

## 기능 / Features

- 라이트·다크 모드에 맞춰 주말 배경을 표시합니다. / Weekend colors follow the calendar theme.
- 월간 화면에서 중복 일정을 합치고, 확인한 ‘더보기’ 일정은 날짜 칸에 바로 표시합니다. / The month view merges duplicates and displays verified overflow events inline.
- 일정을 클릭하면 같은 탭에서 Google 캘린더의 기본 상세창이 열립니다. / Events open in the native detail popup in the same tab.
- 같은 날의 본사와 직장 표시는 한 줄에 배치하고, 사람별 아이콘은 유지합니다. / Headquarters and office entries share one row, with individual icons preserved.

[1.0.0과 1.1.0 비교 / Release notes](CHANGELOG.md)

## 설치 방법 / Installation

1. ZIP 파일을 압축 해제하거나 이 저장소를 클론합니다. / Extract the ZIP or clone this repository.
   ```bash
   git clone https://github.com/Kuass/google-calendar-extend.git
   ```
2. Chrome에서 `chrome://extensions/` 접속 / Open `chrome://extensions/` in Chrome
3. 우측 상단 "개발자 모드" 활성화 / Enable "Developer mode" in the top right
4. "압축해제된 확장 프로그램을 로드합니다" 클릭 / Click "Load unpacked"
5. `manifest.json`이 있는 폴더를 선택합니다. / Select the folder containing `manifest.json`.

## 사용 방법 / Usage

설치 후 [Google Calendar](https://calendar.google.com)에 접속하면 자동으로 적용됩니다.

After installation, visit [Google Calendar](https://calendar.google.com) and the extension will be applied automatically.

## 파일 구조 / File Structure

```
├── manifest.json   # 확장 프로그램 설정 / Extension configuration
├── content.js      # 메인 스크립트 / Main script (injected into calendar page)
└── icons/          # 확장 프로그램 아이콘 / Extension icons
```
