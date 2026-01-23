# Google Calendar Extend

Google Calendar를 더 보기 좋게 만들어주는 Chrome 확장 프로그램입니다.

A Chrome extension that makes Google Calendar more visually organized.

## 기능 / Features

### 🎨 주말 하이라이트 / Weekend Highlight
- 일요일: 연한 빨간색 배경 / Sunday: Light red background
- 토요일: 연한 파란색 배경 / Saturday: Light blue background

주간 뷰에서 주말을 한눈에 구분할 수 있습니다.

Easily distinguish weekends at a glance in the weekly view.

### 🔗 중복 일정 병합 / Merge Duplicate Events
여러 캘린더에 동일한 일정이 있을 때 (예: 개인 + 업무 캘린더에 같은 미팅):

When the same event exists in multiple calendars (e.g., same meeting in personal + work calendar):

- 중복 일정을 하나로 합쳐서 표시 / Merges duplicate events into one
- 각 캘린더의 색상을 그라데이션으로 표현 / Shows each calendar's color as a gradient
- 캘린더 공간을 효율적으로 사용 / Uses calendar space efficiently

## 설치 방법 / Installation

1. 이 저장소를 클론하거나 다운로드 / Clone or download this repository
   ```bash
   git clone https://github.com/Kuass/google-calendar-extend.git
   ```
2. Chrome에서 `chrome://extensions/` 접속 / Open `chrome://extensions/` in Chrome
3. 우측 상단 "개발자 모드" 활성화 / Enable "Developer mode" in the top right
4. "압축해제된 확장 프로그램을 로드합니다" 클릭 / Click "Load unpacked"
5. 다운로드한 폴더 선택 / Select the downloaded folder

## 사용 방법 / Usage

설치 후 [Google Calendar](https://calendar.google.com)에 접속하면 자동으로 적용됩니다.

After installation, visit [Google Calendar](https://calendar.google.com) and the extension will be applied automatically.

## 파일 구조 / File Structure

```
├── manifest.json   # 확장 프로그램 설정 / Extension configuration
├── content.js      # 메인 스크립트 / Main script (injected into calendar page)
└── icons/          # 확장 프로그램 아이콘 / Extension icons
```
