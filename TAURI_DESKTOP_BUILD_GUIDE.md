# Tauri 桌面端构建指南

## ✅ Tauri v2 配置已完成

Tauri 配置文件已升级到 v2 版本，配置正常。

## 📋 前置要求

### 重要说明：Rust 与 micromamba 环境

**推荐做法**: Rust 全局安装，npm/node 使用 micromamba 管理

- ✅ **Rust/Cargo**: 全局安装（通过 rustup）
- ✅ **Node.js/npm**: micromamba 虚拟环境中
- ✅ **Python/Poetry**: micromamba 虚拟环境中

**原因**:
1. Rust 有自己的工具链管理系统 (rustup)
2. Tauri 构建需要稳定的全局 Rust 环境
3. IDE 插件期望全局 Rust 安装
4. Cargo 缓存 (~/.cargo) 不适合虚拟环境

### 1. 安装 Rust (全局)
Tauri 需要 Rust 工具链来构建桌面应用。

```bash
# 安装 Rust (使用 rustup) - 全局安装
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

# 选择默认安装选项 (1)

# 安装完成后，重启终端或运行:
source $HOME/.cargo/env

# 验证安装 (无需激活 micromamba)
cargo --version
rustc --version
```

**路径说明**:
- Rust 安装位置: `~/.cargo/` 和 `~/.rustup/`
- 自动添加到 PATH: `~/.cargo/bin`
- 所有终端会话都可用

### 2. macOS 额外依赖
```bash
# 安装 Xcode Command Line Tools (如果还没有)
xcode-select --install
```

## 🚀 构建步骤

### 完整的环境准备
```bash
# 1. 确保 Rust 已全局安装并可用
cargo --version  # 应该显示版本号，无需激活任何环境

# 2. 激活 micromamba 环境 (用于 npm/node)
cd /Users/mkblbj/Attendance-scheduling-system
micromamba activate ./\.conda

# 3. 验证 npm 可用
npm --version
node --version
```

### 开发模式
```bash
cd /Users/mkblbj/Attendance-scheduling-system
micromamba activate ./\.conda  # 激活 npm 环境

# 启动开发模式 (同时使用 micromamba 的 npm 和全局的 cargo)
npm run dev:desktop
```

