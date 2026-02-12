
'use client';

import { useWorldStore } from '@/store/useWorldStore';
import { AgentDecisionAction, EraType, AgentStatus } from '@/lib/types';
import { useEffect, useRef } from 'react';

export function AgentBrain({ user }: { user: any }) {
  const { agents, era, temperature, epoch, isPaused, isExtinguished, applyDecision, syncUserAgent } = useWorldStore();
  const lastDecisionEpochRef = useRef<number>(0);
  const isProcessingRef = useRef<boolean>(false);

  const DECISION_INTERVAL = 100; // 减少决策间隔 (约 2 秒一次)

  const lastEraRef = useRef<EraType>(era);

  useEffect(() => {
    if (user) {
      syncUserAgent(user);
    }
  }, [user]);

  useEffect(() => {
    if (!user) {
      if (epoch % 500 === 0) { // 每 500 个 epoch 提醒一次，避免刷屏
        console.log("AI Simulation suspended: Please connect to Second Me to enable Trisolaran intelligence.");
      }
      return;
    }
    if (isPaused || isExtinguished || isProcessingRef.current) return;

    // 1. 定期决策
    // 2. 纪元突变时立即决策 (如果从恒纪元切到乱纪元)
    const eraChangedToChaotic = lastEraRef.current === EraType.STABLE && era === EraType.CHAOTIC;
    
    if (epoch - lastDecisionEpochRef.current >= DECISION_INTERVAL || eraChangedToChaotic) {
      processAgentDecision();
    }
    
    lastEraRef.current = era;
  }, [epoch, isPaused, isExtinguished, era]);

  const processAgentDecision = async () => {
    isProcessingRef.current = true;
    
    // 获取当前文明状态，用于提供给 Agent
    const civ = useWorldStore.getState().civilization;
    const activeAgents = agents.filter(a => a.status === AgentStatus.ACTIVE);
    console.log("Processing decisions for agents:", activeAgents.map(a => a.id));

    // 为每个 Agent 获取决策 (并发请求)
    const agentPromises = activeAgents.map(async (agent) => {
      const memories = agent.memory.length > 0 
        ? `\nPRIOR MEMORIES / 过往记忆：\n${agent.memory.map(m => `- ${m}`).join('\n')}`
        : '';

      const isSecondMeAgent = agent.id === 'secondme';
      const creedContext = (isSecondMeAgent && user.creed) ? `\nCORE CREED / 核心信条：${user.creed}` : '';

      const prompt = `TRISOLARAN COGNITION PROTOCOL:
1. ROLE: You are a Trisolaran Consul. Persona: ${agent.persona}.${creedContext}
2. TONE: Purely rational, cold, and concise. No emotions, no metaphors.
3. LANGUAGE: Mandatory bilingual format: [English sentence]. / [Chinese sentence].
4. GOAL: Ensure civilization survival and tech advancement.

CURRENT STATE / 当前状态：
- ERA / 纪元：${era === EraType.STABLE ? 'STABLE ERA / 恒纪元' : 'CHAOTIC ERA / 乱纪元'}
- TEMP / 温度：${temperature.toFixed(1)}°C
- EPOCH / 演化代数：${epoch}
- POPULATION / 人口：${civ.population.toLocaleString()}
- HYDRATION / 水分：${civ.hydrationLevel}%
- TECH_POINTS / 科技点：${civ.techPoints.toFixed(1)}
- UNLOCKED_TECHS / 已研发科技：${civ.unlockedTechs.join(', ') || 'NONE'}
${memories}

DECISION MATRIX / 决策矩阵：
- DEHYDRATE: Execute in chaotic eras or extreme temperatures (>150C or <-80C).
- REHYDRATE: Execute in stable eras or moderate temperatures.
- RESEARCH: Accelerate tech when environment is stable.
- BUILD: Expand infrastructure.
- IDLE: Observe and maintain status quo.

Provide your reasoning and action in the specified format.`;

      const actionControl = {
        action: {
          type: "string",
          enum: ["DEHYDRATE", "REHYDRATE", "RESEARCH", "BUILD", "IDLE"],
          description: "Final decision action / 最终决策动作"
        },
        thought: {
          type: "string",
          description: "Data-driven analysis / 数据驱动的理性分析 (Bilingual / 中英双语)"
        }
      };

      try {
        const isSecondMeAgent = agent.id === 'secondme';
        const endpoint = isSecondMeAgent ? '/api/secondme/act' : '/api/act';
        
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt, actionControl })
        });

        if (!response.ok) {
          console.error(`Agent ${agent.name} fetch failed:`, response.status);
          return null;
        }

        const parsed = await response.json();
        if (parsed.action && parsed.thought) {
          // 记录每个 Agent 的决策
          applyDecision(agent.id, parsed.action as AgentDecisionAction, parsed.thought);
          return { 
            agentId: agent.id,
            agentName: agent.name, 
            agentPersona: agent.persona,
            action: parsed.action, 
            thought: parsed.thought 
          };
        }
      } catch (error) {
        console.error(`Agent ${agent.name} Decision Error:`, error);
      }
      return null;
    });

    const results = await Promise.all(agentPromises);
    const agentDecisions = results.filter((r): r is NonNullable<typeof r> => r !== null);

    // --- Meta-Agent 共识系统 ---
    if (agentDecisions.length > 0) {
      // 记录通信开始
      useWorldStore.getState().addLog('interaction', `正在同步 ${agentDecisions.length} 个执政官节点的决策提议，寻求全局共识...`);
      
      const consensusPrompt = `TRISOLARAN META-COGNITION PROTOCOL:
1. ROLE: You are the Meta-Consul (Supreme Intelligence).
2. TONE: Absolute rationality. Filter emotional static.
3. LANGUAGE: Mandatory bilingual format: [English sentence]. / [Chinese sentence].

PROPOSALS FROM CONSULS / 执政官提议：
${agentDecisions.map(d => `- ${d.agentName} (${d.agentPersona}): Suggests ${d.action}. Logic: "${d.thought}"`).join('\n')}

CURRENT STATE / 当前状态：
- ERA / 纪元：${era === EraType.STABLE ? 'STABLE ERA / 恒纪元' : 'CHAOTIC ERA / 乱纪元'}
- TEMP / 温度：${temperature.toFixed(1)}°C
- EPOCH / 演化代数：${epoch}

FINAL DIRECTIVE / 最终指令：
Synthesize the optimal survival strategy. Action must be one of: DEHYDRATE, REHYDRATE, RESEARCH, BUILD, IDLE.`;

      const consensusControl = {
        action: {
          type: "string",
          enum: ["DEHYDRATE", "REHYDRATE", "RESEARCH", "BUILD", "IDLE"],
          description: "Synthesized directive / 综合执行指令"
        },
        thought: {
          type: "string",
          description: "Synthesized logic / 综合权衡逻辑 (Bilingual / 中英双语)"
        }
      };

      try {
        const response = await fetch('/api/act', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: consensusPrompt, actionControl: consensusControl })
        });

        if (response.ok) {
          const consensusResult = await response.json();
          // 应用最终共识决策到全局
          if (consensusResult.action) {
            // 找到主代理 (通常是第一个活跃的代理)
            const primaryAgentId = agentDecisions[0].agentId;
            applyDecision(primaryAgentId, consensusResult.action as AgentDecisionAction, `[共识决策] ${consensusResult.thought}`);
          }
        }
      } catch (error) {
        console.error("Meta-Agent Consensus Error:", error);
      }
    }
    
    lastDecisionEpochRef.current = epoch;
    isProcessingRef.current = false;
  };

  return null;
}
