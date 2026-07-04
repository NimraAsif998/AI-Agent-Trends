import { db, categoriesTable, agentsTable, trendPointsTable, newsItemsTable } from "@workspace/db";
import { logger } from "./lib/logger";

const categories = [
  { id: "cat-coding", slug: "coding-agents", name: "Coding Agents", description: "AI agents that write, refactor, and review code autonomously." },
  { id: "cat-research", slug: "research-agents", name: "Research Agents", description: "Agents that gather, synthesize, and reason over information." },
  { id: "cat-automation", slug: "automation-agents", name: "Automation Agents", description: "Agents that automate multi-step workflows and tasks." },
  { id: "cat-browser", slug: "browser-agents", name: "Browser Agents", description: "Agents that navigate and act on the web on your behalf." },
  { id: "cat-support", slug: "customer-support-agents", name: "Customer Support Agents", description: "Agents that resolve customer tickets and conversations." },
  { id: "cat-sales", slug: "sales-agents", name: "Sales Agents", description: "Agents that qualify leads and drive sales workflows." },
  { id: "cat-marketing", slug: "marketing-agents", name: "Marketing Agents", description: "Agents that generate campaigns, content, and creative." },
  { id: "cat-finance", slug: "finance-agents", name: "Finance Agents", description: "Agents that analyze markets and automate financial tasks." },
  { id: "cat-healthcare", slug: "healthcare-agents", name: "Healthcare Agents", description: "Agents assisting clinical and healthcare workflows." },
  { id: "cat-framework", slug: "multi-agent-frameworks", name: "Multi-Agent Frameworks", description: "Frameworks for orchestrating teams of cooperating agents." },
];

type SeedAgent = {
  slug: string;
  name: string;
  categorySlug: string;
  description: string;
  trendStatus: "rising" | "stable" | "falling";
  trendScore: number;
  weeklyGrowthPct: number;
  githubStars: number;
  communityScore: number;
  searchPopularity: number;
  website: string;
  githubUrl: string;
  docsUrl: string;
  creator: string;
  license: string;
  language: string;
  releaseDate: string;
  forks: number;
  contributors: number;
  releases: number;
  openIssues: number;
  monthlyDownloads: number;
  redditMentions: number;
  hackerNewsMentions: number;
  productHuntVotes: number;
  healthScore: number;
};