这会：
1. 自动启动 Web 开发服务器 (http://localhost:5173)
2. 启动 Tauri 开发窗口
3. 支持热重载

### 生产构建
```bash
cd /Users/mkblbj/Attendance-scheduling-system
micromamba activate ./\.conda

# 构建 Mac 桌面应用
npm run build:desktop
```

构建产物位置：
- **DMG 安装包**: `apps/desktop/src-tauri/target/release/bundle/dmg/`
- **App 应用**: `apps/desktop/src-tauri/target/release/bundle/macos/`

## 📦 构建输出

成功构建后，你会得到：
- `智能排班系统.app` - macOS 应用程序
- `智能排班系统.dmg` - DMG 安装包

## 🎯 Tauri v2 配置说明

当前配置文件 `apps/desktop/src-tauri/tauri.conf.json` 使用 v2 格式：

```json
{
  "$schema": "https://schema.tauri.app/config/2",
  "productName": "智能排班系统",
  "identifier": "com.attendance.scheduling",
  "build": {
    "devUrl": "http://localhost:5173",
    "frontendDist": "../../web/dist"
  },
  "bundle": {
    "targets": ["dmg", "app"]
  },
  "app": {
    "windows": [{
      "title": "智能排班系统",
      "width": 1280,
      "height": 720
    }]
  }
}
```

### Tauri v2 主要变化
1. ✅ 配置 schema 更新为 v2
2. ✅ `devPath` → `devUrl`
3. ✅ `distDir` → `frontendDist`
4. ✅ `tauri.windows` → `app.windows`
5. ✅ `tauri.bundle` → `bundle`
6. ✅ 添加顶级 `identifier` 字段

## 🔧 故障排查

### 错误: "cargo: command not found"
**原因**: 系统未安装 Rust
**解决**: 按照上面的步骤 1 安装 Rust

### 错误: "xcrun: error: invalid active developer path"
**原因**: 未安装 Xcode Command Line Tools
**解决**: 运行 `xcode-select --install`

### 错误: "tauri.conf.json error"
**原因**: 配置文件格式不正确
**解决**: 已修复，使用 v2 格式

## 📊 构建时间预估

首次构建（包含下载依赖）:
- Debug 模式: ~5-10 分钟
- Release 模式: ~10-20 分钟

后续构建:
- Debug 模式: ~1-2 分钟
- Release 模式: ~3-5 分钟

## 🎨 应用功能

当前 Tauri 桌面应用包含：
- ✅ 多语言支持 (中文/日文/英文)
- ✅ 语言切换器
- ✅ 响应式窗口
- ✅ 欢迎页面
- ✅ 与 Web 版完全相同的功能

## 📱 与 Web 版的区别

桌面版特性：
- 原生窗口管理
- 更好的性能
- 离线运行能力
- 系统集成（通知、文件系统等）

## 🔜 下一步

1. **立即**: 安装 Rust (`curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh`)
2. **然后**: 运行 `npm run build:desktop` 构建桌面应用
3. **测试**: 打开生成的 `.app` 文件测试

## ❓ 常见问题 (FAQ)

### Q1: 为什么 Rust 不放在 micromamba 环境中？

**A**: 有以下几个原因：

1. **生态系统不同**: 
   - micromamba 主要管理 Python/Conda 包
   - Rust 有自己的包管理器 (Cargo) 和版本管理器 (rustup)

2. **Rust 工具链的特殊性**:
   - Rust 编译缓存存在 `~/.cargo/registry` 和 `~/.cargo/git`
   - 多个项目共享同一个缓存，节省磁盘空间
   - rustup 可以管理多个 Rust 版本和编译目标

3. **IDE 集成**:
   - VSCode/Cursor 的 rust-analyzer 插件期望全局 Rust 安装
   - 如果放在虚拟环境中，每次都需要激活环境才能使用 IDE 功能

4. **构建过程**:
   - Tauri 构建时，npm 调用 cargo 命令
   - 全局 cargo 更稳定可靠

### Q2: 如果确实想尝试 Rust 在 micromamba 中？

**A**: 技术上可以，但不推荐。如果你坚持尝试：

```bash
# 1. 通过 conda-forge 安装 (不推荐)
micromamba install -c conda-forge rust

# 问题：
# - 版本可能落后于官方 rustup
# - 无法使用 rustup 管理多版本
# - IDE 插件可能无法识别
# - 每次都需要激活环境
```

**更好的方案**: 全局安装 Rust，micromamba 只管理 Python/Node.js

### Q3: 我的项目环境架构是什么样的？

**A**: 当前项目使用**混合环境管理**:

```
项目根目录
├── .conda/              # micromamba 虚拟环境
│   ├── bin/
│   │   ├── node        # Node.js (来自 micromamba)
│   │   ├── npm         # npm (来自 micromamba)
│   │   └── python      # Python (来自 micromamba)
│   └── lib/
│
└── ~/.cargo/           # Rust 全局安装 (系统级)
    ├── bin/
    │   ├── cargo       # Cargo (全局)
    │   └── rustc       # Rust 编译器 (全局)
    └── registry/       # Rust 包缓存

工作流程:
1. micromamba activate ./\.conda  # 激活后 npm 可用
2. npm run build:desktop          # npm 调用全局的 cargo
3. cargo 自动下载和缓存 Rust 依赖
```

### Q4: PATH 环境变量的优先级是什么？

**A**: 当激活 micromamba 环境后：

```bash
# 激活前
PATH: /usr/local/bin:/usr/bin:/bin:~/.cargo/bin

# 激活 micromamba 后
PATH: /path/to/.conda/bin:/usr/local/bin:/usr/bin:/bin:~/.cargo/bin
       ↑ micromamba (npm)            ↑ 系统          ↑ Rust (cargo)
```

- npm/node: 使用 micromamba 环境中的版本
- cargo/rustc: 使用全局安装的版本
- 两者和平共处，互不干扰 ✅

### Q5: 如何验证环境配置正确？

**A**: 运行以下命令检查：

```bash
# 1. 激活 micromamba 环境
cd /Users/mkblbj/Attendance-scheduling-system
micromamba activate ./\.conda

# 2. 检查各工具的位置
which node    # 应该指向 .conda/bin/node
which npm     # 应该指向 .conda/bin/npm
which cargo   # 应该指向 ~/.cargo/bin/cargo

# 3. 检查版本
node --version
npm --version
cargo --version

# 4. 如果都正常显示，说明配置正确 ✅
```

### Q6: 为什么这种混合方案最好？

**A**: 结合了两者的优势：

| 工具 | 管理方式 | 优势 |
|:-----|:---------|:-----|
| Node.js/npm | micromamba 虚拟环境 | 项目隔离、版本控制、可复现 |
| Python/Poetry | micromamba 虚拟环境 | 依赖管理、虚拟环境隔离 |
| Rust/Cargo | 全局安装 | 跨项目缓存、IDE 集成、稳定性 |

**实际效果**:
- ✅ 前端依赖在虚拟环境中隔离
- ✅ 后端依赖在虚拟环境中隔离
- ✅ Rust 工具链全局共享，节省空间
- ✅ IDE 插件正常工作
- ✅ 构建过程流畅无阻

---

**状态**: ✅ Tauri v2 配置完成，推荐全局安装 Rust
**下一步**: 安装 Rust 工具链 (全局)

