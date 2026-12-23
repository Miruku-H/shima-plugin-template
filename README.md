# Shima plugin starter · 插件起步

**本地进度 / Local progress** · Shima 1.6 开发版 / development build

在「插件 → 探索社区与开发者选项」选择本机进度，选用 example.json 或自己的小文件。修改 task.progress 到 0–100 后以同目录临时文件替换原件。模板只能看到你分配的一个数据源编号，不能指定路径、执行脚本、联网或请求按钮。

Choose Local progress under Plugins → Explore community and developer options. Pick example.json or a local file of up to 64 KiB. Replace it atomically when task.progress changes. This template has a fixed numeric field, range and unit. Shima owns the file selection.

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
