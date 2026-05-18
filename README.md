# NetScope — 网络流量分析与可视化平台

实时网络数据包捕获、协议解析、流量统计与地理位置可视化平台。计算机网络课程作业。

## 环境要求

- Windows 10/11
- [Npcap](https://npcap.com/) — 安装时勾选 **"WinPcap API-compatible Mode"**
- Python 3.10+（已测试 Python 3.11）
- Node.js 18+
- 后端需以**管理员身份**运行（Scapy 抓包需要）

## 快速启动

### 后端

```powershell
cd netscope-backend

# 创建虚拟环境并安装依赖
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt

# 以管理员身份运行（右键 PowerShell → 以管理员身份运行）
python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

### 前端

```powershell
cd netscope-frontend
npm install
npm run dev
```

浏览器访问：**http://localhost:5173**

## 功能说明

### 数据包列表
- 实时捕获并推送（WebSocket，最高 100 包/秒）
- 虚拟滚动渲染，支持万级数据流畅展示
- 点击任意行展开 **PCI 字段树**，查看以太帧/IP/TCP/UDP/ICMP/ARP 全部字段

### 统计图表
- **协议分布**：实时更新的环形饼图
- **流量趋势**：60 秒滚动窗口，双 Y 轴（B/s 与 pps）
- **Top 10 IP**：按总流量排序的水平条形图，分发送/接收堆叠显示

### 地理位置地图
- **2D 飞线地图**：ECharts 中国地图 / 世界地图，公网 IP 地理位置飞线动画
- **3D 地球**：ECharts GL 3D 地球，可拖拽旋转，流量飞线特效
- IP 地理位置通过 [ip-api.com](http://ip-api.com) 查询，结果缓存至本地 SQLite

### 抓包控制
- 选择网卡、输入 BPF 过滤器（如 `tcp port 443`）
- 开始 / 暂停 / 继续 / 停止

## 技术栈

| 层 | 技术 |
|---|---|
| 后端框架 | Python 3.11 + FastAPI 0.111 + Uvicorn |
| 数据包捕获 | Scapy 2.6.1（AsyncSniffer + Npcap） |
| 数据模型 | Pydantic v2 |
| 地理位置 | aiohttp + ip-api.com + SQLite 缓存 |
| 前端框架 | React 18 + TypeScript + Vite 5 |
| 样式 | Tailwind CSS v3 + shadcn/ui 手动组件 |
| 图表 | ECharts 5 + echarts-gl（3D 地球） |
| 虚拟滚动 | @tanstack/react-virtual |
| 状态管理 | Zustand 4 |

## 项目结构

```
NetScope/
├── netscope-backend/
│   ├── main.py              # FastAPI 应用入口，lifespan 后台任务
│   ├── config.py            # 全局配置
│   ├── capture/             # AsyncSniffer 捕获引擎
│   ├── parser/              # 协议解析（Ethernet/IP/TCP/UDP/ICMP/ARP）
│   ├── geo/                 # IP 地理位置查询与 SQLite 缓存
│   ├── stats/               # 流量统计聚合器（Flow/Timeline/Protocol）
│   ├── api/                 # REST 路由 + WebSocket 端点
│   └── tests/               # 单元测试（14 个，全部通过）
└── netscope-frontend/
    ├── src/
    │   ├── types/           # TypeScript 接口定义
    │   ├── store/           # Zustand 状态管理
    │   ├── hooks/           # WebSocket 流 + 抓包控制 Hook
    │   └── components/
    │       ├── layout/      # Header / Sidebar / StatusBar
    │       ├── packets/     # PacketTable（虚拟滚动）+ PacketDetail（PCI 树）
    │       ├── charts/      # ProtocolPie / TrafficTimeline / TopIPBar
    │       └── map/         # ChinaMap2D + Globe3D + MapContainer
    └── public/
        ├── china.json       # ECharts 中国地图 GeoJSON
        └── world.json       # ECharts 世界地图 GeoJSON
```

## WebSocket 接口

| 端点 | 消息类型 | 描述 |
|-----|---------|------|
| `ws://127.0.0.1:8000/ws/packets` | `packet` | 实时数据包（限速 100pps） |
| `ws://127.0.0.1:8000/ws/packets` | `status` | 抓包状态变更 |
| `ws://127.0.0.1:8000/ws/stats` | `stats` | 每秒推送流量统计（含 flows/timeline/protocols） |

## REST API

| 方法 | 路径 | 说明 |
|-----|-----|-----|
| GET | `/api/interfaces` | 获取网卡列表 |
| POST | `/api/capture/start` | 开始/继续抓包 |
| POST | `/api/capture/stop` | 停止抓包 |
| POST | `/api/capture/pause` | 暂停/恢复抓包 |
| GET | `/api/capture/status` | 当前抓包状态 |
| GET | `/api/stats/flows` | IP 流量统计 |
| GET | `/api/stats/timeline` | 流量时间线 |
| GET | `/api/stats/protocols` | 协议分布 |
