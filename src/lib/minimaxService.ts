import { GameState, Agent, AgentDecision, AgentStatus, AgentDecisionAction } from '../types';
import { PERSONA_CONFIGS } from '../constants';

/**
 * Minimax API Service
 * Reference: https://www.minimaxir.com/
 */

export async function getConsulDecision(agent: Agent, state: GameState): Promise<AgentDecision> {
  const apiKey = (import.meta as any).env.VITE_MINIMAX_API_KEY || (process as any).env.MINIMAX_API_KEY;
  const groupId = (import.meta as any).env.VITE_MINIMAX_GROUP_ID || (process as any).env.MINIMAX_GROUP_ID;

  if (!apiKey) {
    return {
      thought: "The heavens are silent. My insight is clouded. / 上苍缄默，我的洞察力已被迷雾遮蔽。",
      action: 'IDLE',
      reason: "No Minimax API key established. / 尚未建立 Minimax API 连接。"
    };
  }

  const systemPrompt = `
    ${PERSONA_CONFIGS[agent.persona].prompt}
    You are a Trisolaran Consul. 
    
    TRISOLARAN COGNITION PROTOCOL:
    1. TONE: Purely rational, cold, and concise. No emotions, no metaphors, no unnecessary adjectives.
    2. PERSPECTIVE: Total focus on survival, efficiency, and the cold logic of the universe. 
    3. LANGUAGE: Mandatory bilingual format: [English sentence]. / [Chinese sentence].
    
    MANDATORY OUTPUT STYLE:
    - Thought: Data-driven analysis of the current situation. 
    - Reason: Logical justification for the action based on survival probability.
    
    Example: "Temperature exceeds 150C. Survival probability zero. / 温度超过150度。生存概率为零。"
    
    Current Simulation State: 
    - Temperature: ${state.temperature}°C
    - Population: ${state.civilization.population}
    - Hydration: ${state.civilization.hydrationLevel}%
    - Era: ${state.era}
    - Tech Level: ${state.civilization.techLevel}
    
    Rules:
    - Extreme temperatures (>150 or <-80) require immediate 'DEHYDRATE' action.
    - Stable eras allow 'REHYDRATE', 'BUILD', or 'RESEARCH'.
    - Your output must be a valid JSON object with 'thought', 'action', and 'reason' fields.
    - Available actions: 'DEHYDRATE', 'REHYDRATE', 'BUILD', 'RESEARCH', 'IDLE'.
  `;

  try {
    const url = groupId 
      ? `https://api.minimax.chat/v1/text/chatcompletion_v2?GroupId=${groupId}`
      : "https://api.minimax.chat/v1/text/chatcompletion_v2";

    console.log("Calling Minimax API:", url, "API Key Present:", !!apiKey);

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: "abab6.5s-chat",
        messages: [
          { role: "system", content: systemPrompt + "\n\nIMPORTANT: Your entire response must be a single valid JSON object. Do not include any markdown formatting like ```json or any other text outside the JSON object." },
          { role: "user", content: "Decision cycle triggered. Analyze current state and provide your decision in JSON format." }
        ]
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("Minimax API Error Details:", errorData);
      const errorMsg = errorData.base_resp?.status_msg || errorData.message || response.statusText;
      throw new Error(`API Error ${response.status}: ${errorMsg}`);
    }

    const data = await response.json();
    if (data.base_resp && data.base_resp.status_code !== 0) {
      throw new Error(`Minimax Biz Error ${data.base_resp.status_code}: ${data.base_resp.status_msg}`);
    }

    let content = data.choices[0].message.content;
    
    // Clean potential markdown formatting
    content = content.replace(/^```json\s*/, '').replace(/\s*```$/, '').trim();
    
    let parsedDecision: any;
    try {
      parsedDecision = JSON.parse(content);
    } catch (parseError) {
      console.error("Failed to parse Minimax response:", content);
      return {
        thought: "JSON parsing error from Minimax. / Minimax 返回数据解析错误。",
        action: 'IDLE',
        reason: "Could not parse model response as JSON."
      };
    }

    const validActions: AgentDecisionAction[] = ['DEHYDRATE', 'REHYDRATE', 'BUILD', 'RESEARCH', 'IDLE'];
    if (
      typeof parsedDecision.thought !== 'string' ||
      !validActions.includes(parsedDecision.action as AgentDecisionAction) || 
      typeof parsedDecision.reason !== 'string'
    ) {
      return {
        thought: "Malformed decision from Minimax. / Minimax 决策格式错误。",
        action: 'IDLE',
        reason: "Model response did not match the expected schema."
      };
    }

    return parsedDecision as AgentDecision;
  } catch (err: any) {
    console.error("Minimax API call failed:", err);
    const errorDetail = err.message || String(err);
    return {
      thought: `Cognitive static from the three suns. Minimax Error: ${errorDetail} / 来自三颗太阳的认知干扰。`,
      action: 'IDLE',
      reason: `API Error: ${errorDetail.substring(0, 50)}${errorDetail.length > 50 ? '...' : ''}`
    };
  }
}

export async function generateCivilizationSummary(state: GameState): Promise<string> {
  const apiKey = (import.meta as any).env.VITE_MINIMAX_API_KEY || (process as any).env.MINIMAX_API_KEY;
  const groupId = (import.meta as any).env.VITE_MINIMAX_GROUP_ID || (process as any).env.MINIMAX_GROUP_ID;

  if (!apiKey) return "The civilization faded into the void of history. / 文明消失在历史的虚空中。";

  const prompt = `
    Write a poetic and grand bilingual (Chinese/English) summary of this fallen Trisolaran civilization, like a broadcast to the entire universe.
    Final Civilization Statistics: 
    - Total Epochs Survived: ${state.epoch}
    - Max Tech Level Reached: ${state.civilization.maxTech}
    - Max Population Reached: ${state.civilization.maxPopulation}
    - Final Consul: ${state.agents[0].name} (${state.agents[0].persona})
  `;

  try {
    const response = await fetch("https://api.minimax.chat/v1/text/chatcompletion_v2", {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: "abab6.5s-chat",
        messages: [
          { role: "user", content: prompt }
        ]
      })
    });

    if (!response.ok) throw new Error("Minimax summary generation failed");

    const data = await response.json();
    return data.choices[0].message.content || "History is written in dust. / 历史在尘埃中书写。";
  } catch {
    return "The stars observed in silence. / 繁星在沉默中注视。";
  }
}