const agentDefs: SeedAgent[] = [
  { slug: "autogpt", name: "AutoGPT", categorySlug: "automation-agents", description: "One of the earliest autonomous GPT-4 agents that chains goals into self-directed tasks.", trendStatus: "stable", trendScore: 78, weeklyGrowthPct: 1.2, githubStars: 172000, communityScore: 88, searchPopularity: 74, website: "https://autogpt.net", githubUrl: "https://github.com/Significant-Gravitas/AutoGPT", docsUrl: "https://docs.agpt.co", creator: "Significant Gravitas", license: "MIT", language: "Python", releaseDate: "2023-03-30", forks: 45000, contributors: 780, releases: 42, openIssues: 210, monthlyDownloads: 340000, redditMentions: 2100, hackerNewsMentions: 480, productHuntVotes: 3200, healthScore: 82 },
  { slug: "langchain", name: "LangChain", categorySlug: "multi-agent-frameworks", description: "The most widely adopted framework for composing LLM chains, tools, and agents.", trendStatus: "rising", trendScore: 94, weeklyGrowthPct: 4.8, githubStars: 96000, communityScore: 96, searchPopularity: 97, website: "https://langchain.com", githubUrl: "https://github.com/langchain-ai/langchain", docsUrl: "https://python.langchain.com/docs", creator: "LangChain Inc.", license: "MIT", language: "Python", releaseDate: "2022-10-17", forks: 15600, contributors: 3100, releases: 620, openIssues: 480, monthlyDownloads: 9200000, redditMentions: 5400, hackerNewsMentions: 1200, productHuntVotes: 1800, healthScore: 95 },
  { slug: "crewai", name: "CrewAI", categorySlug: "multi-agent-frameworks", description: "Framework for orchestrating role-playing autonomous agents that collaborate as a crew.", trendStatus: "rising", trendScore: 91, weeklyGrowthPct: 7.3, githubStars: 24800, communityScore: 84, searchPopularity: 79, website: "https://crewai.com", githubUrl: "https://github.com/crewAIInc/crewAI", docsUrl: "https://docs.crewai.com", creator: "João Moura", license: "MIT", language: "Python", releaseDate: "2023-10-01", forks: 3300, contributors: 210, releases: 96, openIssues: 140, monthlyDownloads: 620000, redditMentions: 1400, hackerNewsMentions: 260, productHuntVotes: 2100, healthScore: 88 },
  { slug: "autogen", name: "AutoGen", categorySlug: "multi-agent-frameworks", description: "Microsoft's framework for building multi-agent conversational applications.", trendStatus: "rising", trendScore: 90, weeklyGrowthPct: 5.1, githubStars: 34200, communityScore: 90, searchPopularity: 83, website: "https://microsoft.github.io/autogen", githubUrl: "https://github.com/microsoft/autogen", docsUrl: "https://microsoft.github.io/autogen/docs", creator: "Microsoft", license: "MIT", language: "Python", releaseDate: "2023-09-19", forks: 5100, contributors: 380, releases: 58, openIssues: 320, monthlyDownloads: 780000, redditMentions: 1600, hackerNewsMentions: 340, productHuntVotes: 900, healthScore: 90 },
  { slug: "devin", name: "Devin", categorySlug: "coding-agents", description: "The first fully autonomous AI software engineer capable of end-to-end development tasks.", trendStatus: "rising", trendScore: 93, weeklyGrowthPct: 9.6, githubStars: 0, communityScore: 92, searchPopularity: 99, website: "https://cognition.ai/devin", githubUrl: "https://github.com/cognition-labs", docsUrl: "https://docs.cognition.ai", creator: "Cognition Labs", license: "Proprietary", language: "Closed Source", releaseDate: "2024-03-12", forks: 0, contributors: 0, releases: 12, openIssues: 0, monthlyDownloads: 0, redditMentions: 4200, hackerNewsMentions: 980, productHuntVotes: 5600, healthScore: 74 },
  { slug: "github-copilot-workspace", name: "GitHub Copilot Workspace", categorySlug: "coding-agents", description: "GitHub's agentic coding environment that turns issues into shippable pull requests.", trendStatus: "rising", trendScore: 89, weeklyGrowthPct: 6.4, githubStars: 0, communityScore: 87, searchPopularity: 91, website: "https://github.com/features/copilot", githubUrl: "https://github.com/github/copilot-docs", docsUrl: "https://docs.github.com/copilot", creator: "GitHub", license: "Proprietary", language: "Closed Source", releaseDate: "2024-04-29", forks: 0, contributors: 0, releases: 20, openIssues: 0, monthlyDownloads: 0, redditMentions: 1800, hackerNewsMentions: 420, productHuntVotes: 1200, healthScore: 84 },
  { slug: "aider", name: "Aider", categorySlug: "coding-agents", description: "Terminal-based AI pair programmer that edits code directly in your local git repo.", trendStatus: "rising", trendScore: 87, weeklyGrowthPct: 6.9, githubStars: 24100, communityScore: 89, searchPopularity: 76, website: "https://aider.chat", githubUrl: "https://github.com/paul-gauthier/aider", docsUrl: "https://aider.chat/docs", creator: "Paul Gauthier", license: "Apache-2.0", language: "Python", releaseDate: "2023-05-01", forks: 2200, contributors: 240, releases: 180, openIssues: 95, monthlyDownloads: 410000, redditMentions: 2600, hackerNewsMentions: 610, productHuntVotes: 1400, healthScore: 91 },
  { slug: "cursor", name: "Cursor", categorySlug: "coding-agents", description: "An AI-native code editor built for agentic pair programming at speed.", trendStatus: "rising", trendScore: 96, weeklyGrowthPct: 8.2, githubStars: 0, communityScore: 94, searchPopularity: 98, website: "https://cursor.com", githubUrl: "https://github.com/getcursor/cursor", docsUrl: "https://docs.cursor.com", creator: "Anysphere", license: "Proprietary", language: "Closed Source", releaseDate: "2023-03-14", forks: 0, contributors: 0, releases: 74, openIssues: 0, monthlyDownloads: 0, redditMentions: 6800, hackerNewsMentions: 1400, productHuntVotes: 4100, healthScore: 93 },
  { slug: "browser-use", name: "Browser Use", categorySlug: "browser-agents", description: "Open-source library that lets AI agents control a real browser to complete web tasks.", trendStatus: "rising", trendScore: 85, weeklyGrowthPct: 12.4, githubStars: 41000, communityScore: 80, searchPopularity: 71, website: "https://browser-use.com", githubUrl: "https://github.com/browser-use/browser-use", docsUrl: "https://docs.browser-use.com", creator: "Browser Use", license: "MIT", language: "Python", releaseDate: "2024-11-01", forks: 4600, contributors: 130, releases: 38, openIssues: 160, monthlyDownloads: 210000, redditMentions: 1300, hackerNewsMentions: 290, productHuntVotes: 2600, healthScore: 79 },
  { slug: "operator", name: "Operator", categorySlug: "browser-agents", description: "OpenAI's research preview agent that operates a browser to complete tasks on your behalf.", trendStatus: "stable", trendScore: 80, weeklyGrowthPct: 1.8, githubStars: 0, communityScore: 82, searchPopularity: 88, website: "https://openai.com/index/introducing-operator", githubUrl: "https://github.com/openai", docsUrl: "https://platform.openai.com/docs", creator: "OpenAI", license: "Proprietary", language: "Closed Source", releaseDate: "2025-01-23", forks: 0, contributors: 0, releases: 6, openIssues: 0, monthlyDownloads: 0, redditMentions: 2100, hackerNewsMentions: 520, productHuntVotes: 1900, healthScore: 76 },
  { slug: "perplexity-research", name: "Perplexity Deep Research", categorySlug: "research-agents", description: "An autonomous research agent that browses, reads, and synthesizes long-form reports.", trendStatus: "rising", trendScore: 86, weeklyGrowthPct: 5.6, githubStars: 0, communityScore: 81, searchPopularity: 84, website: "https://perplexity.ai", githubUrl: "https://github.com/perplexity-ai", docsUrl: "https://docs.perplexity.ai", creator: "Perplexity AI", license: "Proprietary", language: "Closed Source", releaseDate: "2025-02-14", forks: 0, contributors: 0, releases: 9, openIssues: 0, monthlyDownloads: 0, redditMentions: 1500, hackerNewsMentions: 310, productHuntVotes: 1600, healthScore: 80 },
  { slug: "gpt-researcher", name: "GPT Researcher", categorySlug: "research-agents", description: "Open-source autonomous agent that produces detailed, cited research reports.", trendStatus: "stable", trendScore: 74, weeklyGrowthPct: 2.1, githubStars: 17800, communityScore: 77, searchPopularity: 62, website: "https://gptr.dev", githubUrl: "https://github.com/assafelovic/gpt-researcher", docsUrl: "https://docs.gptr.dev", creator: "Assaf Elovic", license: "Apache-2.0", language: "Python", releaseDate: "2023-05-12", forks: 2400, contributors: 190, releases: 64, openIssues: 88, monthlyDownloads: 180000, redditMentions: 780, hackerNewsMentions: 160, productHuntVotes: 940, healthScore: 78 },
  { slug: "zapier-agents", name: "Zapier Agents", categorySlug: "automation-agents", description: "No-code AI agents that automate cross-app workflows across thousands of integrations.", trendStatus: "rising", trendScore: 82, weeklyGrowthPct: 3.9, githubStars: 0, communityScore: 79, searchPopularity: 72, website: "https://zapier.com/agents", githubUrl: "https://github.com/zapier", docsUrl: "https://help.zapier.com", creator: "Zapier", license: "Proprietary", language: "Closed Source", releaseDate: "2024-06-18", forks: 0, contributors: 0, releases: 30, openIssues: 0, monthlyDownloads: 0, redditMentions: 640, hackerNewsMentions: 90, productHuntVotes: 1100, healthScore: 81 },
  { slug: "n8n", name: "n8n", categorySlug: "automation-agents", description: "Fair-code workflow automation platform with native AI agent nodes.", trendStatus: "rising", trendScore: 88, weeklyGrowthPct: 4.4, githubStars: 61000, communityScore: 91, searchPopularity: 80, website: "https://n8n.io", githubUrl: "https://github.com/n8n-io/n8n", docsUrl: "https://docs.n8n.io", creator: "n8n GmbH", license: "Sustainable Use License", language: "TypeScript", releaseDate: "2019-06-01", forks: 18300, contributors: 620, releases: 340, openIssues: 410, monthlyDownloads: 1200000, redditMentions: 1900, hackerNewsMentions: 380, productHuntVotes: 1300, healthScore: 89 },
  { slug: "intercom-fin", name: "Intercom Fin", categorySlug: "customer-support-agents", description: "AI customer service agent that resolves support tickets autonomously with brand voice.", trendStatus: "stable", trendScore: 76, weeklyGrowthPct: 1.4, githubStars: 0, communityScore: 74, searchPopularity: 58, website: "https://intercom.com/fin", githubUrl: "https://github.com/intercom", docsUrl: "https://developers.intercom.com", creator: "Intercom", license: "Proprietary", language: "Closed Source", releaseDate: "2023-10-03", forks: 0, contributors: 0, releases: 24, openIssues: 0, monthlyDownloads: 0, redditMentions: 320, hackerNewsMentions: 60, productHuntVotes: 700, healthScore: 79 },
  { slug: "decagon", name: "Decagon", categorySlug: "customer-support-agents", description: "Enterprise-grade conversational AI agents for customer support automation.", trendStatus: "rising", trendScore: 83, weeklyGrowthPct: 6.1, githubStars: 0, communityScore: 75, searchPopularity: 55, website: "https://decagon.ai", githubUrl: "https://github.com/decagon-ai", docsUrl: "https://docs.decagon.ai", creator: "Decagon", license: "Proprietary", language: "Closed Source", releaseDate: "2024-02-20", forks: 0, contributors: 0, releases: 14, openIssues: 0, monthlyDownloads: 0, redditMentions: 210, hackerNewsMentions: 80, productHuntVotes: 860, healthScore: 77 },
  { slug: "artisan-ai", name: "Artisan AI", categorySlug: "sales-agents", description: "AI sales agent 'Ava' that automates outbound prospecting end-to-end.", trendStatus: "rising", trendScore: 81, weeklyGrowthPct: 5.8, githubStars: 0, communityScore: 70, searchPopularity: 61, website: "https://artisan.co", githubUrl: "https://github.com/artisan-ai", docsUrl: "https://docs.artisan.co", creator: "Artisan", license: "Proprietary", language: "Closed Source", releaseDate: "2024-01-10", forks: 0, contributors: 0, releases: 18, openIssues: 0, monthlyDownloads: 0, redditMentions: 480, hackerNewsMentions: 130, productHuntVotes: 1500, healthScore: 75 },
  { slug: "eleven-labs-agent", name: "11x Digital Worker", categorySlug: "sales-agents", description: "Autonomous digital workers that run outbound sales and SDR functions.", trendStatus: "falling", trendScore: 58, weeklyGrowthPct: -3.2, githubStars: 0, communityScore: 60, searchPopularity: 48, website: "https://11x.ai", githubUrl: "https://github.com/11x-ai", docsUrl: "https://docs.11x.ai", creator: "11x", license: "Proprietary", language: "Closed Source", releaseDate: "2023-11-05", forks: 0, contributors: 0, releases: 10, openIssues: 0, monthlyDownloads: 0, redditMentions: 140, hackerNewsMentions: 40, productHuntVotes: 520, healthScore: 62 },
  { slug: "jasper-agents", name: "Jasper Agents", categorySlug: "marketing-agents", description: "Marketing-focused AI agents that generate and orchestrate campaign content.", trendStatus: "stable", trendScore: 70, weeklyGrowthPct: 0.9, githubStars: 0, communityScore: 68, searchPopularity: 64, website: "https://jasper.ai", githubUrl: "https://github.com/jasper-ai", docsUrl: "https://docs.jasper.ai", creator: "Jasper", license: "Proprietary", language: "Closed Source", releaseDate: "2023-08-22", forks: 0, contributors: 0, releases: 22, openIssues: 0, monthlyDownloads: 0, redditMentions: 260, hackerNewsMentions: 45, productHuntVotes: 610, healthScore: 71 },
  { slug: "adcopy-ai", name: "AdCreative Agent", categorySlug: "marketing-agents", description: "Generates and iterates ad creative and copy autonomously based on performance data.", trendStatus: "falling", trendScore: 54, weeklyGrowthPct: -2.6, githubStars: 0, communityScore: 55, searchPopularity: 41, website: "https://adcreative.ai", githubUrl: "https://github.com/adcreative-ai", docsUrl: "https://docs.adcreative.ai", creator: "AdCreative.ai", license: "Proprietary", language: "Closed Source", releaseDate: "2022-09-14", forks: 0, contributors: 0, releases: 16, openIssues: 0, monthlyDownloads: 0, redditMentions: 90, hackerNewsMentions: 20, productHuntVotes: 380, healthScore: 58 },
  { slug: "rogo", name: "Rogo", categorySlug: "finance-agents", description: "AI research analyst agent purpose-built for investment banking workflows.", trendStatus: "rising", trendScore: 79, weeklyGrowthPct: 4.7, githubStars: 0, communityScore: 66, searchPopularity: 52, website: "https://rogo.ai", githubUrl: "https://github.com/rogo-ai", docsUrl: "https://docs.rogo.ai", creator: "Rogo", license: "Proprietary", language: "Closed Source", releaseDate: "2024-05-30", forks: 0, contributors: 0, releases: 11, openIssues: 0, monthlyDownloads: 0, redditMentions: 110, hackerNewsMentions: 55, productHuntVotes: 640, healthScore: 74 },
  { slug: "hebbia", name: "Hebbia", categorySlug: "finance-agents", description: "Enterprise AI agent platform for financial research and diligence at scale.", trendStatus: "stable", trendScore: 72, weeklyGrowthPct: 1.6, githubStars: 0, communityScore: 63, searchPopularity: 49, website: "https://hebbia.ai", githubUrl: "https://github.com/hebbia-ai", docsUrl: "https://docs.hebbia.ai", creator: "Hebbia", license: "Proprietary", language: "Closed Source", releaseDate: "2023-04-11", forks: 0, contributors: 0, releases: 15, openIssues: 0, monthlyDownloads: 0, redditMentions: 95, hackerNewsMentions: 38, productHuntVotes: 410, healthScore: 70 },
  { slug: "hippocratic-ai", name: "Hippocratic AI", categorySlug: "healthcare-agents", description: "Safety-focused generative AI agents for non-diagnostic healthcare tasks.", trendStatus: "rising", trendScore: 77, weeklyGrowthPct: 3.5, githubStars: 0, communityScore: 65, searchPopularity: 56, website: "https://hippocraticai.com", githubUrl: "https://github.com/hippocratic-ai", docsUrl: "https://docs.hippocraticai.com", creator: "Hippocratic AI", license: "Proprietary", language: "Closed Source", releaseDate: "2023-05-04", forks: 0, contributors: 0, releases: 13, openIssues: 0, monthlyDownloads: 0, redditMentions: 180, hackerNewsMentions: 70, productHuntVotes: 590, healthScore: 76 },
  { slug: "abridge", name: "Abridge", categorySlug: "healthcare-agents", description: "AI agent that turns clinical conversations into structured medical documentation.", trendStatus: "rising", trendScore: 84, weeklyGrowthPct: 4.2, githubStars: 0, communityScore: 72, searchPopularity: 60, website: "https://abridge.com", githubUrl: "https://github.com/abridge-ai", docsUrl: "https://docs.abridge.com", creator: "Abridge", license: "Proprietary", language: "Closed Source", releaseDate: "2022-11-19", forks: 0, contributors: 0, releases: 27, openIssues: 0, monthlyDownloads: 0, redditMentions: 150, hackerNewsMentions: 65, productHuntVotes: 720, healthScore: 81 },
  { slug: "metagpt", name: "MetaGPT", categorySlug: "multi-agent-frameworks", description: "Multi-agent framework that simulates an entire software company for one-line requirements.", trendStatus: "stable", trendScore: 73, weeklyGrowthPct: 0.6, githubStars: 45200, communityScore: 82, searchPopularity: 66, website: "https://deepwisdom.ai", githubUrl: "https://github.com/geekan/MetaGPT", docsUrl: "https://docs.deepwisdom.ai", creator: "DeepWisdom", license: "MIT", language: "Python", releaseDate: "2023-08-01", forks: 5400, contributors: 150, releases: 88, openIssues: 130, monthlyDownloads: 95000, redditMentions: 720, hackerNewsMentions: 210, productHuntVotes: 640, healthScore: 80 },
  { slug: "openhands", name: "OpenHands", categorySlug: "coding-agents", description: "Open-source platform for AI software development agents that write and run code.", trendStatus: "rising", trendScore: 80, weeklyGrowthPct: 4.9, githubStars: 48900, communityScore: 83, searchPopularity: 68, website: "https://all-hands.dev", githubUrl: "https://github.com/All-Hands-AI/OpenHands", docsUrl: "https://docs.all-hands.dev", creator: "All Hands AI", license: "MIT", language: "Python", releaseDate: "2024-03-01", forks: 5600, contributors: 290, releases: 70, openIssues: 260, monthlyDownloads: 130000, redditMentions: 880, hackerNewsMentions: 240, productHuntVotes: 1050, healthScore: 83 },
  { slug: "manus", name: "Manus", categorySlug: "automation-agents", description: "General-purpose autonomous agent that plans and executes complex multi-step tasks.", trendStatus: "rising", trendScore: 92, weeklyGrowthPct: 10.8, githubStars: 0, communityScore: 85, searchPopularity: 95, website: "https://manus.im", githubUrl: "https://github.com/manus-ai", docsUrl: "https://docs.manus.im", creator: "Monica", license: "Proprietary", language: "Closed Source", releaseDate: "2025-03-06", forks: 0, contributors: 0, releases: 8, openIssues: 0, monthlyDownloads: 0, redditMentions: 3400, hackerNewsMentions: 720, productHuntVotes: 3900, healthScore: 78 },
];

