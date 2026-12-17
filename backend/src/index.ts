import { config } from './config.js';
import { createApp } from './app.js';
import { llmService } from './services/llm.js';

const app = createApp();

app.listen(config.port, () => {
  const llmStatus = llmService.getStatus();
  console.log(`=======================================================`);
  console.log(`⚡ OpsMemory AI Unified Production Engine`);
  console.log(`🚀 Server listening on http://localhost:${config.port}`);
  console.log(`🧠 Hindsight Memory Bank: "${config.hindsightBankId}"`);
  console.log(`🔗 Hindsight Target: ${config.hindsightUrl}`);
  console.log(`🤖 LLM Provider: ${llmStatus.provider} (${llmStatus.model})`);
  console.log(`=======================================================`);
});
