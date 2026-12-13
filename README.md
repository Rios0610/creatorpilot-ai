# CreatorPilot AI

[Open the studio](https://creatorpilot-ai.vinousoffer32.chatgpt.site) · [TensorPass AI Connect](https://github.com/tensorpass/aiconnect)

A browser-based campaign workspace by Ritwik Upadhyay. Start with one brief, keep the audience and goal consistent, and adapt the story to the way people use each channel.

## Try a launch campaign

Select **Try an example** for a TensorPass launch brief. Set a campaign goal, then switch formats without losing your work in the current tab.

| Format | What the prompt asks for |
| --- | --- |
| Instagram | A hook, story, call to action and relevant hashtags |
| Reel | A 30-second script with shot directions and timecodes |
| YouTube | Five video concepts with title, thumbnail and payoff |
| LinkedIn | A professional post with actionable takeaways |
| Content calendar | Seven days of channel choices, hooks, calls to action and metrics |

For example, test a demo Reel for discovery, follow up with a LinkedIn breakdown for consideration, then invite viewers to try the product. Track demo starts per link click to judge activation. CreatorPilot does not collect analytics.

## Connect your account

Choose **Connect AI**. If prompted, install TensorPass AI Wallet, connect a supported free account and refresh. Approve the site in the wallet, then select **Generate**. Provider limits apply. No app API keys, paid fallback or simulated responses are included.

You can write directly in Output without connecting. **Save** stores a snapshot. **Plan** saves a dated snapshot in the calendar agenda. A generated weekly plan is editable text. Schedule individual posts manually. There is no automatic publishing or cloud sync.

## Local setup

Use Node.js 22 or later, npm and Python 3.

```sh
git clone https://github.com/Rios0610/creatorpilot-ai.git
cd creatorpilot-ai
npm ci
npm run build
python3 -m http.server 8080 --directory dist
```

Open http://localhost:8080. Rebuild after changing studio.js. Deploy the contents of dist to any static HTTPS host. Keep index.html and style.css in dist when rebuilding.

## Implementation and privacy

The source in studio.js uses AiConnect for connection state, runConversation with the connected session for streaming, and finalAnswer for completed text. esbuild bundles the SDK and Lucide icons locally. The site sends the brief, selected controls, date and format instructions through the connected provider during generation. Review sensitive material before sending. Saved topics and outputs stay in localStorage on this browser until deleted or site data is cleared. Unsaved drafts disappear on reload.

## Verification

The build, format switching, missing-wallet prompt and dated draft persistence after reload were checked in a browser. Connected generation still requires validation with a real wallet. To verify, generate in each format, check the requested structure, cancel a second request and confirm the previous draft is restored. Disconnect and verify that generation requests a connection again.

### Check all five formats with a connected wallet

Choose **Connect AI** in the same browser profile as the wallet. Approve this site, select **Try an example**, then **Generate all five**. Confirm **Run five requests** only if you want to use five requests from your account. The studio runs them sequentially and reports returned character counts or errors. Switch format tabs to inspect each answer. Counts verify receipt only, so check quality separately. Stop cancels the active request and skips remaining formats. Save drafts before reloading.
