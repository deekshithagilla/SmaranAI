import { config } from '../config.js';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface LlmToolDefinition {
  type: 'function';
  function: {
    name: string;
    description: string;
    parameters: Record<string, any>;
  };
}

export class LLMService {
  private lastActiveProvider: 'groq' | 'openai' | 'deterministic_fallback' = config.groqApiKey
    ? 'groq'
    : config.openaiApiKey
    ? 'openai'
    : 'deterministic_fallback';

  private lastActiveModel: string = config.groqApiKey
    ? config.groqModel
    : config.openaiApiKey
    ? 'gpt-4o-mini'
    : 'deterministic-sre-engine';

  public getStatus() {
    const groqConfigured = Boolean(config.groqApiKey);
    const openaiConfigured = Boolean(config.openaiApiKey);

    return {
      provider: groqConfigured ? 'Groq' : openaiConfigured ? 'OpenAI' : 'Deterministic Engine',
      model: groqConfigured ? this.lastActiveModel || config.groqModel : openaiConfigured ? 'gpt-4o-mini' : 'sre-multi-symptom-v1',
      primaryGroqModel: config.groqModel,
      fallbackGroqModel: config.groqFallbackModel,
      groqConfigured,
      openaiConfigured,
      mode: groqConfigured ? 'live_groq' : openaiConfigured ? 'live_openai' : 'offline_fallback',
    };
  }

  /**
   * Call Groq chat completions endpoint with primary and fallback model resilience
   */
  private async callGroq(
    messages: ChatMessage[],
    options: {
      temperature?: number;
      jsonObject?: boolean;
      tools?: LlmToolDefinition[];
      toolChoice?: any;
    } = {}
  ): Promise<string> {
    if (!config.groqApiKey) return '';

    const modelsToTry = Array.from(new Set([config.groqModel, config.groqFallbackModel].filter(Boolean)));

    for (const model of modelsToTry) {
      try {
        const payload: Record<string, any> = {
          model,
          messages,
          temperature: options.temperature ?? 0.2,
        };

        if (options.tools && options.tools.length > 0) {
          payload.tools = options.tools;
          payload.tool_choice = options.toolChoice || 'auto';
        } else if (options.jsonObject) {
          payload.response_format = { type: 'json_object' };
        }

        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 12000);

        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${config.groqApiKey}`,
          },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });
        clearTimeout(timeout);

        if (!response.ok) {
          const errBody = await response.text().catch(() => '');
          console.warn(`[LLM] Groq model ${model} returned HTTP ${response.status}: ${errBody.slice(0, 120)}`);
          continue;
        }

        const data: any = await response.json();
        const choice = data.choices?.[0]?.message;

        // Handle function/tool call arguments first if present
        const toolCallArgs = choice?.tool_calls?.[0]?.function?.arguments;
        if (toolCallArgs && typeof toolCallArgs === 'string') {
          this.lastActiveProvider = 'groq';
          this.lastActiveModel = model;
          return toolCallArgs;
        }

        const text = choice?.content;
        if (text && typeof text === 'string') {
          this.lastActiveProvider = 'groq';
          this.lastActiveModel = model;
          return text;
        }
      } catch (err: any) {
        console.warn(`[LLM] Groq model ${model} failed (${err.message}), trying fallback.`);
      }
    }

    return '';
  }

  /**
   * Complete chat prompt using configured provider (Groq primary + fallback, OpenAI fallback)
   */
  public async complete(messages: ChatMessage[], temperature: number = 0.2): Promise<string> {
    if (config.groqApiKey) {
      const groqText = await this.callGroq(messages, { temperature });
      if (groqText) return groqText;
    }

    if (config.openaiApiKey) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 12000);
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${config.openaiApiKey}`,
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages,
            temperature,
          }),
          signal: controller.signal,
        });
        clearTimeout(timeout);

        if (response.ok) {
          const data: any = await response.json();
          const text = data.choices?.[0]?.message?.content;
          if (text) {
            this.lastActiveProvider = 'openai';
            this.lastActiveModel = 'gpt-4o-mini';
            return text;
          }
        }
      } catch (err: any) {
        console.warn(`[LLM] OpenAI request failed (${err.message}), falling back.`);
      }
    }

    this.lastActiveProvider = 'deterministic_fallback';
    return '';
  }

  /**
   * Robust JSON / tool-call completion with strict extraction and 1 automatic retry on malformed output
   */
  public async completeJson<T = any>(
    messages: ChatMessage[],
    options: {
      temperature?: number;
      tools?: LlmToolDefinition[];
      expectArray?: boolean;
    } = {}
  ): Promise<T | null> {
    if (!config.groqApiKey && !config.openaiApiKey) {
      return null;
    }

    let raw = '';
    if (config.groqApiKey) {
      raw = await this.callGroq(messages, {
        temperature: options.temperature ?? 0.1,
        jsonObject: !options.expectArray && !(options.tools && options.tools.length > 0),
        tools: options.tools,
      });
    } else {
      raw = await this.complete(messages, options.temperature ?? 0.1);
    }

    if (!raw) return null;

    const firstParsed = this.tryParseJson<T>(raw);
    if (firstParsed !== null) {
      return firstParsed;
    }

    // Retry once with explicit repair instruction if malformed JSON was returned
    console.warn('[LLM] Malformed JSON output received, retrying once with strict schema repair prompt.');
    const retryMessages: ChatMessage[] = [
      ...messages,
      { role: 'assistant', content: raw },
      {
        role: 'user',
        content: 'Your previous output was not valid JSON. Return ONLY valid raw JSON with zero markdown fences, commentary, or extra prose.',
      },
    ];

    const retryRaw = config.groqApiKey
      ? await this.callGroq(retryMessages, {
          temperature: 0.0,
          jsonObject: !options.expectArray && !(options.tools && options.tools.length > 0),
          tools: options.tools,
        })
      : await this.complete(retryMessages, 0.0);

    if (!retryRaw) return null;
    return this.tryParseJson<T>(retryRaw);
  }

  /**
   * Extract and parse JSON even if wrapped in <think> blocks or markdown fences
   */
  public tryParseJson<T = any>(raw: string): T | null {
    if (!raw || typeof raw !== 'string') return null;

    // Strip DeepSeek/Qwen thinking tags and markdown code blocks
    let cleaned = raw
      .replace(/<think>[\s\S]*?<\/think>/gi, '')
      .replace(/```json/gi, '')
      .replace(/```/g, '')
      .trim();

    try {
      return JSON.parse(cleaned) as T;
    } catch {
      // Attempt extracting first valid JSON object or array
      const firstObj = cleaned.indexOf('{');
      const lastObj = cleaned.lastIndexOf('}');
      const firstArr = cleaned.indexOf('[');
      const lastArr = cleaned.lastIndexOf(']');

      const candidates: string[] = [];
      if (firstArr !== -1 && lastArr > firstArr) {
        candidates.push(cleaned.slice(firstArr, lastArr + 1));
      }
      if (firstObj !== -1 && lastObj > firstObj) {
        candidates.push(cleaned.slice(firstObj, lastObj + 1));
      }

      // Prioritize whichever appears earlier in text
      candidates.sort((a, b) => cleaned.indexOf(a) - cleaned.indexOf(b));

      for (const candidate of candidates) {
        try {
          return JSON.parse(candidate) as T;
        } catch {
          // continue trying
        }
      }
    }

    return null;
  }
}

export const llmService = new LLMService();
