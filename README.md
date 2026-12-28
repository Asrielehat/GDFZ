# 广大附中大学城校区 · 附时光更新

下载仓库后，用 Chrome 或 Edge 打开 [新版离线校园](GDFZ_walk_v36_hide.html)。在地图里选择「第二教学楼 → 1F · 附时光」。咖啡厅前后玻璃门会自动开合，靠近座位按 E 或点屏幕按钮坐下，再按一次或移动即可起身。

## 本地联机

在项目根目录使用 Node.js 22 或更新版本运行以下命令。

```sh
npm ci
node walk/build-v36-hide.mjs
node server/campus-v36.mjs
```

打开 [本地校园](http://localhost:8787/)。进度保存在当前浏览器。咖啡厅模型位于 [FuTime.blend](model_detail/v37_cafe/FuTime.blend)，建模脚本为 [build.py](model_detail/v37_cafe/build.py)。运行游戏无需安装 Blender。

## 历史版本

# 广大附中大学城校区 · Blender v0.3

**双击 [GDFZ_walk.html](GDFZ_walk.html)**，用支持 WebGL 2 的新版 Chrome 或 Edge 打开。模型、脚本和地图已内嵌，离线可玩，无需登录、安装插件或启动服务器。

## v32 · 手机与低配服务器优化

手机卡顿主要来自客户端渲染，而不是 1GB 内存 / 2 核的服务器配置：旧版每帧约 31 盏实时点光源、2048 阴影、1.6 像素比，并要下载 22.5 MiB 的单个 HTML，`no-cache` 导致每次进入都重新传输。

- 页面拆成可长期缓存的 `assets/`：HTML 约 157 KiB（brotli 104 KiB），脚本 brotli 约 360 KiB，模型 brotli 约 3.6 MiB；重复访问只重新验证 HTML 的 ETag。
- 模型改为 meshopt 压缩的独立 GLB，并对树冠、草丛、路边植被做了定向减面，保留建筑和文字细节；首次加载解码更快、内存更低。
- 手机画质档优先保留抗锯齿：默认开启 WebGL 抗锯齿，同时把像素比上限降到 1.0、关闭阴影、点光源池 4 盏（桌面 8 盏）、简化天空噪声；帧率持续偏低时会自动降低渲染分辨率。
- 顶部新增「画质」按钮：低 / 中 / 高三档都保留抗锯齿，分别降低渲染精度、点光源和阴影开销；选择会保存在浏览器里，切换时刷新页面但保留当前位置。需要极限帧率时仍可用 `?quality=performance` 关闭抗锯齿。
- 顶部新增「反馈」按钮（联机时显示）：填写主题和内容即可提交问题或建议，提交后只有管理员能看到。管理口令进入「校园管理」后，可在「用户反馈」中查看并删除；反馈保存在服务器的 `data/feedback.json`，重启后仍在。主题最长 40 字，内容最长 1000 字，与聊天共用同一套敏感词和脏话过滤，按客户端和服务端双重校验。
- 草丛、林下植被、食堂桌椅和餐具等重复小物件按 120 米空间块拆分，超出 55–160 米或镜头外就不绘制；树冠保留整组，避免额外绘制调用。
- 窄屏手机把在线人数收进顶部「公告 / 反馈 / 画质」下方的小胶囊里，标题不再被挤成竖排；390px 和 320px 宽度下都不会与顶部按钮或天气面板重叠。

本地预览（必须经服务器打开，不能双击新 HTML，因为模型是独立文件）：

```powershell
npm.cmd run build:v32
npm.cmd run start:v32
```

浏览器打开 `http://127.0.0.1:8787`。`?quality=low` 保留抗锯齿但进一步降分辨率，`?quality=performance` 关闭抗锯齿换极限帧率；`?quality=mobile`、`?quality=high` 可强制对应画质档，方便真机对比。旧的 v31 单文件仍可离线双击游玩。反馈功能的自动检查（会临时启动服务器和浏览器）用 `npm.cmd run test:v32`。

服务器发布：在 Windows 项目目录执行 `powershell -File .\deploy-v32.ps1`。脚本会把 `GDFZ_v32_release.tar.gz` 和 `deploy-v32.sh` 上传到服务器，自动切到维护页 `gdfz-hold.service`，保留 `/opt/gdfz/data` 备份；失败时自动切回维护页，成功后再切回校园服务。服务器需已装好 `gdfz-hold.service` 和 Node.js 20 以上；Nginx 配置无需改动，静态资源由 Node 直接流式返回。

如果还开着上一版，刷新页面后会出现角色编辑器。输入 1 至 10 个字符的昵称，选择校服、发型、发色、肤色、书包和眼镜。拖动角色可以检查背面。点击「保存并进入校园」后，在同一浏览器、同一文件路径下再次打开可继续使用。修改前按 Esc 可以取消。清理浏览器数据、更换浏览器、使用隐私窗口或移动文件可能导致读不到原存档。

[角色编辑器](character_v03.png) · [漫游截图](walk_v03.png) · [公寓庭院渲染](courtyard_v03.png)

![五套校服](uniforms_v03.png)

| 文件 | 用途 |
| --- | --- |
| [GDFZ_walk.html](GDFZ_walk.html) | 离线单人漫游，角色资料只存于本机浏览器 |
| [GDFZ_v03.blend](GDFZ_v03.blend) | 校园主文件。集合 12 为公寓，集合 13 为圆广场字台，相机 04 朝向公寓内院 |
| [GDFZ_uniforms_v03.blend](GDFZ_uniforms_v03.blend) | 五套校服的可编辑网格。每套一个集合，保留身体和四肢的父子层级，未绑定骨骼 |

| 操作 | 按键 |
| --- | --- |
| 行走与跑步 | W A S D 移动，按住 Shift 加速 |
| 转动镜头 | 拖动画面，或用左右方向键转身。第三人称可用滚轮调远近 |
| 切换第一、第三人称 | C 或右上角眼睛按钮 |
| 编辑角色 | P 或右上角衣服按钮 |
| 地图和九个快速到达点 | M 或地图按钮。Esc 关闭 |
| 回正门 | R 或右上角回转箭头 |

触屏设备可用左下角摇杆和拖动手势。建议先走过斑马线，绕开圆广场中间的雕塑，走到主楼雨棚下。沿途有门柱、路灯、座椅、花池、台阶和玻璃门。用地图可直接到教学区、篮球场、田径场等地点。小地图上方指向校内，红色箭头表示相机朝向。

用地图选「公寓 A 庭院」或「公寓 B 庭院」，可以看到两端新增的电梯井。沿院子中段的开放通道可以步行离开。公寓仅展示外景，电梯不运行。建筑内部尚未开放。碰撞是按建模时的平面轮廓生成的简化近似，树冠等高处物体可能遮挡第三人称相机。重点路段以外保留第一版体块。尚未接入多人同步或云服务。

## 第三版核对记录

截至 2026 年 12 月 22 日，按公开资料调整大学城校区。建筑、校服和标识均为非官方的简化设计，未将新闻照片用作模型贴图。

| 参考 | 核对结果与本版处理 |
| --- | --- |
| [市教育局 2026 年校服款式通知](https://jyj.gz.gov.cn/gkmlpt/content/10/10851/post_10851021.html)、[2024 年各校实拍中的广附组图](https://www.sohu.com/a/802852244_121124317)、[2022 年广附夏装实拍](https://www.sohu.com/a/570257786_121124027) | 已读市属学校索引，学校当年公示原图未能打开。按实拍制作蓝翻领白衫配亮蓝长裤或短裤、红白拼片的蓝色秋冬运动服、白衬衫配酒红领带与深色长裤、白衬衫配酒红领结与百褶裙。胸标、面料和色号为近似设计。 |
| [广州市规划和自然资源局公示](https://ghzyj.gz.gov.cn/ywpd/cxgh/ghxkgsgb/phgbnew/gbt/content/mpost_9129900.html)、[公示附图](https://ghzyj.gz.gov.cn/attachment/7/7397/7397998/9129900.jpg)、[羊城晚报改造报道](https://ep.ycwb.com/epaper/ycwb/html/2023-09/26/content_12_603323.htm) | 2023 年加装电梯。图中 A 栋两组双梯，B 栋同步示意。结合每栋 4 台的报道，模型按两栋合计 8 台处理。井道主体参考图示的 3 米 × 8.2 米和 22.05 米高度。外围装饰、庭院地面、连廊和通道位置按视觉效果估算。 |
| [正门实拍](https://commons.wikimedia.org/wiki/File:Main_Gate_of_HEMC_Campus,_High_School_Affiliated_To_Guangzhou_University_20251025.jpg) | 在圆广场雕塑前增加 I ♥ GF 字台和绿篱。 |
| [图书馆文化提升项目](https://www.gmgitc.com/BID/BidInfoDetail?SNID=84869)、[广州日报 2026 年 11 月校庆报道](https://huacheng.gz-cmc.com/pages/2026/11/08/950b89f350ba4a66b73cecf998925e14.html) | 大学城校区的「青春会客厅」和「AI未来·少年科学院」已开放。尚未核实两处的平面位置、外立面或是否独立成栋，未虚设新楼或地图落点。保留原图书馆轮廓。 |
| [黄华路校区加建项目](https://ghzyj.gz.gov.cn/attachment/7/7860/7860859/10390584.pdf) | 属另一校区，未移入大学城模型。 |

## 第二版存档

[第二版 Blender 模型](GDFZ_v02.blend) · [旧版漫游](GDFZ_walk_v02.html) · [漫游截图](walk_v02.png) · [正门渲染](gate_v02.png)

## 第一版存档

用 Blender 5.3 打开 [GDFZ_v01.blend](GDFZ_v01.blend)。[鸟瞰图](campus.png)和[正门视角](gate.png)可直接查看。模型按功能分为八个集合，场景中另有正交俯视相机。正门预览为避免露出底板边缘，临时向校外延伸了路面。

## 模型依据

- [市教育局 2024 年大赛通知](https://jyj.gz.gov.cn/yw/tzgg/content/post_9702251.html)附件 5 的校区导览图用于辨认教学区、体育馆、游泳池、礼堂、食堂和公寓。
- [市教育局 2026 年大赛通知](https://jyj.gz.gov.cn/yw/tzgg/content/post_11102964.html)附件 2 的交通指引图用于估算建筑轮廓、场地朝向和相对距离。
- [市规划和自然资源局的用地附图](https://ghzyj.gz.gov.cn/ywpd/cxgh/cxghtzgg/content/post_8072372.html)用于核对校区外形。[公寓加建公示](https://ghzyj.gz.gov.cn/ywpd/cxgh/ghxkgsgb/phgbnew/gbt/content/mpost_9129900.html)用于参考两组公寓的院落形态。
- [2025 年正门实拍](https://commons.wikimedia.org/wiki/File:Main_Gate_of_HEMC_Campus,_High_School_Affiliated_To_Guangzhou_University_20251025.jpg)用于参考门柱、弧形立面、校名和广场雕塑。模型没有直接使用照片贴图。

以圆广场为原点，正门在 -Y 方向，图上方朝向校内。单位为米，尺度用球场和跑道估算。楼高、间距、立面、连廊、植被和雕塑均有简化，不能用作测绘图。建筑内部及可通行范围尚未制作。

## 分阶段推进

| 阶段 | 目标 | 验收方式 |
| --- | --- | --- |
| 1 已完成 | Blender 校园外景草模 | 对照鸟瞰和正门视角检查布局 |
| 2 已完成 | 校门至主楼的步行样板 | 本地临时角色在广场移动，可切换镜头，建筑有碰撞 |
| 3 已完成 | 自建角色与单人漫游 | 可换装、取名、保存并在重开后恢复，已补公寓电梯与广场字台 |
| 4 已完成 | 多人同校 | 两个客户端进入同一校园，互见外观、移动、聊天和退出 |
| 5 | 阿里云部署 | 核对现有主机和域名，测试 HTTPS 访问、多人连接、重启与回滚 |

每阶段先看成果再决定是否继续。本地可用 `npm start` 打开联机服务。正式放到子域名前，还需要你的完整域名、服务器登录和 HTTPS 证书。

## 本地联机

先构建页面，再启动校园服务：

```powershell
npm.cmd run build
npm.cmd start
```

浏览器打开 `http://127.0.0.1:8787`。两个窗口会进入同一校园，能看到对方的角色、昵称和移动，也可以按 Enter 聊天。直接双击 `GDFZ_walk.html` 仍是原来的单机离线漫游。

## 放到阿里云子域名

目标地址是 `gdfz.asrielehat.cn`。现有网站 `asrielehat.cn` 和 `www.asrielehat.cn` 已指向阿里云服务器 `8.138.38.194`，上面跑着 Nginx 1.24。服务器需要已安装 Node.js 20 以上。把项目拷到 ECS 后，在项目目录执行：

```bash
DOMAIN=gdfz.asrielehat.cn bash deploy/install.sh
```

然后在阿里云解析里新增记录：主机记录 `gdfz`，类型 `A`，记录值 `8.138.38.194`。安全组放行 80 和 443。证书可用 Let’s Encrypt 或阿里云证书，Nginx 配好 HTTPS 后，页面会自动改用加密的 WebSocket。回滚时停掉 `gdfz.service`，或换回上一份 `/opt/gdfz` 再重启服务。

## 重建第三版

仅开发时需要。实测环境为 Blender 5.3、Node.js 24 和 Windows。执行下列命令会更新第三版模型、漫游文件及预览，保留前两版。请先将手动编辑过的模型另存。校园脚本包括 [campus.py](campus.py)、[正门细节](walk/detail.py) 和 [公寓外景](walk/residences.py)。角色编辑器和校服展示共用 [avatar.js](walk/avatar.js)。直接在 Blender 内作出的改动不会自动同步到网页。

```powershell
npm.cmd ci --ignore-scripts
& 'D:\Blender\blender.exe' --background --factory-startup --python-exit-code 1 --python campus.py -- --v03
npm.cmd run uniforms
& 'D:\Blender\blender.exe' --background --factory-startup --python-exit-code 1 --python walk/uniforms.py
npm.cmd run build
npm.cmd test
```

Blender 会在 .work 生成 GLB 和碰撞轮廓。打包程序将模型压缩并与 Three.js 及操作界面合为本地 HTML。测试使用本机 Chrome 或 Edge，无需下载测试浏览器。

## 重建第一版

[campus.py](campus.py) 是生成脚本。下列命令会覆盖本目录的同名模型和预览图。手动修改过的模型请先另存。

```powershell
& 'D:\Blender\blender.exe' --background --factory-startup --python-exit-code 1 --python campus.py
```

重建文字时使用 Windows 楷体。已交付的模型把文字转成了网格，可独立打开。
