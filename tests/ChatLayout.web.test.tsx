/**
 * Web 端组件测试 · vitest + @testing-library/react · jsdom
 *
 * ≥ 8 cases:
 * 1. 渲染 children
 * 2. 渲染 header
 * 3. 渲染 footer
 * 4. 没传 header · 不渲染 header 区
 * 5. autoScrollToBottom default true · scrollKey 变化触发滚到底
 * 6. autoScrollToBottom=false · scrollKey 变化不滚
 * 7. loadingMore=true · 显示 indicator
 * 8. loadingMore=false · 不显示 indicator
 * 9. loadMoreOnTop · 顶部 sentinel 进 viewport 触发回调
 * 10. ariaLabel · main 区有正确 a11y label
 * 11. 行为契约 · scrollScenarios spec 跑全
 * 12. 行为契约 · renderScenarios spec 跑全
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { ChatLayout } from '../src/ChatLayout'
import { scrollScenarios, renderScenarios } from '../src/ChatLayout.behavior'

// jsdom 不实现 scrollHeight 真值 · stub 一下让 scrollTop = scrollHeight 可被观察
function stubScrollHeight(value = 1000) {
  Object.defineProperty(HTMLElement.prototype, 'scrollHeight', {
    configurable: true,
    get() {
      return value
    },
  })
}

// IntersectionObserver mock · jsdom 默认没有
class MockIntersectionObserver {
  static instances: MockIntersectionObserver[] = []
  callback: IntersectionObserverCallback
  observed: Element[] = []
  constructor(cb: IntersectionObserverCallback) {
    this.callback = cb
    MockIntersectionObserver.instances.push(this)
  }
  observe(el: Element) {
    this.observed.push(el)
  }
  unobserve() {}
  disconnect() {
    this.observed = []
  }
  /** test util · 模拟 sentinel 进入 viewport */
  trigger(intersecting: boolean) {
    const entries = this.observed.map((target) => ({
      isIntersecting: intersecting,
      target,
      intersectionRatio: intersecting ? 1 : 0,
      boundingClientRect: {} as DOMRectReadOnly,
      intersectionRect: {} as DOMRectReadOnly,
      rootBounds: null,
      time: 0,
    })) as IntersectionObserverEntry[]
    this.callback(entries, this as unknown as IntersectionObserver)
  }
}

beforeEach(() => {
  stubScrollHeight(1000)
  MockIntersectionObserver.instances = []
  ;(globalThis as unknown as { IntersectionObserver: typeof MockIntersectionObserver }).IntersectionObserver =
    MockIntersectionObserver
})

afterEach(() => {
  // 清掉 stub · 不影响别的 test 文件
  delete (HTMLElement.prototype as unknown as { scrollHeight?: unknown }).scrollHeight
})

describe('ChatLayout (Web) · 渲染', () => {
  it('渲染 children (messages 区)', () => {
    render(
      <ChatLayout footer={<div>footer</div>}>
        <div data-testid="msg">hello</div>
      </ChatLayout>,
    )
    expect(screen.getByTestId('msg')).toBeInTheDocument()
  })

  it('渲染 header', () => {
    render(
      <ChatLayout header={<div data-testid="hdr">头部</div>} footer={<div>footer</div>}>
        msg
      </ChatLayout>,
    )
    expect(screen.getByTestId('hdr')).toBeInTheDocument()
    expect(screen.getByRole('banner')).toBeInTheDocument()
  })

  it('渲染 footer', () => {
    render(
      <ChatLayout footer={<div data-testid="ftr">输入框</div>}>msg</ChatLayout>,
    )
    expect(screen.getByTestId('ftr')).toBeInTheDocument()
    expect(screen.getByRole('contentinfo')).toBeInTheDocument()
  })

  it('没传 header · 不渲染 header 区', () => {
    render(<ChatLayout footer={<div>footer</div>}>msg</ChatLayout>)
    expect(screen.queryByRole('banner')).not.toBeInTheDocument()
  })

  it('ariaLabel · main 区有正确 a11y label', () => {
    render(
      <ChatLayout footer={<div>footer</div>} ariaLabel="跟阿空小喜聊天">
        msg
      </ChatLayout>,
    )
    expect(screen.getByLabelText('跟阿空小喜聊天')).toBeInTheDocument()
  })

  it('default ariaLabel = "聊天消息"', () => {
    render(<ChatLayout footer={<div>footer</div>}>msg</ChatLayout>)
    expect(screen.getByLabelText('聊天消息')).toBeInTheDocument()
  })
})

