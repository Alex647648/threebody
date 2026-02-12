# 📜 三体模拟器：文明延续 - 自动化开发执行蓝图 (Blueprint)

## 🏗️ 阶段一：环境融合与 Legacy UI 迁移
**目标**：将 `three-body-simulator (1)` 的 3D 渲染核心迁移至 Next.js 16 环境，并实现基础 UI 挂载。

### 1.1 模块：3D 场景基座迁移 (Secondary Implementation)
- **设计方案**：
  - **核心组件**：创建 `ThreeScene.tsx` 作为 React 客户端组件。
  - **渲染器配置**：使用 `THREE.WebGLRenderer`，开启 `antialias` (抗锯齿)，设置 `pixelRatio` 为 `window.devicePixelRatio`。
  - **相机系统**：采用 `PerspectiveCamera`，初始位置 `(0, 100, 300)`，挂载 `OrbitControls` 实现交互。
- **具体路径**：`src/components/world/ThreeScene.tsx`
- **编码规范与事项**：
  - **规范**：必须使用 `useRef` 挂载 Canvas 容器，避免 React 重新渲染导致 WebGL 上下文丢失。
  - **事项**：在 `window.addEventListener('resize')` 中必须更新 `camera.aspect = width / height` 和 `renderer.setSize(width, height)`。
- **功能实现要求**：
  - **恒星系统**：渲染三颗具有不同颜色（#ff4500, #ffd700, #add8e6）的 `SphereGeometry`，应用 `MeshStandardMaterial` 并开启 `emissive` 属性。
  - **行星系统**：行星需包含自转动画，并挂载 `Trail` 路径记录器。
- **测试方法与检查点**：
  - **方法**：在 `localhost:3000` 观察是否有 3 颗发光恒星 and 1 颗运动行星。
  - **检查点**：控制台无 `WebGL error`；FPS 稳定在 60。
- **边界约束与 Bug 修复**：
  - **约束**：最大粒子数（轨迹点）限制为 1000，防止内存溢出。
  - **修复**：若组件卸载后依然有渲染循环，需在 `useEffect` 清除 `cancelAnimationFrame`。

### 1.2 模块：基础 UI 面板挂载
- **设计方案**：
  - 使用 Tailwind CSS 构建半透明浮层（Glassmorphism），显示当前纪元、温度、文明等级。
- **实施要求**：
  - UI 响应式：在手机端自动折叠次要参数面板。
- **测试方法**：点击“开始模拟”按钮，验证 UI 状态从 `Idle` 切换为 `Running`。

---

## 🏗️ 阶段二：高精度物理引擎实现 (Physics-Agent 层)
**目标**：实现基于 Yoshida 辛积分算法的硬核三体物理系统。

### 2.1 模块：辛积分器 (Yoshida Integrator) (Secondary Implementation)
- **设计方案**：
  - **算法核心**：实现四阶 Yoshida 算法，利用系数 `w1=1.3512, w0=-1.7024` 等进行四次子步更新。
  - **引力模型**：$F = G \cdot m1 \cdot m2 / (r^2 + \epsilon^2)$，其中 $\epsilon$ 为软化因子（Softening factor），防止近距离碰撞导致的数值发散。
- **具体路径**：`src/lib/physics/integrator.ts`
- **编码规范与事项**：
  - **规范**：所有向量运算需封装为 `Vector3` 类方法（add, sub, multiplyScalar）。
  - **事项**：`G` (万有引力常数) 需根据场景比例尺进行标准化（建议取 `1.0`）。
- **功能实现要求**：
  - **加速度计算**：`computeAcceleration(b1, b2)` 需包含洛希极限判定。
  - **温度映射**：$T = \sum (L_i / (4 \pi r_i^2))$，其中 $L_i$ 为恒星亮度。
- **测试方法与检查点**：
  - **方法**：运行 10,000 步模拟，导出轨道数据，检查角动量守恒情况。
  - **检查点**：行星轨迹在“三日连珠”情况下表现出明显的非线性扰动。
- **边界约束与 Bug 修复**：
  - **约束**：单步时长 `dt` 锁定在 `0.01` 至 `0.05` 之间。
  - **修复**：若行星飞出视野，需增加“引力捕获”检查，防止数值溢出。

---

## 🏗️ 阶段三：Agent 核心与 SecondMe 深度集成
**目标**：构建 4 层 Agent 架构，将 SecondMe API 注入 Agent 大脑。

