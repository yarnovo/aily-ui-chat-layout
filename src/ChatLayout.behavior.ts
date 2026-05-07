/**
 * 跨端行为契约 · Web + RN 都遵循
 *
 * 描述 ChatLayout 的核心行为：
 * - 渲染 header / footer / children
 * - scrollKey 变化触发 scroll-to-bottom (autoScrollToBottom=true)
 * - autoScrollToBottom=false 不自动滚
 * - 顶部 sentinel 触发 loadMoreOnTop
 * - loadingMore 显示 indicator
 */

export interface ScrollScenario {
  name: string
  props: { autoScrollToBottom?: boolean; scrollKey?: number }
  /** scrollKey 变化后是否期望滚到底 */
  scrollKeyChange?: { from: number; to: number }
  shouldScrollToBottom: boolean
}

export const scrollScenarios: ScrollScenario[] = [
  {
    name: 'default · scrollKey 变化滚到底',
    props: { scrollKey: 1 },
    scrollKeyChange: { from: 1, to: 2 },
    shouldScrollToBottom: true,
  },
  {
    name: 'autoScrollToBottom=false · scrollKey 变化不滚',
    props: { autoScrollToBottom: false, scrollKey: 1 },
    scrollKeyChange: { from: 1, to: 2 },
    shouldScrollToBottom: false,
  },
]

export interface RenderScenario {
  name: string
  hasHeader: boolean
  hasFooter: boolean
  hasChildren: boolean
}

export const renderScenarios: RenderScenario[] = [
  { name: 'header + children + footer 都有', hasHeader: true, hasFooter: true, hasChildren: true },
  { name: '没 header · 不渲染 header 区', hasHeader: false, hasFooter: true, hasChildren: true },
]