const newsDefs = [
  { id: "news-1", type: "release", title: "Manus opens general availability after invite-only beta", summary: "The autonomous agent that went viral for planning multi-step tasks is now open to everyone.", agentSlug: "manus", url: "https://manus.im/blog/ga" },
  { id: "news-2", type: "funding", title: "Cognition Labs raises new round at multi-billion valuation", summary: "The team behind Devin secures fresh funding to expand its autonomous engineering agent.", agentSlug: "devin", url: "https://cognition.ai/blog/funding" },
  { id: "news-3", type: "feature", title: "Cursor ships multi-file agent mode", summary: "Cursor's agent can now plan and edit across an entire codebase in a single request.", agentSlug: "cursor", url: "https://cursor.com/changelog" },
  { id: "news-4", type: "github_release", title: "LangChain v0.3 stabilizes the agent executor API", summary: "A major release focused on agent reliability, streaming, and tool-calling consistency.", agentSlug: "langchain", url: "https://github.com/langchain-ai/langchain/releases" },
  { id: "news-5", type: "industry", title: "Browser-controlling agents become the fastest-growing category", summary: "Search interest and GitHub activity for browser agents nearly doubled this quarter.", agentSlug: null, url: "https://example.com/industry/browser-agents" },
  { id: "news-6", type: "release", title: "CrewAI launches enterprise orchestration tier", summary: "New tooling for observability and guardrails when running crews of agents in production.", agentSlug: "crewai", url: "https://crewai.com/blog/enterprise" },
  { id: "news-7", type: "github_release", title: "n8n adds native AI agent node with tool-calling", summary: "Workflow automation platform n8n ships first-class support for LLM agents.", agentSlug: "n8n", url: "https://github.com/n8n-io/n8n/releases" },
  { id: "news-8", type: "funding", title: "Decagon raises Series B to scale support automation", summary: "Enterprise customer support agent startup expands after strong retention numbers.", agentSlug: "decagon", url: "https://decagon.ai/news/series-b" },
  { id: "news-9", type: "feature", title: "AutoGen introduces AgentChat, a simplified multi-agent API", summary: "Microsoft's framework gets a cleaner high-level interface for building agent teams.", agentSlug: "autogen", url: "https://microsoft.github.io/autogen/blog" },
  { id: "news-10", type: "industry", title: "GitHub Copilot Workspace expands beyond issue-to-PR flows", summary: "New agentic capabilities let the tool handle refactors and multi-repo changes.", agentSlug: "github-copilot-workspace", url: "https://github.blog/copilot-workspace" },
  { id: "news-11", type: "release", title: "Aider adds architect/editor two-model workflow", summary: "Splitting planning and editing across models boosts benchmark accuracy for the CLI tool.", agentSlug: "aider", url: "https://aider.chat/blog/architect" },
  { id: "news-12", type: "industry", title: "Coding agents cross 40% share of new AI agent GitHub stars", summary: "Weekly star growth data shows coding agents pulling ahead of every other category.", agentSlug: null, url: "https://example.com/industry/coding-agents-stars" },
];

