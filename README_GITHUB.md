# 3D课件创作平台

## 项目概述
这是一个基于React + TypeScript + Three.js的3D课件创作平台，支持创建、编辑和预览3D教学课件。

## 技术栈
- **前端**: React 18 + TypeScript + Vite
- **3D渲染**: Three.js + React Three Fiber + @react-three/drei
- **后端**: Supabase (数据库、认证、存储)
- **UI组件**: Radix UI + Tailwind CSS
- **状态管理**: Zustand
- **路由**: React Router

## 当前状态
⚠️ **已知问题**: EventDispatcher错误
```
Cannot read properties of undefined (reading 'S')
TypeError: Cannot read properties of undefined (reading 'S')
    at s.exports (https://advvwynkndch.space.minimaxi.com/assets/EventDispatcher-CpBpWIuS.js:4012:102357)
```

## 已尝试的修复
1. **Grid组件问题**: 已移除@react-three/drei Grid，改用原生Three.js wireframe
2. **PerspectiveCamera问题**: 已移除@react-three/drei PerspectiveCamera，改用原生Three.js相机
3. **EventDispatcher问题**: 需要进一步调查

## 项目结构
```
src/
├── components/     # 可复用组件
├── pages/         # 页面组件
│   ├── EditorPage.tsx    # 3D编辑器
│   ├── MuseumPage.tsx    # 博物馆浏览模式
│   ├── HomePage.tsx      # 主页
│   └── LoginPage.tsx     # 登录页
├── contexts/      # React Context
├── hooks/         # 自定义Hooks
├── lib/          # 工具库
└── stores/       # Zustand状态管理
```

## 快速开始
```bash
# 安装依赖
pnpm install

# 启动开发服务器
pnpm dev

# 构建生产版本
pnpm build
```

## 部署地址
当前部署: https://advvwynkndch.space.minimaxi.com

## 测试账号
- 邮箱: ryrquqou@minimax.com
- 密码: m98c1su8Lo

## 需要的帮助
请协助修复EventDispatcher错误，该错误在用户尝试编辑或预览课件时出现。可能的原因：
1. @react-three/drei版本兼容性
2. Three.js版本不匹配
3. 事件系统配置问题

## 技术细节
- @react-three/drei: ^10.7.6
- @react-three/fiber: ^9.4.0  
- three: ^0.181.0
