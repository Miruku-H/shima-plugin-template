# Shima plugin starter · 插件起步

[直接试用「本机进度」社区模板 / Try the Local progress community template](#本机进度--local-progress)

## 内置插件 / Built-in plugins

[Shima](https://github.com/Miruku-H/Shima) 2.0 自带以下五款插件，默认关闭。打开 **设置 → 插件** 即可预览并按需启用。图中使用示例数据。

Shima 2.0 includes five optional plugins, all off by default. Preview and enable them in **Settings → Plugins**. The previews use sample data.

### 日语初学者注音 / Japanese Furigana

歌词附带罗马音时，可直接显示罗马音，或将其与原文对齐后标注假名。<br>When lyrics include romaji, show it directly or use it to add kana readings to the original lyrics.

<p align="center">
  <img src="images/zh/japanese-furigana.png" alt="日语歌词示例，绿色假名标出冬（ふゆ）、寒（さむ）和溶（と）的读音" width="380">
  <img src="images/en/japanese-furigana.png" alt="Japanese lyrics with green readings for 冬（ふゆ）, 寒（さむ） and 溶（と）, plus an English translation" width="380">
</p>

### 内存清理 / Memory cleaner

在展开的时钟或独立卡片中查看内存占用，一键清理后台内存。<br>Check RAM usage and trim background memory from the expanded clock or a separate card.

<p align="center">
  <img src="images/zh/memory-cleaner.png" alt="时钟右侧显示内存占用率和清理按钮" width="380">
  <img src="images/en/memory-cleaner.png" alt="Clock showing RAM usage and a Clean button" width="380">
</p>

### Codex 额度监控 / Codex quota monitor

查看 Codex 在 5 小时和 7 天两个周期内的剩余额度和重置时间。<br>Check your remaining Codex quota and reset times for both the 5-hour and 7-day windows.

<p align="center">
  <img src="images/zh/codex-quota.png" alt="Codex 的 5 小时和 7 天额度分别剩余 74% 和 61%，下方显示重置时间" width="380">
  <img src="images/en/codex-quota.png" alt="Codex shows 74% and 61% remaining in the 5-hour and 7-day windows, with reset times" width="380">
</p>

### 久坐提醒 / Break reminder

自定休息间隔。离开电脑一段时间后，计时会自动清零。<br>Choose how often to take a break. The timer resets automatically after you step away.

<p align="center">
  <img src="images/zh/break-reminder.png" alt="已连续使用电脑 42 分钟，距离 50 分钟的休息提醒还有 8 分钟" width="380">
  <img src="images/en/break-reminder.png" alt="Break timer at 42 of 50 minutes with a ten-minute snooze option" width="380">
</p>

### 待办与速记 / Todos &amp; Quick Notes

在灵动岛上勾选待办、记下便签，内容在本机加密保存。<br>Check off tasks and jot down notes on the island. Shima encrypts both on your PC.

<p align="center">
  <img src="images/zh/quick-notes.png" alt="待办列表中已勾选一项，顶部可切换到便签" width="380">
  <img src="images/en/quick-notes.png" alt="One of two tasks checked off, with a Notes tab above the list" width="380">
</p>

## 本机进度 / Local progress

在「插件 → 探索社区与开发者选项」选择本机进度，选用 [example.json](example.json) 或自己的小文件。修改 task.progress 到 0–100 后以同目录临时文件替换原件。模板只能看到你分配的一个数据源编号，不能指定路径、执行脚本、联网或请求按钮。

Choose Local progress under Plugins → Explore community and developer options. Pick [example.json](example.json) or a local file of up to 64 KiB. Replace it atomically when task.progress changes. This template has a fixed numeric field, range and unit. Shima owns the file selection.

## 本地校验 / Local validation

Node 22+ is only needed for the development command. Use `node validate.mjs` directly or run `npm link` here to expose `shima-plugin-validate`. 安装命令仅供开发使用，无需随 Shima 分发 Node。测试输出会替换目标文件，请用专用测试目录。

```sh
node validate.mjs shima-plugin.json example.json
python snapshot/write.py sample.json
shima-plugin-validate snapshot/shima-plugin.json sample.json --write test.json
node validate.mjs stdio/shima-plugin.json
node stdio/demo.mjs
```

将下行发到标准输入 / Send this line on stdin

```json
{"jsonrpc":"2.0","id":"h1","method":"initialize","params":{"protocolMajors":[1],"slots":["expanded_card","right_split"],"blocks":["progress_bar"],"actions":[]}}
```

- Python — snapshot/write.py uses os.replace on a closed, same-directory temporary file. 同目录写完关闭后再替换，序号递增。
- Node — stdio/demo.mjs demonstrates one JSON-RPC object per UTF-8 line, handshake and pause/resume. stdout 只写协议，诊断走 stderr。示例仅用于本地演练，发布需换成自己的原生入口。
- Go — use json.NewEncoder(os.Stdout).Encode(reply) for one line and bufio.Scanner with a 64 KiB limit for stdin. 用 os.CreateTemp 在目标目录写入，关闭后用 os.Rename 替换。
- C# — use Console.ReadLine and Console.WriteLine(JsonSerializer.Serialize(reply)). Write snapshots with File.WriteAllBytes and File.Move(temp, target, true). 用 UTF-8 无 BOM，5 秒内回应 initialize。

## 分发 / Distribution

Add the GitHub topic `shima-plugin`, a root shima-plugin.json and a versioned release tagged v1.0.0 (adjust to the manifest version). Attach a ZIP with shima-plugin.json at its root, identical byte for byte to the tag. For templates include only the manifest. Use a new version for every change. Never ship secrets. The desktop app runs only reviewed signed executables. Topic discovery never grants permission.

仓库根目录放清单，发布标签与版本对应，模板 ZIP 根目录只包含同一份清单。发现源只显示未审核程序的简介和仓库。申请精选请到 [registry](https://github.com/Miruku-H/shima-plugins-registry) 发起 PR。
