# 我的寝室My dorm（室友小人版）

[**打开游戏 · Play**](https://zaurion.shengsongkeji.cn/my-dorm/)　·　[下载单文件游戏](https://github.com/A8-Zaurion/my-dorm/releases/latest/download/My-Dorm.html)　·　[寝室模型](models/Dorm.blend)　·　[室友模型](models/Roommate.blend)　·　[GLB](models/Roommate.glb)　·　[渲染与演示](gallery/)

在浙江工商大学下沙校区钱江湾四人寝，操控一米高的室友，从床梯走到阳台。腾空后再跳一次就能登上上铺。没有任务、登录和计分。

![手机横屏](gallery/844.jpg)

<img src="gallery/play.png" alt="手机扫码玩" width="150">

## 接下来做什么

**V12 计划优先改进场景真实感、人物动作和手机性能。** 先用七个固定机位对比灯光与材质，再从近处检查室友的表情和落脚。手机端会分别测量首次加载和连续游玩的表现，保留横竖屏下的简单操作。

[查看完整路线图与验证方法](ROADMAP.md)　·　[当前可玩版本 v1.0.0](https://github.com/A8-Zaurion/my-dorm/releases/tag/v1.0.0)

## 玩法

手机打开游戏后直接操作，横屏和竖屏都支持。左下摇杆移动，滑动画面转向，右下跳跃，连按两次二段跳。右上依次切换第一人称、昼夜、看正脸、复位、全屏。部分手机不允许网页全屏，直接旋转设备即可。

电脑用 WASD 或方向键移动，空格跳跃，鼠标拖动转向，滚轮缩放。V 切换第一人称，T 切换昼夜，F 看正脸，R 复位。

用新版 Chrome、Edge 或 Safari 打开在线版，首次加载约 5.9 MB。也可以下载单文件游戏，或在仓库中直接打开 offline.html，离线版约 7.6 MB。需要 WebGL 2、WebAssembly 和浏览器 gzip 解压支持。

## 模型与源码

- models/Dorm.blend 为 Blender 5.3 制作的 V10，含日间、俯视、夜间和七个原片机位。床面 1.90 × 0.90 米，其余按画面估算。第 04 场景在第 1 至 7 帧切换机位。
- models/Roommate.blend 与 Roommate.glb 含待机、行走、跳跃。游戏使用 src/hero.js 动态生成人物和动作，src/app.js 负责场景、视角、碰撞和操作。
- assets 包含模型贴图及简化的 V10 网格和烘焙光照。gallery/game-v9.mp4 为早期版本演示。实时游戏与静态渲染细节有差异。
- 使用 Node.js 及 Python 3，在仓库根目录执行 `npm ci` 再执行 `python build.py` 生成 index.html、play/ 和 offline.html，无需 Blender。建议先安装含 libwebp 的 FFmpeg 并加入 PATH，缺少时会使用体积更大的原始材质。网页加载器会校验每个分块长度并自动重试。
- 如需重新导出同结构的寝室，先在根目录创建 cache 文件夹，把 tools 中的 reduce.mjs 与 contact.py 复制进去。执行 `blender --factory-startup -b models/Dorm.blend -P tools/room.py`。安装 numpy、embreex、opencv-python、Pillow 后执行 `python tools/bake.py`，用 cache 里的 room.gz、mats.json、contact.png 更新 assets，再重新构建。改动布局后还需同步修改游戏碰撞范围。

![日间寝室](gallery/A9.png)

## 许可

代码采用 [MIT](LICENSE)。原创模型、原创贴图及原创渲染采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)，署名 A8-Zaurion 并附本仓库链接、许可证链接及修改说明。第三方素材、商标、肖像等权利不在上述授权之内。第三方代码见 [Three.js](THREE-LICENSE.txt) 和 [meshoptimizer](MESHOPT-LICENSE.md)。
