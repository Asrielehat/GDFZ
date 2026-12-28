# 广附大学城校区 · 漫游体验版

这是基于 [Asrielehat/GDFZ](https://github.com/Asrielehat/GDFZ) 的独立演示，基准版本为 [71896c3](https://github.com/Asrielehat/GDFZ/commit/71896c3fe8a89f0983a90c85aa1f75e8d8a12432)。本目录包含单文件游戏、可编辑源码和本机联机测试。原项目根目录的游戏、服务端和部署流程保持原样。

**[下载体验版 GDFZ_walk.html](./GDFZ_walk.html?raw=1)**，保存到电脑后双击，用支持 WebGL 2 的新版 Edge 或 Chrome 打开。若点开的是 GitHub 文件页，可以点 **Download raw file**。文件模式可离线运行，无需启动服务。

![圆广场与行政楼](images/plaza.jpg)

## 三分钟试玩

1. 选人后保存进入校园。WASD 走路，按住 Shift 跑步，空格跳跃，X 蹲下或站起。拖动鼠标转身，C 切换视角。
2. 由正门走到扬帆雕塑。按 M 打开地图，可在 60 个落点间传送。试试教学连廊、普通教室、宿舍电梯、一楼餐厅、游泳馆和田径场看台。
3. 按 P 换装。在「看近景」里将鼠标指向要看的部位再滚动。选「角色」可恢复当前预设，保存前支持撤销。原版人物仍可在「经典」中选用。
4. 按 T 调整晴天、夕阳、夜景或画质。集成显卡建议先用标准档，若移动卡顿可切换流畅。H 隐藏界面，R 回到正门。

| 正门 | 普通教室 |
| --- | --- |
| ![正门](images/gate.jpg) | ![普通教室](images/classroom.jpg) |
| **角色编辑** | **游泳馆** |
| ![小满](images/editor.jpg) | ![游泳馆](images/pool.jpg) |

## 代码与验证

- `walk/detail/` 是建筑、家具、绿化、天光和材质，`walk/world.js` 处理行走、楼梯、碰撞和视角，`walk/atlas.js` 处理地图。以原场景的米制坐标为基础，渲染时对应 Three.js 的 (X, Z, −Y)。
- `walk/portrait/` 以程序化网格和蒙皮生成七套示例人物。提供 15 款发型、六套校服、脸部和身体调节、六段动作。人物使用原创或通用的造型。画面中没有真人照片。原版人物入口独立保留。
- `server/campus.mjs` 是单独的本机测试服务端，沿用同源 `/ws`。旧端看到兼容的基础外表和站姿，完整造型和蹲姿同步需要新端。新楼层在旧版地图里可能没有对应地面。房间布置、背面立面及部分尺寸据公开资料近似处理。
- `qa/` 包含路线、角色编辑、鼠标缩放和联机兼容测试。所有联机验收在回环地址进行。该分支未对线上服务器做测试。

在仓库根目录使用 Node.js 24 和 Git。测试需要 Edge 或 Chrome，也可设置环境变量 `CHROME_PATH`。下列命令复用根目录已经锁定的依赖。构建时会读取原项目的 `GDFZ_walk.html` 来提取基础模型和碰撞数据，请保留它。

```powershell
npm.cmd ci
Set-Location demo
npm.cmd run build
npm.cmd run check:routes
npm.cmd run check:editor
npm.cmd run check:relay
npm.cmd test
```

构建会生成本目录内的 `GDFZ_walk.html` 以及独立展台 `character/preview.html`。改动角色后可先运行 `npm.cmd run icons`，再构建游戏。需要双人体验时，在 `demo` 目录运行以下命令。

```powershell
$env:HOST = '127.0.0.1'
$env:PORT = '8787'
npm.cmd start
```

分别用普通窗口和无痕窗口访问 [本机校园](http://127.0.0.1:8787/)，以不同昵称加入。按 Ctrl+C 停止。不要将 `optional/portrait-relay.patch` 重复应用到本目录。该补丁仅用作与旧版服务端的本机兼容测试。

![田径场](images/field.jpg)

基础建模、原角色与联机工程归原项目作者所有。Three.js 的许可文本随构建页面保留。本目录是独立的实验性改动，未接入原项目的线上服务。
