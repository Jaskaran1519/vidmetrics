# VidMetrics — Intelligence for YouTube Creators

VidMetrics is a modern, high-performance web application designed to help enterprise creators and agencies instantly analyze competitor video performance without leaving their dashboard.

## 🚀 Features

- **Deep Channel Analytics:** Paste any YouTube channel URL and instantly extract their entire catalog's performance metrics.
- **Competition Radar:** Automatically discover similar channels in a specific niche using our parallel-fetching algorithm to benchmark baseline stats against 10+ competitors.
- **Custom Calculated Metrics:**
  - _Viral Score (0-100)_: Algorithmically balances recent view speed (70%) with audience engagement (30%) to highlight hot content.
  - _Engagement Rate_: Instantly see exactly what percentage of viewers actually liked or commented on the videos.
- **Best Time to Post Heatmap:** Automatically plots the channel's top videos against publish days to determine the empirically best day to upload.
- **Export to CSV:** Download all generated intelligence metrics straight to your local machine for external client reporting.
- **Fully Responsive & Polished:** Beautiful dark-mode UI with glassmorphism touches, mobile-first responsive scaling, and interactive Recharts visualizations.

## 🛠 Tech Stack

- **Framework:** Next.js 15 (App Router) + React 19
- **State Management:** Redux Toolkit
- **Styling:** Tailwind CSS v4 + global CSS variables
- **Components:** shadcn/ui + Base UI
- **Authentication:** Clerk Auth
- **Charting:** Recharts
- **Data Source:** YouTube Data API v3 + Serper Search API

## ⚙️ Local Setup Instructions

1. **Clone the repository:**

   ```bash
   git clone https://github.com/Jaskaran1519/vidmetrics.git
   cd vidmetrics
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Set up Environment Variables:**
   Create a `.env.local` file in the root directory and copy paste the base credentials from `.env.example`.

4. **Run the Development Server:**
   run `npm run dev`.
   Open [http://localhost:3000](http://localhost:3000) to view the application.

## 🧠 Build Approach & AI Workflow

I built this project with a strong "Vibe Coding" philosophy—emphasizing speed, intuition, and heavy leveraging of AI tools to rapidly iterate from concept to a polished MVP.

My process involved:

1. **Architecture First:** Establishing a solid structural foundation using Next.js App Router and Redux Toolkit to handle parallel YouTube API states gracefully before building custom components.
2. **AI-Assisted Iteration:** Using AI agents (like Cursor/Gemini) to quickly generate boilerplate Shadcn components, draft complex Recharts implementations, and refactor Tailwind responsive grid layouts.
3. **Product-Led Additions:** Rather than just stopping at a generic data table, I implemented extra quality-of-life additions like the "Best Time to Post" heatmap chart, the custom-built "Viral Score" algorithm to give instant qualitative feedback to the user, and the CSV export button because I knew enterprise agencies prioritize sharable reporting.
4. **Ruthless Execution:** Focused strictly on shipping features that look premium and function flawlessly without over-engineering backend databases (falling back safely to Redux state and direct external API hits).