function seededRandom(seed: number) {
  let value = seed;
  return () => {
    value = (value * 9301 + 49297) % 233280;
    return value / 233280;
  };
}

function buildTrendPoints(agentSlug: string, baseSeed: number, baseline: SeedAgent) {
  const rand = seededRandom(baseSeed);
  const points = [];
  const days = 365;
  const now = new Date("2026-07-04T00:00:00Z");

  const targetPopularity = baseline.trendScore;
  const targetStars = baseline.githubStars;
  const targetCommunity = baseline.communityScore;
  const targetSearch = baseline.searchPopularity;

  const startFactor =
    baseline.trendStatus === "rising" ? 0.45 : baseline.trendStatus === "falling" ? 0.85 : 0.75;

  const startPopularity = Math.max(1, targetPopularity * startFactor);
  const startStars = Math.max(0, Math.round(targetStars * startFactor));
  const startCommunity = Math.max(1, targetCommunity * startFactor);
  const startSearch = Math.max(1, targetSearch * startFactor);

  for (let i = days; i >= 0; i -= 1) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);

    const progress = 1 - i / days;
    const noise = (rand() - 0.5) * 2;

    const popularity = Math.min(
      100,
      Math.max(1, startPopularity + (targetPopularity - startPopularity) * progress + noise * 1.5),
    );
    const stars = Math.max(
      0,
      Math.round(startStars + (targetStars - startStars) * progress + (targetStars > 0 ? noise * targetStars * 0.01 : 0)),
    );
    const community = Math.min(
      100,
      Math.max(1, startCommunity + (targetCommunity - startCommunity) * progress + noise * 1.2),
    );
    const search = Math.min(
      100,
      Math.max(1, startSearch + (targetSearch - startSearch) * progress + noise * 1.8),
    );

    if (i % 5 === 0) {
      points.push({
        id: `${agentSlug}-trend-${i}`,
        agentSlug,
        date: date.toISOString().slice(0, 10),
        popularity: Math.round(popularity * 10) / 10,
        githubStars: stars,
        communityScore: Math.round(community * 10) / 10,
        searchInterest: Math.round(search * 10) / 10,
      });
    }
  }

  return points;
}

