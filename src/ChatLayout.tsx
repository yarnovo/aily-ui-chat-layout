import { useEffect, useRef } from 'react'
import type { ChatLayoutProps } from './ChatLayout.types'
import './ChatLayout.css'

/**
 * akong ChatLayout · Web · 整页 flex-col
 *
 * 布局: header (sticky top) · main (flex-1 scroll) · footer (sticky bottom)
 * 行为: scrollKey 变化滚到底 · 顶部 sentinel 进 viewport 触发 loadMoreOnTop
 */
export function ChatLayout(props: ChatLayoutProps) {
  const {
    header,
    footer,
    children,
    autoScrollToBottom = true,
    scrollKey,
    loadMoreOnTop,
    loadingMore = false,
    ariaLabel,
  } = props

  const mainRef = useRef<HTMLElement | null>(null)
  const topSentinelRef = useRef<HTMLDivElement | null>(null)

  // 自动滚到底 · scrollKey 变化触发
  useEffect(() => {
    if (!autoScrollToBottom) return
    const main = mainRef.current
    if (!main) return
    main.scrollTop = main.scrollHeight
  }, [scrollKey, autoScrollToBottom])

  // 顶部 sentinel 进 viewport 触发 loadMoreOnTop
  useEffect(() => {
    if (!loadMoreOnTop) return
    const main = mainRef.current
    const sentinel = topSentinelRef.current
    if (!main || !sentinel) return
    if (typeof IntersectionObserver === 'undefined') return

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting && !loadingMore) {
            loadMoreOnTop()
          }
        }
      },
      { root: main, threshold: 0 },
    )
    io.observe(sentinel)
    return () => io.disconnect()
  }, [loadMoreOnTop, loadingMore])

  return (
    <div className="ak-chat-layout">
      {header && (
        <header className="ak-chat-layout__header" role="banner">
          {header}
        </header>
      )}

      <main
        ref={mainRef}
        className="ak-chat-layout__main"
        aria-label={ariaLabel ?? '聊天消息'}
      >
        <div ref={topSentinelRef} className="ak-chat-layout__top-sentinel" aria-hidden="true" />
        {loadingMore && (
          <div className="ak-chat-layout__loading-more" role="status" aria-live="polite">
            <span className="ak-chat-layout__spinner" aria-hidden="true" />
            <span className="ak-chat-layout__loading-text">加载历史</span>
          </div>
        )}
        {children}
      </main>

      <footer className="ak-chat-layout__footer" role="contentinfo">
        {footer}
      </footer>
    </div>
  )
}

export default ChatLayout
