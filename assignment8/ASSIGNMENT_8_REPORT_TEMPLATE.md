# Assignment 8: Usability Testing and Iteration — LoopBack Point

> **Team:** Ankita Mondal (251001001068) · Adwitiya Biswas (251001001067) · Hrishove Das (251001001052) · Parth Singh (251001001079)  
> **Institution:** Techno India University, West Bengal  
> **Prototype (Version 1 baseline):** `main` branch · [https://loopbackpoint.vercel.app/](https://loopbackpoint.vercel.app/)  
> **Prototype (Version 2 iteration):** `assignment8` branch  
> **Submission Format:** Export this completed document (with real user observations, exact quotes, SUS ratings, and screenshots) to **one Word document (`.docx`)**.

---

## Integrity Note (Before You Submit)

Per the *Submission 8 Guidelines*, **do not submit AI-written or fabricated observations**. Every observer worksheet, quote, severity finding, and SUS rating below contains placeholders for your **3–5 real test participants** (people who match the user personas and **did not build** the prototype). Replace every `[...]` placeholder with what you actually observed and heard.

---

## Problem Statement & Product Overview

**Problem Statement:** People who receive food or groceries in reusable containers may delay returning them when the return point is inconvenient or does not fit their everyday route. Remembering and carrying the empty container can make returning feel like a separate task.

**Solution — LoopBack Point:** A neighborhood reusable packaging return station network with two user experiences:

| Packaging User (Customer) Web Flow | Site Operator Dashboard |
|---|---|
| Discover nearby return points on regular routes | Monitor station count, open points, full bins & open issues |
| Filter stations and check hours & bin capacity | Log bin collections (`0%`) and reset station availability |
| Verify container eligibility & prep checklist | Mark stations `Full`, `Closed`, or `Reopen` |
| Complete drop-off and get confirmation code | Review and filter user-reported issues |
| Recover when a station is full/closed & set optional reminder | Resolve issues so customer view updates immediately |

---

## Q1. Plan the Usability Test

### A. Define the Testing Goal

Write one clear question for each user group:

- **Packaging User (Customer):** *Can a first-time user independently find an open LoopBack Point along their route, verify their container eligibility, complete a drop-off, recover when a station is full, and set an optional reminder without confusion or guidance?*
- **Site Operator:** *Can a site operator independently identify a full station or incoming user report, update the station's status after collection, and resolve the issue so the customer view reflects accurate availability?*

### B. Identify Your User Personas

*(Carried forward from the team's earlier problem framing and prototype checklist.)*

| Persona | User Profile | What Are We Testing? |
|---|---|---|
| **Sima** | Everyday food/grocery shopper receiving reusable containers who wants returns to fit into her normal route without downloading an app. | Route discovery, container eligibility check, drop-off confirmation, and optional routine reminders. |
| **Ram** | Busy commuter/student returning containers on a tight schedule who gets frustrated by unclear rules or unexpectedly full bins. | Quick filtering, handling an unavailable/full station, routing to an alternate point, and reporting an issue. |
| **Site Operator** | Store desk clerk, campus coordinator, or kiosk staff responsible for checking bin fill levels and scheduling collection. | Monitoring KPIs, logging bin collection, updating status (`Full`/`Closed`/`Open`), and resolving user reports. |

### C. Four-Question Screener

Use these short questions before inviting a participant to confirm they match the intended persona.

#### Screener — Packaging Users (Customers)
1. Do you regularly buy or receive takeaway food or groceries in containers?
2. Have you ever needed to return or reuse a food/grocery container after finishing it?
3. Do you normally run errands (grocery shopping, commuting, campus visits) on foot or nearby?
4. Have you tried using this LoopBack Point prototype before? *(Must be **No** — exclude team members.)*

#### Screener — Site Operators
1. Do you manage or work at a shop desk, campus counter, kiosk, or shared lobby?
2. Do you handle incoming drop-offs, bins, packages, or customer complaints as part of your role?
3. Have you used any simple web dashboard or status tracker before?
4. Have you helped build or test this LoopBack Point prototype before? *(Must be **No** — exclude team members.)*

*(If you cannot recruit a real store/campus operator, clearly identify the participant as a **proxy operator** in Q2 and Q3.)*

### D. Tasks with Success Signs (3–5 Tasks per Role)

Give realistic situations and objectives. **Do not tell users which buttons to click or what sequence to follow.**

#### Packaging User (Customer) — Tasks

| Task | Moderator's Instruction | Success Sign |
|---|---|---|
| **1. Find an open station on your route** | "You are walking back from groceries with an empty LoopBack Bowl. Find a nearby return point that is currently open and on your route." | User filters/finds an open on-route station (e.g., *Central Market Grocery*) and opens it. |
| **2. Check eligibility & complete drop-off** | "You are at the station with a clean LoopBack Bowl (and curious about a disposable single-use box). Verify what is accepted and return your bowl." | User sees the warning on the disposable box, confirms prep checks for the bowl, and completes the drop-off with a confirmation code. |
| **3. Recover from a full station** | "You walk up to *Metro Plaza Exit*, but the bin is full. Figure out what to do next and let the operator know." | User views the unavailable warning, identifies the alternate open station (*Central Market Grocery*), and submits an issue report. |
| **4. Set an optional reminder** | "You don't want to forget your next container return during your weekly errand. Set up a reminder without creating an account." | User selects a trigger, station, and time (or custom day & time), saves the reminder, and sees the active preview. |
| **5. Multi-container check *(Version 2 test)*** | "Next time, you have 2 rinsed LoopBack Bowls to return together. Show how you would log both at once." | User uses the quantity selector to return 2 containers and sees the updated capacity and session receipt. |

#### Site Operator — Tasks

| Task | Moderator's Instruction | Success Sign |
|---|---|---|
| **1. Find stations needing attention** | "You just started your shift. Open the operator view and identify which station is full and whether any user issues are waiting." | User switches to **Operator**, identifies *Metro Plaza Exit* as Full, and locates the open issue report(s). |
| **2. Log a bin collection** | "The collection van just emptied *Metro Plaza Exit*. Update the system so customers know it can accept returns again." | User logs collection (`0%`) and confirms *Metro Plaza Exit* status changes to **Open**. |
| **3. Resolve a user issue** | "You've checked the overflow report from the station. Close out the issue so your team knows it is handled." | User marks the issue as **Resolved** and sees the open-issue count decrease. |
| **4. Verify live sync in customer view** | "Confirm that customers visiting the site now see *Metro Plaza Exit* as open and available." | User switches back to **User** view and confirms *Metro Plaza Exit* shows **Open**. |

---

## Q2. Test with 3–5 People

Follow this protocol during every session:
- Assign **one moderator** and **one observer** (note-taker).
- Ask participants to **think aloud** ("Tell me what you're looking at, expecting, or confused about").
- **Do not guide users** or explain where to click.
- Allow users to explore and make mistakes naturally.
- Record **actions, confusion, exact quotes, and screenshots**.
- Take screen recordings **only if the participant agrees**.
- Clearly note any **proxy participant** used for the Operator role.

**Participants Tested (Fill in after testing):**

| # | Participant Name (or Initials) | User Role | Persona Matched | Date | Screen Recording Consent? | Proxy? |
|---|---|---|---|---|---|---|
| 1 | `[Name / P1]` | Customer | Sima | `[DD-MM-2026]` | `☐ Yes  ☐ No` | `☐ No  ☐ Yes` |
| 2 | `[Name / P2]` | Customer | Ram | `[DD-MM-2026]` | `☐ Yes  ☐ No` | `☐ No  ☐ Yes` |
| 3 | `[Name / P3]` | Operator | Site Operator | `[DD-MM-2026]` | `☐ Yes  ☐ No` | `☐ No  ☐ Yes` |
| 4 | `[Optional / P4]` | `[Role]` | `[Persona]` | `[DD-MM-2026]` | `☐ Yes  ☐ No` | `☐ No  ☐ Yes` |
| 5 | `[Optional / P5]` | `[Role]` | `[Persona]` | `[DD-MM-2026]` | `☐ Yes  ☐ No` | `☐ No  ☐ Yes` |

---

## Q3. Complete the Observer Worksheet and Usability Report

*(Complete one full 5-section worksheet for **every** participant. Below are templates for Participants 1, 2, and 3 — duplicate for Participants 4 and 5 if tested.)*

---

### User 1 — `[Participant Name]` (Customer / Persona: Sima)

#### 1. Basic Details

| Field | Entry |
|---|---|
| Observer's name | `[Observer Name]` |
| Date | `[DD-MM-2026]` |
| User / Participant | `[Participant Name / P1]` |
| User role | Packaging User (Customer) |
| Moderator | `[Moderator Name]` |
| Product tested | LoopBack Point Web Prototype (`[v1 / v2]`) |

#### 2. Task-wise Observations

| Task | What did the user do? | Where did they struggle or get confused? | What did the user say? (Exact quote) |
|---|---|---|---|
| Task 1: Find open station on route | `[Observed actions]` | `[Hesitation / confusion]` | `"[Exact quote]"` |
| Task 2: Check eligibility & drop off | `[Observed actions]` | `[Hesitation / confusion]` | `"[Exact quote]"` |
| Task 3: Recover from full station | `[Observed actions]` | `[Hesitation / confusion]` | `"[Exact quote]"` |
| Task 4: Set optional reminder | `[Observed actions]` | `[Hesitation / confusion]` | `"[Exact quote]"` |
| Task 5: Multi-container return *(if tested)* | `[Observed actions]` | `[Hesitation / confusion]` | `"[Exact quote]"` |

#### 3. Overall Observations
1. **What worked well?** `[Write observation]`
2. **What was difficult or confusing?** `[Write observation]`
3. **Did the user expect a missing feature or action?** `[Write observation]`
4. **What surprised you during testing?** `[Write observation]`

#### 4. User Feedback
1. **What did you find easiest?** `[Participant answer]`
2. **What did you find most difficult?** `[Participant answer]`
3. **What would you improve?** `[Participant answer]`
4. **Would you use this in real life? Why?** `[Participant answer]`

#### 5. Final Summary
- **Top 3 things we learned:**
  1. `[Learning 1]`
  2. `[Learning 2]`
  3. `[Learning 3]`
- **Evidence collected:** `☐ Recordings   ☐ Screenshots   ☐ Quotes   ☐ Notes`

---

### User 2 — `[Participant Name]` (Customer / Persona: Ram)

#### 1. Basic Details

| Field | Entry |
|---|---|
| Observer's name | `[Observer Name]` |
| Date | `[DD-MM-2026]` |
| User / Participant | `[Participant Name / P2]` |
| User role | Packaging User (Customer) |
| Moderator | `[Moderator Name]` |
| Product tested | LoopBack Point Web Prototype (`[v1 / v2]`) |

#### 2. Task-wise Observations

| Task | What did the user do? | Where did they struggle or get confused? | What did the user say? (Exact quote) |
|---|---|---|---|
| Task 1: Find open station on route | `[Observed actions]` | `[Hesitation / confusion]` | `"[Exact quote]"` |
| Task 2: Check eligibility & drop off | `[Observed actions]` | `[Hesitation / confusion]` | `"[Exact quote]"` |
| Task 3: Recover from full station | `[Observed actions]` | `[Hesitation / confusion]` | `"[Exact quote]"` |
| Task 4: Set optional reminder | `[Observed actions]` | `[Hesitation / confusion]` | `"[Exact quote]"` |
| Task 5: Multi-container return *(if tested)* | `[Observed actions]` | `[Hesitation / confusion]` | `"[Exact quote]"` |

#### 3. Overall Observations
1. **What worked well?** `[Write observation]`
2. **What was difficult or confusing?** `[Write observation]`
3. **Did the user expect a missing feature or action?** `[Write observation]`
4. **What surprised you during testing?** `[Write observation]`

#### 4. User Feedback
1. **What did you find easiest?** `[Participant answer]`
2. **What did you find most difficult?** `[Participant answer]`
3. **What would you improve?** `[Participant answer]`
4. **Would you use this in real life? Why?** `[Participant answer]`

#### 5. Final Summary
- **Top 3 things we learned:**
  1. `[Learning 1]`
  2. `[Learning 2]`
  3. `[Learning 3]`
- **Evidence collected:** `☐ Recordings   ☐ Screenshots   ☐ Quotes   ☐ Notes`

---

### User 3 — `[Participant Name]` (Site Operator — `[Proxy: Yes / No]`)

#### 1. Basic Details

| Field | Entry |
|---|---|
| Observer's name | `[Observer Name]` |
| Date | `[DD-MM-2026]` |
| User / Participant | `[Participant Name / P3]` |
| User role | Site Operator (`[Proxy / Actual Staff]`) |
| Moderator | `[Moderator Name]` |
| Product tested | LoopBack Point Operator Dashboard (`[v1 / v2]`) |

#### 2. Task-wise Observations

| Task | What did the user do? | Where did they struggle or get confused? | What did the user say? (Exact quote) |
|---|---|---|---|
| Task 1: Find full station & open issues | `[Observed actions]` | `[Hesitation / confusion]` | `"[Exact quote]"` |
| Task 2: Log bin collection (`0%`) | `[Observed actions]` | `[Hesitation / confusion]` | `"[Exact quote]"` |
| Task 3: Resolve user issue | `[Observed actions]` | `[Hesitation / confusion]` | `"[Exact quote]"` |
| Task 4: Verify live sync in User view | `[Observed actions]` | `[Hesitation / confusion]` | `"[Exact quote]"` |

#### 3. Overall Observations
1. **What worked well?** `[Write observation]`
2. **What was difficult or confusing?** `[Write observation]`
3. **Did the user expect a missing feature or action?** `[Write observation]`
4. **What surprised you during testing?** `[Write observation]`

#### 4. User Feedback
1. **What did you find easiest?** `[Participant answer]`
2. **What did you find most difficult?** `[Participant answer]`
3. **What would you improve?** `[Participant answer]`
4. **Would you use this in real life? Why?** `[Participant answer]`

#### 5. Final Summary
- **Top 3 things we learned:**
  1. `[Learning 1]`
  2. `[Learning 2]`
  3. `[Learning 3]`
- **Evidence collected:** `☐ Recordings   ☐ Screenshots   ☐ Quotes   ☐ Notes`

---

## Usability Findings Tables

Turn your real observations into findings using one table per finding.

**Severity Scale:**
- **High:** User could not complete a task, or a core need is not met.
- **Medium:** User completed the task with difficulty or confusion.
- **Low:** Minor inconvenience or nice-to-have improvement.

*(Note: Below are blank templates ready for your observed evidence. After testing, cite which participants faced each issue and paste screenshots + exact quotes.)*

### Usability Finding 1

| Field | Details |
|---|---|
| **Finding s.no** | 1 |
| **Issue title** | `[Short name of observed issue]` |
| **Severity rating** | `[High / Medium / Low]` |
| **Issue description and screenshot** | `[What happened, which users faced it, exact quote, and screenshot from Version 1]` |
| **Recommendation for improvement** | `[One line on what should change]` |
| **Recommendation description and screenshot** | `[How the change works, with sketch or screenshot from Version 2]` |

### Usability Finding 2

| Field | Details |
|---|---|
| **Finding s.no** | 2 |
| **Issue title** | `[Short name of observed issue]` |
| **Severity rating** | `[High / Medium / Low]` |
| **Issue description and screenshot** | `[What happened, which users faced it, exact quote, and screenshot from Version 1]` |
| **Recommendation for improvement** | `[One line on what should change]` |
| **Recommendation description and screenshot** | `[How the change works, with sketch or screenshot from Version 2]` |

### Usability Finding 3

| Field | Details |
|---|---|
| **Finding s.no** | 3 |
| **Issue title** | `[Short name of observed issue]` |
| **Severity rating** | `[High / Medium / Low]` |
| **Issue description and screenshot** | `[What happened, which users faced it, exact quote, and screenshot from Version 1]` |
| **Recommendation for improvement** | `[One line on what should change]` |
| **Recommendation description and screenshot** | `[How the change works, with sketch or screenshot from Version 2]` |

---

## Q4. System Usability Scale (SUS) & Version 2 Improvements

### A. System Usability Scale (SUS) Questionnaire

After testing, each participant rates all 10 statements from **1 (Strongly Disagree)** to **5 (Strongly Agree)**.  
*Tip: Open `assignment8/sus-calculator.html` in your browser to automatically calculate every participant's score and the team average!*

| No. | Statement | P1 | P2 | P3 | P4 | P5 |
|---|---|---|---|---|---|---|
| 1 | I think that I would like to use this application frequently. *(+)* | `[1-5]` | `[1-5]` | `[1-5]` | `[ ]` | `[ ]` |
| 2 | I found the system unnecessarily complex. *(-)* | `[1-5]` | `[1-5]` | `[1-5]` | `[ ]` | `[ ]` |
| 3 | I thought the system was easy to use. *(+)* | `[1-5]` | `[1-5]` | `[1-5]` | `[ ]` | `[ ]` |
| 4 | I think that I would need the support of a technical person to be able to use this system. *(-)* | `[1-5]` | `[1-5]` | `[1-5]` | `[ ]` | `[ ]` |
| 5 | I found the various functions in this application were well-integrated. *(+)* | `[1-5]` | `[1-5]` | `[1-5]` | `[ ]` | `[ ]` |
| 6 | I thought there was too much inconsistency in this application. *(-)* | `[1-5]` | `[1-5]` | `[1-5]` | `[ ]` | `[ ]` |
| 7 | I would imagine that most people would learn to use this application very quickly. *(+)* | `[1-5]` | `[1-5]` | `[1-5]` | `[ ]` | `[ ]` |
| 8 | I found the application very cumbersome to use. *(-)* | `[1-5]` | `[1-5]` | `[1-5]` | `[ ]` | `[ ]` |
| 9 | I felt very confident using the application. *(+)* | `[1-5]` | `[1-5]` | `[1-5]` | `[ ]` | `[ ]` |
| 10 | I needed to learn a lot of things before I could get going with this application. *(-)* | `[1-5]` | `[1-5]` | `[1-5]` | `[ ]` | `[ ]` |
| **SUS** | **Participant Score (out of 100)** | **`[ ]`** | **`[ ]`** | **`[ ]`** | **`[ ]`** | **`[ ]`** |

**How SUS Is Calculated:**
- For **odd items (1, 3, 5, 7, 9)**: score contribution = `rating − 1`
- For **even items (2, 4, 6, 8, 10)**: score contribution = `5 − rating`
- Multiply the sum of all 10 contributions by **2.5** → Score out of **100**
- **68+** = above average usability
- **Below 80** = build **Version 2** demonstrating improvements to your **top two issues**

**Final Average SUS Score:** **`[XX.X] / 100`**

---

### B. Build Version 2 — Before & After Comparison

*(Candidate Version 2 improvements are already implemented on the `assignment8` branch so you can compare against `main` / Version 1. Adjust this table to match your **top two real issues** from testing.)*

| Before (Version 1 — `main`) | Issue / Evidence That Led to the Change | After (Version 2 — `assignment8`) |
|---|---|---|
| `[Insert screenshot of V1 Station screen]` | **Multi-container drop-off & unclear disabled CTA.** In V1, users can only return 1 container per flow, prep checkboxes default to pre-checked, and the disabled drop-off button gives no inline reason. *(`[Add real user quote/evidence here]`)* | `[Insert screenshot of V2 Station screen]` — Added quantity stepper (`1–5`, bounded by open slots), live capacity preview, opt-in prep checklist with **Confirm all 3** shortcut, and inline reason banner above the disabled button. |
| `[Insert screenshot of V1 Discover / Outcome / Reminders screen]` | **Discovery filtering, report confirmation & custom day picker.** In V1, Discover lacks search/item filtering, issue reports show only a fleeting 3-second toast without keeping the `ISS-xxx` ID, return history isn't saved, and "Custom day & time" has no day picker. *(`[Add real user quote/evidence here]`)* | `[Insert screenshot of V2 Discover / Outcome / Reminders screen]` — Added search & accepted-item filter, persistent inline `ISS-xxx` confirmation card, session **Recent Returns** receipt log, custom **Preferred Day** selector, and Operator **Open / Done / All** issue filter pills. |

---

## Final Submission Checklist

Before submitting your Word document (`.docx`):

- [ ] Testing goal, personas, four-question screener, and 3–5 tasks with success signs completed.
- [ ] Test completed with **3–5 real participants** who did not build the prototype (both Customer and Operator roles covered; any proxy clearly labeled).
- [ ] Observer worksheet and usability report completed for **every** participant.
- [ ] Usability findings documented with severity ratings, recommendations, exact quotes, and screenshots.
- [ ] SUS ratings collected for every participant and final average SUS score calculated.
- [ ] Version 2 Before & After screenshots included for the **top two issues**.
- [ ] Exported as **one clear, well-organised Word document** with consistent fonts, colours, alignment, and spacing.
