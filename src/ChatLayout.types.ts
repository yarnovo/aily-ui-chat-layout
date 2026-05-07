import type { ReactNode } from 'react'

/**
 * akong ChatLayout props · Web + RN 共享
 *
 * 解决聊天页通用布局问题：
 * - sticky header (返回键 / 头像 / 名字)
 * - 中间消息列表 (overflow scroll · ChatBubble × N)
 * - sticky bottom input (ChatInput · 键盘弹起适配)
 * - 新消息自动滚到底
 * - 上拉加载历史
 * - safe-area (iOS 刘海 / 底部 Home indicator)
 */
export interface ChatLayoutProps {
  /** sticky 顶部区 · 比如返回键 + 头像 + 名字 · 不传则不渲染 */
  header?: ReactNode
  /** sticky 底部区 · 通常是 ChatInput · 必填 (聊天页一定有输入) */
  footer: ReactNode
  /** 中间 messages 列表 · ChatBubble × N */
  children: ReactNode
  /** 新消息自动滚到底 · default true */
  autoScrollToBottom?: boolean
  /**
   * 变化时滚到底 · 比如 messages.length / 最后一条 message.id
   * 推荐传 messages.length · 每多一条都滚
   */
  scrollKey?: string | number
  /** 上拉到顶时触发 · 用于加载历史消息 · 可选 */
  loadMoreOnTop?: () => void
  /** 加载历史中 · 顶部显示 indicator */
  loadingMore?: boolean
  /** a11y · 给 main 区一个语义 */
  ariaLabel?: string
}