export async function seed() {
  const existing = await db.select().from(agentsTable).limit(1);
  if (existing.length > 0) {
    logger.info("Seed data already present, skipping seed.");
    return;
  }

  logger.info("Seeding database...");

  await db.insert(categoriesTable).values(categories);

  await db.insert(agentsTable).values(
    agentDefs.map((a) => ({
      id: `agent-${a.slug}`,
      slug: a.slug,
      name: a.name,
      logoUrl: `https://api.dicebear.com/9.x/shapes/svg?seed=${encodeURIComponent(a.slug)}`,
      categorySlug: a.categorySlug,
      description: a.description,
      trendStatus: a.trendStatus,
      trendScore: a.trendScore,
      weeklyGrowthPct: a.weeklyGrowthPct,
      githubStars: a.githubStars,
      communityScore: a.communityScore,
      searchPopularity: a.searchPopularity,
      website: a.website,
      githubUrl: a.githubUrl,
      docsUrl: a.docsUrl,
      creator: a.creator,
      license: a.license,
      language: a.language,
      releaseDate: a.releaseDate,
      forks: a.forks,
      contributors: a.contributors,
      releases: a.releases,
      openIssues: a.openIssues,
      monthlyDownloads: a.monthlyDownloads,
      redditMentions: a.redditMentions,
      hackerNewsMentions: a.hackerNewsMentions,
      productHuntVotes: a.productHuntVotes,
      healthScore: a.healthScore,
    })),
  );

  let seedCounter = 1;
  for (const a of agentDefs) {
    const points = buildTrendPoints(a.slug, seedCounter * 7919, a);
    seedCounter += 1;
    if (points.length > 0) {
      await db.insert(trendPointsTable).values(points);
    }
  }

  await db.insert(newsItemsTable).values(
    newsDefs.map((n, idx) => ({
      id: n.id,
      type: n.type,
      title: n.title,
      summary: n.summary,
      agentSlug: n.agentSlug,
      url: n.url,
      publishedAt: new Date(Date.now() - idx * 1000 * 60 * 60 * 14),
    })),
  );

  logger.info("Seed complete.");
}
