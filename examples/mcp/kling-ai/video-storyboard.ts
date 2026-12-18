/**
 * # Kling AI MCP Server Example (Video & Storyboard Generation)
 *
 * This example demonstrates how to connect HyperAgent to the official **Kling AI Remote MCP**
 * server via `mcp-remote` (OAuth 2.1 + PKCE + Dynamic Client Registration), scrape a creative
 * brief or product page with HyperAgent, generate a storyboard keyframe + 480p **Kling 4.5 Preview**
 * draft video, and optionally upgrade it to 1080p using `draft_to_final_video`.
 *
 * ## Endpoints
 * - Global: `https://kling.ai/mcp/plugin` (default)
 * - Mainland China: `https://klingai.com/mcp/plugin`
 *
 * ## Prerequisites
 * - Node.js environment (`npx` available for `mcp-remote`)
 * - LLM API key set in your `.env` file (e.g. `OPENAI_API_KEY`)
 * - Kling AI account (global at `https://kling.ai` or China at `https://klingai.com`)
 *
 * ## Running the Example
 * ```
 * yarn example examples/mcp/kling-ai/video-storyboard.ts [https://kling.ai/mcp/plugin]
 * ```
 */

import dotenv from "dotenv";
import chalk from "chalk";
import HyperAgent from "@hyperbrowser/agent";

dotenv.config();

const DEFAULT_KLING_MCP_URL = "https://kling.ai/mcp/plugin";

const TASK = `
Check available Kling AI models and tools first by calling \`who_am_i\`.
Then create a cohesive two-step creative output for a futuristic botanical tea launch:
1. Call \`text_to_image\` to generate a crisp 16:9 opening keyframe visual of a translucent frosted glass tea bottle resting on wet moss in morning mist.
2. Poll \`query_tasks\` until the keyframe image succeeds and retrieve its URL.
3. Call \`image_to_video\` with the keyframe image URL (preferring \`kling-video-v4_5_preview\` if listed by \`who_am_i\`, starting with a fast \`480p\` draft around 5s duration) to animate gentle mist drifting around the bottle.
4. Poll \`query_tasks\` until the draft video completes, and return the final image and video URLs.
`;

async function run(mcpUrl: string) {
  console.log(chalk.cyan.bold("\n===== Running Kling AI MCP Task ====="));
  console.log(chalk.white(`MCP Endpoint: ${mcpUrl}`));
  console.log(chalk.cyan.bold("=========================================\n"));

  const agent = new HyperAgent({
    llm: {
      provider: "openai",
      model: "gpt-4o",
    },
    debug: true,
  });

  try {
    console.log(chalk.yellow("Connecting HyperAgent to Kling AI Remote MCP..."));
    await agent.initializeMCPClient({
      servers: [
        {
          id: "kling-ai",
          command: "npx",
          args: ["-y", "mcp-remote", mcpUrl],
          env: {
            npm_config_yes: "true",
          },
        },
      ],
    });
    console.log(chalk.green("Connected to Kling AI MCP server. Executing task..."));

    const result = await agent.executeTask(TASK, {
      onStep: (step) => {
        console.log(chalk.cyan.bold(`\n===== STEP ${step.idx} =====`));
        console.dir(step, { depth: null, colors: true });
      },
    });

    console.log(chalk.green.bold("\nResult:"));
    console.log(chalk.white(result.output));
    return result;
  } finally {
    await agent.closeAgent();
  }
}

(async () => {
  try {
    const mcpUrl = process.argv[2] || DEFAULT_KLING_MCP_URL;
    await run(mcpUrl);
  } catch (error) {
    console.error(chalk.red("Error running Kling AI MCP example:"), error);
    process.exit(1);
  }
})();
