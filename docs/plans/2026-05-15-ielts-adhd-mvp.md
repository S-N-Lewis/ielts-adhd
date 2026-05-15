# ielts-adhd 雅思学习工具 — MVP 实施计划

**Goal:** ADHD 友好的英语学习 Web 应用，支持 CET-4 → IELTS 7 的 9 个月学习路径

**架构:** Next.js 全栈（App Router），SQLite 本地存储，AI 评分可配置，Tailwind CSS 深色 ADHD 主题

**Tech Stack:** Next.js 15, React 19, Tailwind CSS 4, better-sqlite3

**项目路径:** `~/Documents/06 代码 code/代码项目 code_projects/ielts-adhd/`

---

## ADHD 设计原则

| 原则 | 实现方式 |
|------|---------|
| 极低摩擦 | 首页一键"开始学习"，回车即用 |
| 即时反馈 | 写作提交即见 Band + 批改，词块即记即存 |
| 高对比视觉 | 霓虹暗色主题，大号 emoji，minimal 文字 |
| 可变奖励 | Streak 🔥、等级 ⬆️、XP 进度条 |
| 多模式切换 | 底部导航随时切，零中断 |
| 10 分钟规则 | 所有 session 默认 10/15 分钟 |
| "足够好"哲学 | 有记录就算 win，不追求完美打卡 |

---

## Phase 1 MVP 功能

| 优先级 | 功能 | 说明 |
|--------|------|------|
| P0 | **每日打卡 + Streak** | 记录每日学习时长，连续天数🔥，核心引擎 |
| P0 | **词块本** | 从输入中收集词块（不是单词），搭配记录 |
| P0 | **写作批改** | AI 评分（从简单段落到 IELTS 作文） |
| P0 | **进度看板** | 总输入时间、streak、等级、成就 |
| P0 | **AI 接口抽象** | 可切换 Claude/OpenAI，mock 模式可离线 |

---

## 任务拆解

### Task 1: 项目初始化 + ADHD 主题

**Step 1: 创建 Next.js 项目**
```bash
cd ~/Documents/"06 代码 code"/"代码项目 code_projects"/ielts-adhd
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm
```

**Step 2: 安装额外依赖**
```bash
npm install better-sqlite3
npm install -D @types/better-sqlite3 tsx
```

**Step 3: 创建全局样式** — 深色 ADHD 主题（霓虹红/青/黄配色）

**Step 4: 创建全局布局** — 底部导航（首页/写作/词块本/进度/设置）

**Step 5: 创建首页 Dashboard** — Streak 火焰 + 今日打卡 + 快捷入口

---

### Task 2: SQLite 数据库层

**Schema:**
```sql
users — level, xp, streak, last_active_date
daily_activities — date, total_minutes, xp_earned
chunks — source, phrase, meaning, example, created_at
writing_practices — task_type, prompt, essay, band_score, feedback, duration_minutes
```

**Files:** `src/lib/db.ts`, `src/lib/types.ts`

---

### Task 3: AI 评分抽象层

**Files:** `src/lib/ai.ts` (抽象层), `src/lib/prompts.ts` (IELTS 评分 prompt)

支持: Claude / OpenAI / Custom / Mock（离线返回模拟评分）

---

### Task 4: 每日打卡 + Streak 引擎

**Files:** `app/page.tsx` (已含), `src/lib/db.ts` (打卡逻辑)

首页:
- 大号 Streak 火焰 🔥 + 连续天数
- "开始学习" 大按钮 (10min / 15min / 自由)
- 今日已完成: X 分钟
- 等级 + XP 进度条

---

### Task 5: 词块本

**Files:**
- Create: `app/chunks/page.tsx` (词块列表)
- Create: `app/chunks/new/page.tsx` (添加词块)
- Create: `app/chunks/review/page.tsx` (复习模式)

词块格式:
- Phrase 词组（必填）
- Source 来源（文章/播客/视频）
- Meaning 含义（英文优先）
- Example 原句（可选）
- Tags 标签（可选）

---

### Task 6: 写作批改

**Files:**
- Create: `app/write/page.tsx` (写作列表)
- Create: `app/write/new/page.tsx` (写作编辑器 + AI 评分)
- Create: `app/write/history/page.tsx` (历史记录)
- Create: `src/lib/writing-prompts.ts` (题目库)

---

### Task 7: 进度看板

**Files:**
- Create: `app/progress/page.tsx`

展示:
- Streak 🔥 / 等级 ⬆️ / 总时长 ⏱️
- 日历热力图
- 写作 Band 趋势
- 最近词块
- 成就解锁

---

## 项目结构

```
ielts-adhd/
├── app/
│   ├── layout.tsx          # 全局布局 + 底部导航
│   ├── page.tsx            # 首页 Dashboard
│   ├── globals.css         # ADHD 深色主题
│   ├── write/
│   │   ├── page.tsx        # 写作入口
│   │   ├── new/page.tsx    # 写作 + AI 评分
│   │   └── history/page.tsx
│   ├── chunks/
│   │   ├── page.tsx        # 词块列表
│   │   ├── new/page.tsx    # 添加词块
│   │   └── review/page.tsx # 复习模式
│   ├── progress/page.tsx   # 进度看板
│   └── settings/page.tsx   # AI 配置
├── src/
│   ├── lib/
│   │   ├── db.ts           # SQLite
│   │   ├── types.ts        # 类型
│   │   ├── ai.ts           # AI 抽象
│   │   ├── prompts.ts      # IELTS prompt
│   │   └── writing-prompts.ts
│   └── components/
│       ├── StreakDisplay.tsx
│       ├── TimerButton.tsx
│       ├── BandBadge.tsx
│       └── NavBar.tsx
└── docs/plans/
```

## 执行顺序

```
Task 1 (骨架) → Task 2 (数据库) → Task 3 (AI)
     ↓
Task 4 (打卡引擎) → Task 5 (词块本) → Task 6 (写作)
     ↓
Task 7 (进度看板) → 体验增强 → 验证
```
