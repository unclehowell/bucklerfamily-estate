# Do You Want Me To?

Public, agent-ready prompts for community contributions to BucklerFamily.Estate.

## How prompts work

- Each prompt is a bounded task with a target repository and a complete agent instruction.
- Contributors run prompts with their own agent and GitHub access.
- Agents must read the site's contribution guide, check the issue ledger, work in the authoritative repository, test and open a pull request.
- No prompt authorises merge, deployment, spending, outreach or access to private correspondence.
- Generated prompts are suggestions only. The scheduled NVIDIA job creates a review PR; it does not write directly to the published site.

## NVIDIA generation

Add the repository Actions secret `NVIDIA_API_KEY`. The scheduled workflow calls NVIDIA's OpenAI-compatible chat completions endpoint from GitHub Actions. The key is never exposed to the browser or committed. Model defaults to `meta/llama-3.3-70b-instruct` and can be changed with the `NVIDIA_MODEL` repository variable.

The generator reads only public website resources and the public app/repository inventory. It validates the returned JSON and limits prompt count and size. All generated updates are submitted as a pull request for review.