describe('ChatLayout (Web) · 自动滚到底', () => {
  it('autoScrollToBottom default true · scrollKey 变化触发滚到底', () => {
    const { container, rerender } = render(
      <ChatLayout footer={<div>f</div>} scrollKey={1}>
        msg
      </ChatLayout>,
    )
    const main = container.querySelector('.ak-chat-layout__main') as HTMLElement
    expect(main).toBeTruthy()
    // 初次 mount 也滚一次
    expect(main.scrollTop).toBe(1000)

    // 改 scrollKey · 应再次滚到底
    main.scrollTop = 0
    rerender(
      <ChatLayout footer={<div>f</div>} scrollKey={2}>
        msg
      </ChatLayout>,
    )
    expect(main.scrollTop).toBe(1000)
  })

  it('autoScrollToBottom=false · scrollKey 变化不滚', () => {
    const { container, rerender } = render(
      <ChatLayout footer={<div>f</div>} autoScrollToBottom={false} scrollKey={1}>
        msg
      </ChatLayout>,
    )
    const main = container.querySelector('.ak-chat-layout__main') as HTMLElement
    main.scrollTop = 0
    rerender(
      <ChatLayout footer={<div>f</div>} autoScrollToBottom={false} scrollKey={2}>
        msg
      </ChatLayout>,
    )
    expect(main.scrollTop).toBe(0)
  })
})

describe('ChatLayout (Web) · loadMore', () => {
  it('loadingMore=true · 显示 indicator', () => {
    render(
      <ChatLayout footer={<div>f</div>} loadingMore>
        msg
      </ChatLayout>,
    )
    expect(screen.getByRole('status')).toBeInTheDocument()
    expect(screen.getByText('加载历史')).toBeInTheDocument()
  })

  it('loadingMore=false · 不显示 indicator', () => {
    render(
      <ChatLayout footer={<div>f</div>}>msg</ChatLayout>,
    )
    expect(screen.queryByText('加载历史')).not.toBeInTheDocument()
  })

  it('loadMoreOnTop · 顶部 sentinel 进 viewport 触发回调', () => {
    const onLoadMore = vi.fn()
    render(
      <ChatLayout footer={<div>f</div>} loadMoreOnTop={onLoadMore}>
        msg
      </ChatLayout>,
    )
    // mock IO 应有 1 个 instance
    const io = MockIntersectionObserver.instances[0]
    expect(io).toBeTruthy()
    expect(io.observed.length).toBe(1)

    // 模拟 sentinel 进入 viewport
    act(() => {
      io.trigger(true)
    })
    expect(onLoadMore).toHaveBeenCalledOnce()
  })

  it('loadMoreOnTop · sentinel 不在 viewport 内不触发', () => {
    const onLoadMore = vi.fn()
    render(
      <ChatLayout footer={<div>f</div>} loadMoreOnTop={onLoadMore}>
        msg
      </ChatLayout>,
    )
    const io = MockIntersectionObserver.instances[0]
    act(() => {
      io.trigger(false)
    })
    expect(onLoadMore).not.toHaveBeenCalled()
  })

  it('loadingMore=true · sentinel 进 viewport 不重复触发 loadMoreOnTop', () => {
    const onLoadMore = vi.fn()
    render(
      <ChatLayout footer={<div>f</div>} loadMoreOnTop={onLoadMore} loadingMore>
        msg
      </ChatLayout>,
    )
    const io = MockIntersectionObserver.instances[0]
    act(() => {
      io.trigger(true)
    })
    expect(onLoadMore).not.toHaveBeenCalled()
  })
})

describe('ChatLayout (Web) · 行为契约 (共享 spec)', () => {
  for (const sc of scrollScenarios) {
    it(sc.name, () => {
      const { container, rerender } = render(
        <ChatLayout footer={<div>f</div>} {...sc.props} scrollKey={sc.scrollKeyChange?.from}>
          msg
        </ChatLayout>,
      )
      const main = container.querySelector('.ak-chat-layout__main') as HTMLElement
      main.scrollTop = 0
      rerender(
        <ChatLayout footer={<div>f</div>} {...sc.props} scrollKey={sc.scrollKeyChange?.to}>
          msg
        </ChatLayout>,
      )
      if (sc.shouldScrollToBottom) {
        expect(main.scrollTop).toBe(1000)
      } else {
        expect(main.scrollTop).toBe(0)
      }
    })
  }

  for (const sc of renderScenarios) {
    it(sc.name, () => {
      render(
        <ChatLayout
          header={sc.hasHeader ? <div data-testid="hdr">h</div> : undefined}
          footer={<div data-testid="ftr">f</div>}
        >
          {sc.hasChildren && <div data-testid="msg">m</div>}
        </ChatLayout>,
      )
      if (sc.hasHeader) {
        expect(screen.getByTestId('hdr')).toBeInTheDocument()
      } else {
        expect(screen.queryByTestId('hdr')).not.toBeInTheDocument()
      }
      expect(screen.getByTestId('ftr')).toBeInTheDocument()
      if (sc.hasChildren) {
        expect(screen.getByTestId('msg')).toBeInTheDocument()
      }
    })
  }
})