### 3.1 模块：Individual Agent 决策系统 (Secondary Implementation)
- **设计方案**：
  - **状态机**：Agent 处于 `Active` (浸泡), `Dehydrated` (脱水), `Researching` (科研) 等状态。
  - **API 集成**：通过 `SecondMe Act API` 提交 Agent 行为，获取执行结果。
- **实施要求**：
  - **Prompt 模板**：`"You are a scientist in Era {era}, temp is {temp}. Will you dehydrate?"`
- **编码规范**：
  - 必须实现 `Token Bucket` 算法对 API 请求进行限流。
- **测试方法与检查点**：
  - **方法**：模拟高温环境（T > 1000K），检查 Agent 是否在 2 轮内做出脱水决策。
  - **检查点**：SecondMe API 返回的 `action_id` 成功存入本地日志。

### 3.2 模块：Sophon-Agent (智子管理层) (Secondary Implementation)
- **设计方案**：
  - **监控器**：监听 `PhysicsEngine` 抛出的 `STABLE_ERA` 或 `CHAOTIC_ERA` 信号。
  - **元数据管理**：负责文明数据库的 `CRUD` 操作。
- **实施要求**：
  - 当文明毁灭率达 90% 时，自动触发“文明重生”逻辑，通过 `Gemini` 总结本代文明的技术突破。
- **检查点**：数据库 `history` 表中每一代文明的持续时长与技术等级记录完整。

---

## 🏗️ 阶段四：A2A 博弈与 Meta-Agent 共识
**目标**：实现 Agent 之间的交互逻辑（贸易、协议、联合行动）。

### 4.1 模块：Meta-Agent 群体决策 (Secondary Implementation)
- **设计方案**：
  - **信号系统**：实现 `Signal` 接口（id, type, sender, data）。
  - **博弈逻辑**：采用“什比克协议” (Shibic Protocol)，计算群体合作概率。
- **实施要求**：
  - **对话注入**：使用 `SecondMe Chat API` 模拟“联合政府”会议，讨论是否启动“掩体计划”。
- **测试方法**：
  - 启动 10 个 Agent，观察是否能形成超过 7 人的“技术共享协议”。
- **边界约束**：
  - 对话 Token 消耗上限设为 2000/Session。
- **检查点**：`LogPanel` 实时刷新 Agent 间的博弈结果（Accept/Reject/Negotiate）。

---

## 🏗️ 阶段五：UI 微调与状态同步
**目标**：将 `three-body-simulator (1)` 的前端元素与 Agent 数据流深度打通。

### 5.1 模块：数据响应式绑定 (Secondary Implementation)
- **设计方案**：
  - **状态存储**：使用 `Zustand` 的 `useWorldStore` 管理行星坐标、环境参数、Agent 存活数。
  - **同步机制**：`requestAnimationFrame` 驱动 3D，`setInterval (2s)` 驱动数据面板。
- **实施要求**：
  - **视觉反馈**：行星进入恒星日冕层时，模型材质动态叠加 `Fresnel` (菲涅尔) 效果，模拟高温发光。
- **测试方法**：
  - 在控制台手动修改 `worldState.temp`，检查 UI 温度计是否平滑过渡。
- **检查点**：切换浏览器标签页后再返回，3D 场景不发生“跳帧”或位置突变。

---

## 🏗️ 阶段六：稳定性测试与自动化部署验证
**目标**：进行 7x24 小时运行压力测试，确保无内存泄漏。

### 6.1 模块：全链路压测 (Secondary Implementation)
- **实施要求**：
  - 编写 `stress_test.py` 脚本，模拟高频 API 调用。
  - **监控指标**：Heap Used, Event Loop Delay, DB Query Time。
- **Bug 修复方案**：
  - 若 `requestAnimationFrame` 导致 CPU 占用 100%，需引入 `Main Loop` 节流。
- **检查点**：持续运行 12 小时后，内存增长曲线趋于平缓。

---

## 📝 编码与操作规范 (Standard)
1. **安全性**：严禁将 `SECONDME_CLIENT_SECRET` 写入任何前端代码，必须通过 `process.env` 获取。
2. **模块化**：物理计算与 UI 渲染必须分离，确保即使前端崩溃，后端逻辑依然能独立运行。
3. **日志规范**：每一项 Agent 决策必须带有时间戳和 `TraceID`，方便回溯。
4. **验证流程**：每完成一个模块，必须执行 `npm run build` 确保 TypeScript 类型检查通过。
