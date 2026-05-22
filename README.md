# NetScope

实时网络数据包捕获、协议解析、流量统计与地理位置可视化平台。计算机网络课程作业。

---

## 截图

### 数据包捕获
> 实时数据包列表，支持 BPF 过滤器，点击任意行展开完整 PCI 字段树。

![数据包捕获](docs/screenshots/packets.png)

### 流量统计
> 协议分布环形图 · 60 秒滚动 B/s + pps 双轴趋势图 · Top 10 IP 流量水平条形图。

![流量统计](docs/screenshots/charts.png)

### 地理位置地图
> 真实矢量底图 + 大圆弧飞线，支持平面/地球两种投影。鼠标悬停节点显示 IP / ISP / 国家 / 流量详情。

![地理位置地图](docs/screenshots/map.png)

---

## 功能

- **实时抓包** — 开始 / 暂停 / 继续 / 停止，BPF 过滤器由 libpcap 内核层过滤
- **协议解析** — Ethernet → IP → TCP / UDP / ICMP / ARP，全字段提取（Pydantic v2 模型）
- **WebSocket 推送** — 两条通道：原始数据包（`/ws/packets`，限速 100 pps）+ 聚合统计（`/ws/stats`，1 s 间隔）
- **流量统计** — 按 IP 的字节/包计数器、60 秒滑动窗口时间线、协议分布
- **地理位置** — ip-api.com 查询 + SQLite 缓存；RFC-1918 / 链路本地地址本地短路
- **交互地图** — MapLibre GL + OpenFreeMap liberty 矢量底图，平面/地球投影切换，抓包时脉冲动画
- **虚拟滚动** — `@tanstack/react-virtual` 渲染，万级数据包流畅展示

---

## 技术栈

| 层 | 技术 |
|---|---|
| 数据包捕获 | Python · Scapy · Npcap（Windows） |
| 后端 | FastAPI · asyncio · Pydantic v2 · SQLite |
| 传输 | WebSocket（FastAPI 原生）· REST |
| 前端 | React 19 · TypeScript · Vite |
| 状态管理 | Zustand |
| 图表 | Apache ECharts 5 |
| 地图 | MapLibre GL v5 · OpenFreeMap（无需 API Key） |
| 样式 | Tailwind CSS v3 · Inter · JetBrains Mono |

---

## 环境要求

- **仅支持 Windows**（Scapy + Npcap；Linux / macOS 不支持）
- [Npcap](https://npcap.com/) — 安装时勾选 **"WinPcap API-compatible Mode"**
- Python 3.10+
- Node.js 18+

---

## 快速启动

### 1 — 后端（需以管理员身份运行）

```powershell
cd netscope-backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt

# 右键 PowerShell → 以管理员身份运行，再执行：
python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

### 2 — 前端

```powershell
cd netscope-frontend
npm install
npm run dev        # http://localhost:5173
```

浏览器访问 `http://localhost:5173`，选择网卡，点击 **开始** 即可抓包。

---

## 项目结构

```
netscope-backend/
  main.py               # FastAPI 入口 + WebSocket 推送任务
  config.py             # 限速、窗口大小、批量参数
  capture/
    engine.py           # CaptureEngine — Scapy AsyncSniffer 状态机
    session.py          # CaptureSession dataclass
  parser/
    base.py             # PacketRecord + parse_packet() 入口
    tcp.py  udp.py …   # 各协议字段解析器
  stats/
    flow.py             # 按 IP 字节/包计数
    timeline.py         # 60 秒滑动窗口（bps / pps）
    protocol.py         # 协议分布统计
  geo/
    locator.py          # ip-api.com 异步查询 + 本机 geo
    cache.py            # SQLite geo 缓存
    private.py          # RFC-1918 本地短路

netscope-frontend/src/
  hooks/
    usePacketStream.ts  # 双 WebSocket 管理 → Zustand
    useCapture.ts       # REST 抓包控制
    useLocalGeo.ts      # 启动时获取本机地理位置
  store/
    packetStore.ts      # 最多 5000 包（溢出裁剪到 4000）
    statsStore.ts       # flows · timeline · 协议分布 · WS 状态
    mapStore.ts         # 飞线（最多 50 条）· 本机坐标 · geo
  components/
    layout/Header.tsx   # 控制栏 · BPF 过滤器 · 状态指示灯
    packets/            # PacketTable（虚拟滚动）· PacketDetail（字段树）
    charts/             # ProtocolPie · TrafficTimeline · TopIPBar
    map/                # MapView（MapLibre）· MapControls · MapTooltip
```

---

## 数据流

```
Scapy AsyncSniffer
  └─► CaptureEngine._packet_queue（线程安全）
        └─► _packet_pusher()    asyncio，令牌桶限速 100 pps
              ├─► flow / timeline / protocol 聚合器
              └─► /ws/packets  ──►  PacketTable（实时行）

        └─► _stats_pusher()     asyncio，1 s 间隔
              ├─► 批量 geo 查询  →  SQLite 缓存
              └─► /ws/stats    ──►  统计图 + 地图
```

---

## WebSocket 接口

| 端点 | 消息类型 | 说明 |
|---|---|---|
| `/ws/packets` | `packet` | 实时数据包记录（限速 100 pps） |
| `/ws/packets` | `status` | 抓包状态变更通知 |
| `/ws/stats` | `stats` | 每秒推送 flows / timeline / protocols |

---

## REST API

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/api/interfaces` | 获取网卡列表 |
| POST | `/api/capture/start` | 开始抓包 |
| POST | `/api/capture/pause` | 暂停 / 恢复 |
| POST | `/api/capture/stop` | 停止抓包 |
| GET | `/api/capture/status` | 当前抓包状态 |
| GET | `/api/local-geo` | 本机 IP 地理位置 |
| GET | `/api/stats/flows` | IP 流量统计 |
| GET | `/api/stats/timeline` | 流量时间线 |
| GET | `/api/stats/protocols` | 协议分布 |

---

## 运行测试

```powershell
cd netscope-backend
pip install -r requirements-dev.txt
pytest                          # 全部测试
pytest tests/test_parsers.py    # 仅协议解析测试
pytest -k test_arp              # 单个测试
```

---

## License

MIT
