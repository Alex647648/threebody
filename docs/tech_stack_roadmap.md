# 开发实施路径和技术栈文档

## 1. 技术栈选型 (Tech Stack)
### 前端 (Frontend)
- **框架**: Next.js 14+ (App Router)
- **语言**: TypeScript
- **3D 渲染**: Three.js + React Three Fiber (R3F)
- **状态管理**: Zustand
- **UI 组件**: Tailwind CSS + Shadcn UI
- **实时通信**: Socket.io-client

### 后端 (Backend)
- **运行时**: Node.js (Next.js API Routes)
- **数据库**: PostgreSQL (主存储) + Redis (缓存/队列)
- **ORM**: Prisma
- **任务队列**: Bull Queue (处理异步决策任务)
- **AI 集成**: SecondMe SDK / REST API

## 2. 核心架构设计
- **Serverless API**: 处理轻量级请求。
- **Long-running Process**: 独立的 Physics & Agent Runner 进程，通过 WebSocket 同步状态。
- **A2A Middleware**: 封装 SecondMe API 调用逻辑，实现自动重试和频率限制。

## 3. 开发实施路径 (Roadmap)
### 阶段 1: 基础设施与物理引擎 (Week 1-2)
- [ ] 初始化项目结构与数据库 Schema。
- [ ] 实现 Yoshida 积分器物理引擎并进行性能测试。
- [ ] 完成基础的 3D 三体运动可视化。

### 阶段 2: SecondMe 集成与 Agent 原型 (Week 3-4)
- [ ] 接入 SecondMe OAuth2 认证。
- [ ] 开发 Sophon-Agent 的注册与角色赋予逻辑。
- [ ] 实现 Individual Agent 的基础 `Act API` 决策循环。

### 阶段 3: 游戏逻辑与 A2A 交互 (Week 5-6)
- [ ] 完善科技树系统与资源管理逻辑。
- [ ] 开发基于 `Chat API` 的信号广播与定向通信系统。
- [ ] 实现脱水/浸泡等核心生存机制。

### 阶段 4: UI 优化与观察者功能 (Week 7-8)
- [ ] 开发悬浮数据面板与事件日志组件。
- [ ] 优化 3D 渲染效果（光影、大气感）。
- [ ] 实现游戏状态的保存、加载与重启逻辑。

### 阶段 5: 测试与上线 (Week 9)
- [ ] 进行大规模 Agent 压力测试。
- [ ] 修复 A2A 逻辑中的死循环或异常决策。
- [ ] 部署至 Vercel/Railway 等平台。

## 4. 关键技术挑战
- **物理同步**: 确保所有 Agent 看到的物理状态是一致的。
- **决策延迟**: AI 响应可能需要几秒钟，需设计好「等待决策」时的 Agent 行为动画。
- **文明稳定性**: 避免 Agent 过快全员死亡，需要智子进行动态平衡调节。
