# AI search engines and crawlers

Reviewed 2026-11. Bot names and policies change. Verify against the provider's own documentation before making an access decision.

## Crawler tokens

| Token | Operator | What it does | Blocking effect |
|---|---|---|---|
| `Googlebot` | Google | Search crawl, including AI Overviews and AI Mode | Removes the page from Google Search and AI features |
| `Google-Extended` | Google | Controls Gemini training and grounding use | Does not affect Google Search or AI Overviews |
| `Bingbot` | Microsoft | Bing index, Copilot retrieval | Removes the page from Bing and Copilot |
| `OAI-SearchBot` | OpenAI | ChatGPT search index | Removes the page from ChatGPT search results |
| `GPTBot` | OpenAI | Model training | Does not remove the page from ChatGPT search |
| `ChatGPT-User` | OpenAI | User-triggered page fetch | Blocks live fetches when a user asks |
| `ClaudeBot` | Anthropic | Model training | Training only |
| `Claude-SearchBot` | Anthropic | Search index | Removes the page from Claude search |
| `Claude-User` | Anthropic | User-triggered fetch | Blocks live fetches |
| `PerplexityBot` | Perplexity | Search index | Removes the page from Perplexity results |
| `Perplexity-User` | Perplexity | User-triggered fetch | Blocks live fetches |
| `Applebot` | Apple | Siri, Spotlight, Safari suggestions | Removes Apple surfaces |
| `Applebot-Extended` | Apple | Apple Intelligence model training | Training only; does not remove Apple search surfaces |
| `CCBot` | Common Crawl | Open crawl corpus | Removes the page from Common Crawl derivatives |

The common mistake: blocking a training bot and assuming it removes the site from the assistant. Search and training are separate controls at OpenAI, Anthropic, and Google.

## Citation surfaces

| Surface | Retrieval source | Notes |
|---|---|---|
| Google AI Overviews | Google index | Uses Googlebot. No separate opt-out for the overview itself |
| Google AI Mode | Google index | Same crawl, conversational UI |
| ChatGPT search | `OAI-SearchBot` index plus live fetch | Cites sources with links |
| Perplexity | `PerplexityBot` index plus live fetch | Heavy citation, follows fresh pages |
| Microsoft Copilot | Bing index | Bing Webmaster Tools matters |
| Gemini app | Google index and grounding | Consumer app behavior varies by region |
| Claude with web search | Anthropic search | Smaller citation footprint |

## What each engine tends to cite

This is a pattern, not a rule. Sample your own prompts.

- **Google AI Overviews**: pages that already rank, with clear passages and structured facts. Local and commercial queries lean on Business Profiles and directories.
- **ChatGPT search**: pages with explicit answers, lists, and comparisons. Often cites 3 to 8 sources.
- **Perplexity**: fresh pages, direct answers, and sources with dates. Rewards specificity.
- **Copilot**: Bing-ranked pages, often Microsoft properties and established sites.

## Measurement caveats

- Answers are non-deterministic. The same prompt can cite different pages on different runs.
- Results vary by account, location, language, and date.
- There is no public API for AI Overview citations. Record screenshots and dates.
- Model updates change answers without any change on your site.
- Referral traffic from AI assistants is undercounted. Many sessions arrive as direct or are stripped of referrer.
- Citation share from 10 prompts is an anecdote. Use 20 to 50 and repeat monthly.

## Access decision

| Goal | Action |
|---|---|
| Appear in AI answers | Allow search bots: `Googlebot`, `OAI-SearchBot`, `PerplexityBot`, `Bingbot`, `Claude-SearchBot` |
| Keep training data out | Block training bots: `GPTBot`, `ClaudeBot`, `Google-Extended`, `Applebot-Extended`, `CCBot` |
| Both | Allow search bots, block training bots. They are separate tokens |
| Licensing revenue | This is a business decision, not a robots.txt trick. Talk to the provider |

Blocking `Google-Extended` does not remove a site from AI Overviews. Blocking `GPTBot` does not remove it from ChatGPT search. Say so before anyone makes a decision based on the wrong token.

## llms.txt

- A proposed markdown file at `/llms.txt` listing key pages and descriptions.
- No major search engine has committed to using it for citations.
- Useful as a clean index for agents and crawlers that choose to read it.
- Not an access control. `robots.txt` is.
- Not a substitute for crawlable HTML.
