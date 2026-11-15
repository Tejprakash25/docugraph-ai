# CA Pilot Playbook

How we take DocuGraph AI to CA firms in Pune in the next 90 days. Short on
purpose: the next bottleneck is conversations, not documents.

## The offer, in one breath

"Give us one client's audit file. We'll set it up in your office, your team uses
it for 30 days on real checks, and we compare hours with your usual effort. ₹15,000
plus ₹5,000 setup. If it doesn't save your team time, don't continue."

## Who to talk to

- Partner or senior manager at firms with 2–15 audit staff, doing statutory and
  tax audits for SMEs (manufacturing, trading, services).
- Best moment: before a busy season (audit runs April–September, tax audit
  deadlines in September/October), when the pain is fresh.
- Where to find them: ICAI Pune branch events and CPE sessions, WIRC study
  circles, your own and your family's CA, referrals from every meeting.

## The first meeting (20 minutes)

Listen first. Show only after they've described their pain.

1. "Walk me through vouching purchases for a typical client. Where does the time go?"
2. "How many documents does one audit point usually need?"
3. "How do you find a payment in a bank statement today?"
4. "What did a junior get wrong last season that cost you time?"
5. Show the demo on the sample file: ask "Was INV-0418 paid in full?" and click the cited page.
6. "If this saved X hours on one file, what would that be worth to you?"
7. Ask for the pilot. If not now, ask who else you should meet.

Write down their exact words. They become the website copy.

## Objections and honest answers

| They say | We say |
|---|---|
| "Our client data can't leave the office." | Documents stay in your firm's own deployment. To write an answer, a few relevant passages go to our AI provider. If even that's too much, the Private plan runs everything on your server. |
| "AI makes things up." | That's why every claim cites a page you can open, citations that don't match are removed, and it says "not found" instead of guessing. You still make the judgement. |
| "We use Tally." | Export the Day Book as XML; we convert it during setup. Nothing is installed on the client's system. |
| "Our documents are scanned." | Not supported yet. Start the pilot on a client whose documents are digital PDFs and exports; reading scans is next. |
| "₹15,000 is a lot for a test." | It covers a visit, setup, training and 30 days of support on a real file. If it doesn't save time, you stop there. |

## Running a pilot

**Day 1, at the firm**
- Agree the success measure in writing: hours on this file vs. hours on a similar
  file last season.
- Remove details the check doesn't need (account numbers, PAN) with the firm.
- Convert Tally/Excel exports: `python -m tools.prepare_audit_file … --out …`.
- Load the documents, ask five real questions together, and click every citation.

**Days 2–29**
- Call on day 3 and day 10. Collect every question that failed; those are the roadmap.
- Log time with the team weekly (a simple sheet: task, minutes before, minutes with DocuGraph).

**Day 30**
- Compare hours. Present the number, the best three answers and the failures honestly.
- If time was saved: offer the Firm plan and ask for a written testimonial.
- If not: thank them, delete their data within 30 days, and ask what would have changed it.

## Scoreboard (update weekly)

| Week | Meetings | Demos shown | Pilots signed | Pilots live | Hours saved | Conversions | Testimonials |
|---|---|---|---|---|---|---|---|
| 5 | | | | | | | |
| 6 | | | | | | | |
| 7 | | | | | | | |
| 8 | | | | | | | |
| 9–12 | | | | | | | |

Targets: 20 meetings, 3 paid pilots, 1 conversion, 2 testimonials.

## Before the first real client file

- Host the API on a server in India and switch on HTTPS.
- Add workspace login (Phase 7). Today the workspace has no authentication and
  must only run on a machine you control.
- Configure a Groq or Gemini key; the offline fallback is for development only.
- Review the Terms and Privacy pages with a lawyer, and confirm the GST position with a CA.
