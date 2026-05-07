import type { ChatLayoutProps } from './ChatLayout.types'
import './ChatLayout.css'

const cls = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join(' ')

/** akong ChatLayout · Web · DOM `<button>` */
export function ChatLayout(props: ChatLayoutProps) {
  const {
    variant = 'primary',
    size = 'md',
    disabled = false,
    loading = false,
    fullWidth = false,
    iconLeft,
    iconRight,
    children,
    onClick,
    onPress,
    type = 'button',
    ariaLabel,
  } = props

  const handle = () => {
    if (disabled || loading) return
    onClick?.()
    onPress?.()
  }

  return (
    <button
      type={type}
      aria-label={ariaLabel}
      aria-busy={loading || undefined}
      aria-disabled={disabled || undefined}
      disabled={disabled}
      onClick={handle}
      className={cls(
        'ak-chat-layout',
        `ak-chat-layout--${variant}`,
        `ak-chat-layout--${size}`,
        fullWidth && 'ak-chat-layout--full-width',
        loading && 'ak-chat-layout--loading',
      )}
    >
      {iconLeft && <span className="ak-chat-layout__icon">{iconLeft}</span>}
      {children && <span>{children}</span>}
      {iconRight && <span className="ak-chat-layout__icon">{iconRight}</span>}
    </button>
  )
}

export default ChatLayout
