# محمد علي وبناء الدولة الحديثة في مصر: an interactive, gamified lesson

A college project that shows one way to teach a school lesson: the Grade 9 (3rd preparatory) Social Studies lesson *Muhammad Ali and the Building of the Modern State in Egypt (1805–1848)*, rebuilt as an Arabic-first, mobile-first, gamified web lesson.

**Live:** https://husseinsamy.github.io/mohamed-ali-lesson/

No accounts and no backend. Progress (points, streak, stars, rank) lives in `sessionStorage` and disappears when the tab closes.

## What the student does

| Station | Active task | Illustration |
|---|---|---|
| 1. Administration & army | Order the administrative pyramid; order the three attempts to build the army; flip cards on the fleet | Painted scene of soldiers drilling at the Citadel |
| 2. Economy | Sort statements into *iltizam* vs *monopoly*; flip cards on industry & trade | Cotton harvest, canal and barrage |
| 3. Education & construction | Sort achievements into *education* vs *construction* | Bulaq printing press |
| 4. Foreign expansion | Tap-to-reveal expansion map; sort wars by *Sultan's request* vs *own ambition*; order the Morea war | Desert campaign + schematic map |
| 5. London Treaty 1840 | **49-second motion-graphics video with Arabic voice-over and captions**; flip the treaty terms; order "refusal → submission"; evaluate what succeeded vs failed | Treaty signing + video |

Every station ends with a 4-question quick quiz. A 15-question cumulative final test interleaves all stations and reports a per-station breakdown with links to review weak stations.

Gamification: 10 points per correct quiz answer, +5 streak bonus after 3 correct in a row, 5–10 points per activity item, 0–3 stars per station, and Ottoman-era ranks (تلميذ → أفندي → بك → باشا → باني مصر الحديثة). Points are granted once per item, so retries are practice, not point farming.

## Why it is designed this way

| Design choice | Evidence |
|---|---|
| Short stations, one idea per screen, learner-paced | Mayer's **segmenting** principle ([Mayer, research-based principles](https://www.unh.edu/teaching-learning-resource-hub/sites/default/files/media/2023-06/itow-research-based-principles-for-designing-multimedia-instruction-mayer.pdf)) |
| A quiz after every station + a cumulative final | **Testing effect / retrieval practice**: recalling beats re-reading for long-term retention ([Roediger & Karpicke 2006 via CMU](https://www.cmu.edu/teaching/resources/instructionalstrategies/activelearningstrategies/retrievalpractice/), [Karpicke review](https://learninglab.psych.purdue.edu/downloads/2025/2025_Karpicke_Retrieval_Based_Learning_Review.pdf)) |
| An explanation after every answer | Feedback is proposed as the core mechanism through which game elements work ([Sailer & Homner 2020 meta-analysis](https://link.springer.com/article/10.1007/s10648-019-09498-w)) |
| Sorting, ordering, map and flip tasks before each quiz | **ICAP**: active/constructive engagement beats passive reception ([Chi & Wylie 2014](https://csi.asu.edu/wp-content/uploads/2018/01/ChiWylie2014ICAP.pdf)) |
| Points, stars and ranks; **no leaderboard** | Gamification shows small but positive effects, with larger effects on autonomy than on intrinsic motivation; lack of perceived competence is a main obstacle ([SDT meta-analysis, ETR&D 2023](https://link.springer.com/article/10.1007/s11423-023-10337-7)). Ranks reward personal mastery, and there are no users to rank anyway. |
| One video, under one minute | Engagement drops sharply after ~6 minutes ([Guo, Kim & Rubin 2014](https://www.cs.rochester.edu/hci/pubs/pdfs/edX-MOOC-video-production-and-engagement_LAS-2014.pdf)) |

The same rationale is in Arabic inside the site at `#/about`.

## Project layout

```
index.html, css/, js/       the site (vanilla HTML/CSS/JS modules, no build step)
js/lesson.js                all lesson content: chapters, activities, quizzes, final test
assets/img/                 illustrations generated with Higgsfield (Z Image)
assets/video/               rendered video + Arabic captions (WebVTT)
video/                      Remotion source for the motion-graphics video
```

## Run locally

```bash
python3 -m http.server 8000
```

Re-render the video:

```bash
cd video && npm install && npx remotion render London1840 ../assets/video/london-1840.mp4
```

## Tools

- Illustrations: Higgsfield (Z Image model)
- Voice-over: Higgsfield Seed Audio (preset voice "Arthur")
- Motion graphics: [Remotion](https://www.remotion.dev), following the `remotion-best-practices` skill from skills.sh
- Visual direction: the `frontend-design` skill from skills.sh
- Fonts: Zain (headings), Zeyada + Noto Naskh Arabic (body)
- Source lesson: Ministry Social Studies slides, Unit 2, Lesson 2
