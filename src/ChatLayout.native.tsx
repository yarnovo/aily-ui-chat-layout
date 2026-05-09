/**
 * akong ChatLayout · React Native 实现
 *
 * 布局: SafeAreaView (top + bottom) + KeyboardAvoidingView 包整体
 * 行为: ScrollView · onContentSizeChange 自动 scrollToEnd · 上拉到顶触发 loadMoreOnTop
 *
 * Metro bundler 默认按 `.native.tsx` 后缀解析 RN 端 · `.tsx` 解析 Web 端
 */

import { useEffect, useRef } from 'react'
import {
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  View,
  ActivityIndicator,
  Text,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native'
import { tokens } from '@aily-ui/tokens'
import type { ChatLayoutProps } from './ChatLayout.types'

const TOP_LOAD_MORE_OFFSET = 40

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

  // ChatLayout 自己不切色彩 · 沿用 token light · app 上层负责暗色主题
  const t = tokens.light

  const scrollRef = useRef<ScrollView | null>(null)
  const lastScrollKey = useRef<string | number | undefined>(scrollKey)

  // scrollKey 变化滚到底
  useEffect(() => {
    if (!autoScrollToBottom) return
    if (lastScrollKey.current === scrollKey) return
    lastScrollKey.current = scrollKey
    requestAnimationFrame(() => {
      scrollRef.current?.scrollToEnd({ animated: true })
    })
  }, [scrollKey, autoScrollToBottom])

  // 顶部检测 · onScroll offset 接近 0 触发
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!loadMoreOnTop || loadingMore) return
    const y = e.nativeEvent.contentOffset.y
    if (y <= TOP_LOAD_MORE_OFFSET) {
      loadMoreOnTop()
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {header && (
          <View
            accessibilityRole="header"
            style={{
              backgroundColor: t.bg,
              borderBottomWidth: 1,
              borderBottomColor: t.border,
            }}
          >
            {header}
          </View>
        )}

        <ScrollView
          ref={scrollRef}
          style={{ flex: 1, backgroundColor: t.bg }}
          accessibilityLabel={ariaLabel ?? '聊天消息'}
          onScroll={onScroll}
          scrollEventThrottle={16}
          onContentSizeChange={() => {
            if (autoScrollToBottom) {
              scrollRef.current?.scrollToEnd({ animated: false })
            }
          }}
          keyboardShouldPersistTaps="handled"
        >
          {loadingMore && (
            <View
              accessibilityRole="progressbar"
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: tokens.space[2],
                padding: tokens.space[3],
              }}
            >
              <ActivityIndicator color={t.fgMuted as string} />
              <Text style={{ color: t.fgMuted as string, fontSize: tokens.text.sm }}>加载历史</Text>
            </View>
          )}
          {children}
        </ScrollView>

        <View
          style={{
            backgroundColor: t.bg,
            borderTopWidth: 1,
            borderTopColor: t.border,
          }}
        >
          {footer}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

export default ChatLayout
