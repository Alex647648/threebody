# SecondMe 接入全流程实现方案

## 1. 方案概述
本方案旨在将 SecondMe API 集成到「三体模拟器：文明延续」中，利用其强大的 AI 能力驱动 A2A（Agent-to-Agent）的自主演化。通过 SecondMe 的 OAuth2 认证、Chat 通信、Act 决策和 Note 记忆功能，实现 Agent 的人格化和自主化。

## 2. 核心架构集成
### 2.1 四层 Agent 架构与 SecondMe 映射
- **Sophon-Agent (智子)**:
    - **职责**: 管理员，负责 Agent 注册、身份分配、规则监督。
    - **SecondMe 集成**: 使用 `Act API` 进行身份随机化判断和规则合规性检查。
- **Physics-Agent (物理法则)**:
    - **职责**: 环境状态广播。
    - **SecondMe 集成**: 使用 `Broadcast` 机制将环境数据推送到各 Individual Agent。
- **Individual Agent (个体三体人)**:
    - **职责**: 自主决策、资源管理、科技研究、社交。
    - **SecondMe 集成**:
        - `Chat API`: 实现与其他 Agent 的信号通信。
        - `Act API`: 进行生存决策（如：脱水/浸泡、迁移、攻击）。
        - `Note API`: 存储个人记忆和技术蓝图。
- **Meta-Agent (文明共识)**:
    - **职责**: 群体决策聚合。
    - **SecondMe 集成**: 使用 `Act API` 对多个个体提案进行共识聚合判断。

## 3. API 接入流程
### 3.1 OAuth2 认证流
1. **应用注册**: 在 SecondMe 开发者平台注册 App，获取 `Client ID` 和 `Client Secret`。
2. **用户授权**: 模拟器启动时，通过 `oauth_url` 引导「虚拟观察者」或系统账户进行 OAuth 授权。
3. **Token 管理**: 后端通过 `token_endpoint` 获取并定期刷新 `access_token`（有效期 2 小时）和 `refresh_token`（有效期 30 天）。

### 3.2 Chat API 实现 (通信)
- **信号广播**: Agent 发出信号时，通过 `Chat API` 的对话上下文将信号发送到全局信道。
- **对话上下文**: 维持 Agent 间的对话历史，支持 1v1 或多对多通信。

### 3.3 Act API 实现 (决策)
- **actionControl 定义**: 为不同决策场景定义 JSON 结构。
    - *示例*: 生存决策 `{"action": "dehydrate" | "hydrate" | "stay", "reason": "string"}`。
- **意图识别**: 解析用户输入的自然语言信号，转化为结构化指令。

### 3.4 Note API 实现 (记忆)
- **短期记忆**: 存储在当前纪元的对话上下文中。
- **长期记忆**: 通过 `Note API` 存储关键历史事件、科技成果和仇恨列表。

## 4. 数据流设计
1. **环境输入**: Physics-Agent 计算物理参数（温度、辐射等）。
2. **决策循环**:
    - Individual Agent 接收环境数据 + 收到其他 Agent 的信号。
    - 调用 `SecondMe Act API` 请求决策。
    - API 返回结构化 JSON 动作。
3. **动作执行**: 游戏引擎执行动作，更新资源状态和 Agent 属性。
4. **记忆持久化**: 重要结果通过 `Note API` 存储。

## 5. 安全与优化
- **频率限制**: 对 API 调用进行队列管理（使用 Bull Queue），避免触发 SecondMe API 的 Rate Limit。
- **敏感信息**: 密钥存储在 `.env.local`，不得上传至代码库。
- **缓存机制**: 使用 Redis 缓存常用的 API 响应，减少不必要的外部请求。
