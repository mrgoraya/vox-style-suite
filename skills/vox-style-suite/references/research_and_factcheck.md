# Research and fact-check

Explainers live or die on trust. One wrong date in a comment section undoes ten good scenes. Every video gets the same three steps: a cited brief, a script built only from it, and an **independent fact-check by a separate subagent** before the user sees the script.

## Sources, best first

1. **Primary records**: government and national archives (e.g. the US National Archives, Library of Congress), treaty texts, official statistics, court records, original letters and newspapers from the time.
2. **Official historians and museums**: the US Office of the Historian (history.state.gov), the National Park Service, the Smithsonian, national museums and archives of other countries.
3. **Encyclopedias and reference works with editors**: Britannica, Oxford references, university presses, scholarly books.
4. **Reputable journalism and explainers**: Reuters, AP, AFP, BBC, NPR, The Guardian, NYT, Washington Post, Al Jazeera, History.com, National Geographic.
5. **Wikipedia only to find sources**, never as the only source of a number.

Note each source's date. For current events the newest reliable report wins; keep older numbers only if the script says "at the time".

## The two-source rule

Every number, date, name, place and claim in the narration **and on screen** (tags, scribbles, ransom numbers, cards, maps) needs **two independent sources**. Two articles copying the same press release or the same Wikipedia line count as one.

- If only one side says it, the script says so: "Russia says...", "according to the Treasury...".
- If sources disagree, use a range or attribute both ("historians disagree"), and note it in the brief.
- Causes and motives ("why did they sell?") are interpretations: name several reasons, don't state one as the cause.
- Prefer "about", "nearly" or "thousands" over a precise number you can't source twice.
- Rounding is fine if it is honest: 1.9 ¢ an acre may be said as "about two cents"; a 3.8 km gap may be shown as "< 4 km".

## On-screen quotes and documents

- A quote in quote marks is copied word for word from a source you opened, with who said it and when. Never paraphrase into quote marks.
- Recreated documents (a check, a telegram, a newspaper) are labelled or obviously stylised, and every name, amount and date on them must match the real one (spelling included).
- Names: use the spelling of the best source and keep it the same everywhere (narration, tags, documents).

## The brief

Before writing the script, save `<project>/research/brief.md`:

```
# Brief: <topic>
## Key facts
| # | Fact (as it will be said or shown) | Source 1 (title, date, URL) | Source 2 | Notes |
## Conflicting figures
| Item | Claim A (source) | Claim B (source) | Wording used |
## Interpretations
<reasons / motives and who argues them>
## Fact-check log
<filled in after the subagent>
```

Then write the script using only what the brief supports.

## Independent fact-check (always)

After the draft script **and** the beat sheet's on-screen text exist, start a **separate subagent** (Agent tool, general-purpose, with web search). Give it only:

1. the script text,
2. every piece of on-screen text (tags, cards, numbers, labels, documents),
3. the brief's source list,

and this instruction (don't give it your conclusions):

> You are an independent fact-checker. Open the sources yourself and search for more where needed; don't trust the brief. For every number, date, name, spelling, place, quote and causal claim in the script and the on-screen text, answer CONFIRMED (with two independent sources), WRONG (with the correct value and source) or UNSUPPORTED (only one source, or none). Look especially for: dates off by a day or a year, numbers that later sources corrected, rounded numbers that are no longer honest, misspelled names, quotes that don't match word for word, one side's claim stated as fact, a single cause given for something historians argue about, and on-screen text that contradicts the narration. Return a table: item | verdict | correct value | sources. Then list anything misleading even if technically true.

Fix every WRONG and UNSUPPORTED item: correct it, attribute it, soften it, or cut it. Add the changes to the brief's **Fact-check log**. Only then show the script to the user, with a one-line summary of the fact-check ("23 facts checked, 2 fixed").

If the video is already built when a problem is found, fix the script line, re-record that chapter's narration (`narrate.py --only chNN`), re-align, fix the scene, and render the changed chapter again.

## Map facts

- Look up coordinates (lon, lat) for every pin; never place pins by eye.
- Borders change: draw the borders of the year you are talking about, or say "today's borders" on screen.
- Routes for real journeys follow sourced paths; paths you can't source are drawn as illustrative.
- Disputed borders and names: use Natural Earth's defaults and say so if the story depends on them.
