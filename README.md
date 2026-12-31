# 我的寝室My dorm（室友小人版）

[**打开游戏 · Play**](https://zaurion.shengsongkeji.cn/my-dorm/)　·　[下载单文件游戏](https://github.com/A8-Zaurion/my-dorm/releases/latest/download/My-Dorm.html)　·　[寝室模型](models/Dorm.blend)　·　[室友模型](models/Roommate.blend)　·　[GLB](models/Roommate.glb)　·　[渲染与演示](gallery/)

在浙江工商大学下沙校区钱江湾四人寝，操控约 84 厘米高的室友，从床梯走到阳台。腾空后再跳一次就能登上上铺。没有任务、登录和计分。

**开发方向**　V19 目前支持单人漫游。接下来先打磨电脑和手机上的操作、流畅度与命中反馈，再逐步加入房间制对战和四位室友角色。详见 [V20–V40 路线图](ROADMAP.md)。

![手机横屏](gallery/844.jpg)

<img src="gallery/play.png" alt="手机扫码玩" width="150">

## V19 · 门边和第二桌的高清细节

![第二桌的车模、夹扇和跳线](gallery/T19.png)

沿用首段视频里的床、桌、过道和物品摆放。根据 4K 近景重做了门边上下双键和八位配电箱，细化了第二桌的橙色车模、夹扇、电子面包板和跳线。高清竖屏视频用于校正饮水机接水盘、阳台水泥翻边和砖面反光。人物和操作沿用上一版。

[入户](gallery/D19.png)　·　[开关](gallery/S19.png)　·　[电箱](gallery/E19.png)　·　[夹扇](gallery/P19.png)　·　[饮水机](gallery/W19.png)　·　[阳台](gallery/L19.png)　·　[全景](gallery/room19.png)　·　[建模依据](MODEL-NOTES.md)

## V18 · 光影与白纱内帘

![从床梯看上铺白纱](gallery/canopy18.png)

从床梯旁往上看，白纱后面多了一道斜向亮褶。模型里用半幅内帘还原这道亮褶，保留网布和下摆。走道与洗漱台前的地砖分别调色，书架接缝也按层板位置处理。日间 V18 展示相机对焦阳台花盆，窗外树叶和对楼随距离虚化。

[阳台近景](gallery/window18.png)　·　[日间全景](gallery/room18.png)　·　[走道](gallery/70-v18.png)　·　[第二桌](gallery/79-v18.png)　·　[白纱](gallery/116-v18.png)　·　[椅旁地砖](gallery/656-v18.png)　·　[建模依据与取色记录](MODEL-NOTES.md)

## V17 · 木椅、柜门与第四桌

![靠窗的书桌和木椅](gallery/chair17.png)

从洗漱台往回看，木椅侧面能看到封边，椅面上的反光也柔和了。第四桌的外套多了一片自然垂下的衣襟。模拟时让它落在原来的衣身和桌面上，再沿落下的边线补上黑色包边、压线和揿钮。柜子下沿的掉皮、锁孔和墙脚旧痕按画面估算。

[外套近景](gallery/coat17.png)　·　[洗漱台回望](gallery/room17.png)　·　[18 秒](gallery/73-v17.png)　·　[163 秒](gallery/653-v17.png)　·　[163.75 秒](gallery/656-v17.png)

## V16 · 床帘与盥洗区

![盥洗台与漱口杯](gallery/wash16.png)

在 Blender 场景 04 切到第 4 帧，看窗侧上铺的纱帐和包边。切到第 5 帧，对比方盆、圆盆的内壁和入夜后的玻璃倒影。下铺保留绲边，棉芯增加细褶。桌面、床位和人物操作保持原样。

[上铺白纱](gallery/116-v16.png)　·　[下铺被面](gallery/bed16.png)　·　[洗脸台](gallery/basin16.png)　·　[夜间推拉门](gallery/598-v16.png)

## V15 · 第二桌与过道

![第二桌与夹扇](gallery/desk15.png)

根据首段视频 19.50 秒的画面，调整了夹扇朝向、便签、抽纸、散页和桌边接线。新建鼠标外壳、侧灯和滚轮，并调整了红杯釉面与地砖反光。浏览器版重新计算了接触阴影，单独保留风扇网罩等细小结构。

[19.50 秒机位渲染](gallery/79.png)　·　[日间全景](gallery/room15.png)

## 操作

进入寝室后，室友默认右手持枪，枪口朝下。开火时侧身抬臂，左手保持空闲。移动和跳跃会改变持枪姿势。使用其他道具时暂时收枪，动作结束后自动恢复。按 R 回到过道。

| 按键 | 动作 | 操作 |
| --- | --- | --- |
| 1 | 玩手游 | 双手横握手机，屏幕上有跑酷动画。再按一次收起。 |
| 2 | 抽烟 | 抬手吸一口，放下手后吐出烟雾。 |
| 3 | 喝酒 | 抬瓶、仰头、喝一口，随后自动收起。 |
| 4 | 开枪 | 点按单发，按住连发。按住屏幕上的「开枪」按钮并拖动可以边瞄准边开火。 |

**电脑首次点击游戏画面只锁定鼠标。** 如果浏览器弹出提示，请允许锁定。指针隐藏后，直接移动鼠标转向，用中央准星瞄准，持枪时左键开火，按住连发。按 Esc 释放鼠标后可以点界面按钮，重新点击画面恢复锁定。未锁定时也可以右键拖动转向、按 4 开火。

前三个动作会从第一人称切回跟随视角，按 F 可以近看。开枪提供枪口闪光、弹道和落点火花，没有伤害或物品破坏系统。

[查看开发路线图与验证方法](ROADMAP.md)　·　[下载 v1.7.0](https://github.com/A8-Zaurion/my-dorm/releases/tag/v1.7.0)

## 玩法

手机打开游戏后直接操作，横屏和竖屏都支持。左下摇杆移动，滑动画面转向，右下跳跃，连按两次二段跳。右上依次切换第一人称、昼夜、看正脸、复位、全屏。部分手机不允许网页全屏，直接旋转设备即可。

电脑用 WASD 或方向键移动，空格跳跃，锁定后移动鼠标转向，滚轮缩放。V 切换第一人称，T 切换昼夜，F 看正脸，R 复位。

走道上单跳约 1.35 米，能跳到桌面。连按两次最高约 1.86 米，可以跳上上铺。洗漱区和阳台上方有遮挡，起跳高度会受限。

用新版 Chrome、Edge 或 Safari 打开在线版，首次加载约 6.0 MB。也可以下载单文件游戏，或在仓库中直接打开 offline.html，离线版约 7.8 MB。需要 WebGL 2、WebAssembly 和浏览器 gzip 解压支持。

在线版对触控设备最多同时下载三个资源包。网络中断后，在当前页面自动重试，支持分段下载的服务器可以从已接收的位置继续。如果服务器只返回完整文件，会重新下载受影响的包。刷新页面后不保留尚未完成的部分。可用 `node --test tools/loader.test.mjs` 运行断线测试。

## 模型与源码

- models/Dorm.blend 为 Blender 5.3 制作的 V19，含日间、俯视、夜间和七个原片机位。床面 1.90 × 0.90 米，其余按画面估算。第 04 场景在第 1 至 7 帧切换机位。
- models/Roommate.blend 与 Roommate.glb 保留约 1 米的原始身高及待机、行走、跳跃动画。游戏将人物等比缩小 16%，同步调整碰撞半径和眼高。src/hero.js 生成人物和基础动作，src/actions.js 实现游戏内的四个新动作、手臂关节与道具，src/app.js 负责场景、视角、碰撞和操作。
- assets 包含模型贴图及简化的 V19 网格和烘焙光照。gallery/game-v9.mp4 为早期版本演示。实时游戏与静态渲染细节有差异。
- 使用 Node.js 及 Python 3，在仓库根目录执行 `npm ci` 再执行 `python build.py` 生成 index.html、play/ 和 offline.html，无需 Blender。建议先安装含 libwebp 的 FFmpeg 并加入 PATH，缺少时会使用体积更大的原始材质。网页加载器会校验每个分块长度并自动重试。
- 如需重新导出同结构的寝室，先在根目录创建 cache 文件夹，把 tools 中的 reduce.mjs 与 contact.py 复制进去。执行 `blender --factory-startup -b models/Dorm.blend -P tools/room.py`。安装 numpy、embreex、opencv-python、Pillow 后执行 `python tools/bake.py`，用 cache 里的 room.gz、mats.json、contact.png 更新 assets，再重新构建。改动布局后还需同步修改游戏碰撞范围。

![日间寝室](gallery/room15.png)

## 许可

代码采用 [MIT](LICENSE)。原创模型、原创贴图及原创渲染采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)，署名 A8-Zaurion 并附本仓库链接、许可证链接及修改说明。第三方素材、商标、肖像等权利不在上述授权之内。第三方代码见 [Three.js](THREE-LICENSE.txt) 和 [meshoptimizer](MESHOPT-LICENSE.md)。
