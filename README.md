# محمد علي وبناء الدولة الحديثة في مصر: an interactive, gamified lesson

A college project that shows one way to teach a school lesson: the Grade 9 (3rd preparatory) Social Studies lesson *Muhammad Ali and the Building of the Modern State in Egypt (1805–1848)*, rebuilt as an Arabic-first, mobile-first, gamified web lesson told as an interactive story.

**Live:** https://husseinsamy.github.io/mohamed-ali-lesson/

No accounts and no backend. Progress (points, streak, stars, rank) lives in `sessionStorage` and disappears when the tab closes.

## What the student does

The home page opens with a written introduction to the story and its two parts (inside Egypt, beyond its borders), a "how to play" strip, the five chapters, and the full rank ladder.

Each chapter is one interactive article: narrated story paragraphs with inline "stop and try" challenges, ending in a cliffhanger that leads into the next chapter.

| Chapter | Inline challenges | Illustration |
|---|---|---|
| 1. Administration & army | Order the administrative pyramid; order the three attempts to build the army; flip cards on the fleet | Soldiers drilling at the Citadel |
| 2. Economy | Sort *iltizam* vs *monopoly*; flip cards on industry & trade | Cotton harvest, canal and barrage |
| 3. Education & construction | Sort *education* vs *construction* | Bulaq printing press |
| 4. Foreign expansion | Tap-to-reveal expansion map; order the Morea war; sort *Sultan's request* vs *own ambition* | Desert campaign + schematic map |
| 5. London Treaty 1840 | **49-second motion-graphics video with Arabic voice-over and captions**; flip the treaty terms; order "refusal → submission"; judge what succeeded vs failed | Treaty signing + video |

Every chapter ends with a 4-question quick quiz. A 15-question cumulative final test interleaves all chapters and reports a per-chapter breakdown with links to review weak chapters.

Gamification: 10 points per correct quiz answer, +5 streak bonus after 3 correct in a row, 5–10 points per activity item, 0–3 stars per chapter, and Ottoman-era ranks (تلميذ → أفندي → بك → باشا → باني مصر الحديثة). Points are granted once per item, so retries are practice, not point farming. The ladder shows every rank, its threshold, and how many points the next one needs.

## Why it is designed this way

| Design choice | Evidence |
|---|---|
| The lesson is a narrated story, not a list of bullet points | Narrative texts are understood and remembered better than expository texts ([Mar, Li, Nguyen & Ta 2021 meta-analysis](https://pmc.ncbi.nlm.nih.gov/articles/PMC8219577/)) |
| Short chapters with short sections, learner-paced | Mayer's **segmenting** principle ([Mayer, research-based principles](https://www.unh.edu/teaching-learning-resource-hub/sites/default/files/media/2023-06/itow-research-based-principles-for-designing-multimedia-instruction-mayer.pdf)) |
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
- Visual direction: neo-brutalist (thick outlines, hard shadows, flat high-contrast colour), with the `frontend-design` skill from skills.sh
- Click sounds: [Button Sounds](https://buttons.joshwcomeau.com/) by Josh Comeau (MIT), `hi75-soft`, self-hosted in `assets/sfx/`; mute button in the top bar
- Rank icons: [Lucide](https://lucide.dev) (ISC); the current rank's medal gets a live metal ring from [metal-fx](https://libraries.dev) (MIT, needs WebGL2, plain medal otherwise)
- Fonts: Zain (headings; Google Fonts has no 500 weight, so it renders at 400). Zeyada is first in the body stack, but Google's Zeyada has Latin letters only, so Arabic text renders in Playpen Sans Arabic, a handwritten Arabic face
- Source lesson: Ministry Social Studies slides, Unit 2, Lesson 2
