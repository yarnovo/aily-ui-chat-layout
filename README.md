# @akong/chat-layout

> ← 回 [akong design system](https://yarnovo.github.io/akong-core/) 总站

akong ChatLayout · 聊天页整体布局容器 · 跨端 (Web + React Native)

解决聊天页通用布局问题：sticky header · scrolling messages · sticky bottom input · 自动滚到底 · 上拉加载历史 · 键盘弹起适配 · iOS safe-area。

## Demo

[GitHub Pages 演示](https://yarnovo.github.io/akong-chat-layout/)

## 安装

```bash
npm i github:yarnovo/akong-chat-layout github:yarnovo/akong-tokens
```

## Web

```tsx
import { ChatLayout } from '@akong/chat-layout'
import '@akong/chat-layout/style.css'
import '@akong/tokens/style.css'  // 顶层引一次 token (整个 app 共用)
import { ChatBubble } from '@akong/chat-bubble'
import { ChatInput } from '@akong/chat-input'

<ChatLayout
  header={<TopBar title="阿空小喜" onBack={...} />}
  footer={<ChatInput value={text} onChange={setText} onSend={send} />}
  scrollKey={messages.length}
  loadMoreOnTop={loadHistory}
  loadingMore={loading}
>
  {messages.map(m => <ChatBubble key={m.id} role={m.role}>{m.text}</ChatBubble>)}
</ChatLayout>
```

## React Native

```tsx
import { ChatLayout } from '@akong/chat-layout'

<ChatLayout
  header={<TopBar />}
  footer={<ChatInput />}
  scrollKey={messages.length}
>
  {messages.map(m => <ChatBubble key={m.id} role={m.role}>{m.text}</ChatBubble>)}
</ChatLayout>
```

Metro bundler 自动按 `.native.tsx` 后缀解析 · 同 `import` 路径两端通用。

## API

| Prop | Type | Default | 说明 |
|---|---|---|---|
| header | ReactNode | — | sticky 顶部 (返回键 + 头像 + 名字 等)，不传则不渲染 header 区 |
| footer | ReactNode | — | sticky 底部 (通常 ChatInput)，必填 |
| children | ReactNode | — | 中间 messages 列表 (ChatBubble × N) |
| autoScrollToBottom | boolean | true | 新消息自动滚到底 |
| scrollKey | string \| number | — | 变化时滚到底 (推荐传 messages.length) |
| loadMoreOnTop | () => void | — | 上拉到顶时触发 (加载历史) |
| loadingMore | boolean | false | 加载中 · 顶部显示 indicator |
| ariaLabel | string | "聊天消息" | a11y · main 区语义标签 |

## 设计原则

- **一份 props**：Web 跟 RN 共享 `ChatLayout.types.ts`
- **两端实现**：`ChatLayout.tsx` (Web · DOM `flex` + `sticky`) + `ChatLayout.native.tsx` (RN · `KeyboardAvoidingView` + `ScrollView`)
- **safe-area**：Web 用 `env(safe-area-inset-*)`，RN 用 `SafeAreaView`
- **iOS 真高**：`100dvh` 避免地址栏跳动撞 footer
- **键盘适配**：RN `KeyboardAvoidingView`；Web 浏览器自适应 `100dvh`
- **token 100% 接 @akong/tokens**：改一处 token 自动 update

## 测试

```bash
npm test
```

≥ 12 cases 覆盖：渲染 header/footer/children · scrollKey 变化滚到底 · autoScrollToBottom=false 不滚 · loadMoreOnTop 触发 · loadingMore indicator · ariaLabel · 行为契约 spec。
