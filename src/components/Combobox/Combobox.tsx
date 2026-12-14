import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { Icon, type IconName } from '../Icon/Icon';
import styles from './Combobox.module.css';

export interface ComboboxProps<T> {
  label: string;
  hideLabel?: boolean;
  value: string;
  onValueChange: (value: string) => void;
  options: readonly T[];
  getKey: (option: T) => string;
  renderOption: (option: T) => ReactNode;
  onSelect: (option: T) => void;
  /** Enter pressed with no option active. */
  onSubmit?: (value: string) => void;
  placeholder?: string;
  /** Accessible name of the popup list. */
  listLabel: string;
  /** Heading shown above the options, e.g. "Recent searches". */
  listTitle?: ReactNode;
  /** Shown instead of the list when there is text but no options. */
  emptyMessage?: ReactNode;
  /** Controls under the list, outside the listbox (e.g. "Clear"). */
  footer?: ReactNode;
  /** Text for the polite live region, e.g. "5 suggestions". */
  status?: string;
  icon?: IconName;
  clearLabel?: string;
  busy?: boolean;
  size?: 'md' | 'lg';
  id?: string;
}

/**
 * An editable combobox with a list popup, following the WAI-ARIA 1.2
 * pattern: focus stays in the input, the active option is conveyed with
 * aria-activedescendant. ArrowDown/ArrowUp move, Enter selects or submits,
 * Escape closes the list and then clears the text, Tab leaves.
 */
export function Combobox<T>({
  label,
  hideLabel,
  value,
  onValueChange,
  options,
  getKey,
  renderOption,
  onSelect,
  onSubmit,
  placeholder,
  listLabel,
  listTitle,
  emptyMessage,
  footer,
  status,
  icon,
  clearLabel,
  busy,
  size = 'md',
  id,
}: ComboboxProps<T>) {
  const autoId = useId();
  const inputId = id ?? `${autoId}-input`;
  const listId = `${autoId}-list`;
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [activeKey, setActiveKey] = useState<string | null>(null);

  const keys = options.map(getKey);
  const activeIndex = activeKey === null ? -1 : keys.indexOf(activeKey);
  const showEmpty = Boolean(emptyMessage) && value.trim() !== '';
  const hasContent = options.length > 0 || showEmpty || Boolean(footer);
  const open = focused && !dismissed && hasContent;
  const optionId = (key: string) => `${autoId}-option-${key}`;

  const move = (delta: number) => {
    if (options.length === 0) return;
    const next =
      activeIndex === -1
        ? delta > 0
          ? 0
          : options.length - 1
        : (activeIndex + delta + options.length) % options.length;
    setActiveKey(keys[next] ?? null);
  };

  const select = (option: T) => {
    onSelect(option);
    setActiveKey(null);
    setDismissed(true);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (!open) setDismissed(false);
        move(1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (!open) setDismissed(false);
        move(-1);
        break;
      case 'Enter': {
        const active = open && activeIndex >= 0 ? options[activeIndex] : null;
        if (active !== null && active !== undefined) {
          event.preventDefault();
          select(active);
        } else if (onSubmit) {
          event.preventDefault();
          setDismissed(true);
          onSubmit(value);
        }
        break;
      }
      case 'Escape':
        if (open) {
          event.preventDefault();
          setDismissed(true);
          setActiveKey(null);
        } else if (value !== '') {
          event.preventDefault();
          onValueChange('');
        }
        break;
      default:
        break;
    }
  };

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    // Stay open while focus moves to a footer control inside the popup.
    const onFocusOut = (event: FocusEvent) => {
      if (!root.contains(event.relatedTarget as Node | null)) {
        setFocused(false);
        setActiveKey(null);
      }
    };
    root.addEventListener('focusout', onFocusOut);
    return () => {
      root.removeEventListener('focusout', onFocusOut);
    };
  }, []);

  return (
    <div ref={rootRef} className={[styles.combobox, styles[size]].join(' ')}>
      <label
        htmlFor={inputId}
        className={hideLabel ? 'visually-hidden' : styles.label}
      >
        {label}
      </label>
      <div className={styles.field}>
        {icon && (
          <span className={styles.icon}>
            <Icon name={icon} size={size === 'lg' ? 22 : 18} />
          </span>
        )}
        <input
          ref={inputRef}
          id={inputId}
          className={styles.input}
          type="search"
          role="combobox"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          enterKeyHint="search"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={
            open && activeKey !== null && activeIndex >= 0
              ? optionId(activeKey)
              : undefined
          }
          aria-busy={busy ? true : undefined}
          placeholder={placeholder}
          value={value}
          onChange={(event) => {
            onValueChange(event.target.value);
            setDismissed(false);
            setActiveKey(null);
          }}
          onFocus={() => {
            setFocused(true);
            setDismissed(false);
          }}
          onKeyDown={onKeyDown}
        />
        {clearLabel && value !== '' && (
          <button
            type="button"
            className={styles.clear}
            aria-label={clearLabel}
            onClick={() => {
              onValueChange('');
              inputRef.current?.focus();
            }}
          >
            <Icon name="close" size={16} />
          </button>
        )}
      </div>
      <div className={styles.popup} hidden={!open}>
        {listTitle && options.length > 0 && (
          <p className={styles.listTitle} aria-hidden="true">
            {listTitle}
          </p>
        )}
        <div
          id={listId}
          role="listbox"
          aria-label={listLabel}
          className={styles.list}
        >
          {options.map((option, index) => {
            const key = keys[index] ?? String(index);
            return (
              // Keyboard interaction lives on the input (aria-activedescendant);
              // pointer users click options directly.
              // eslint-disable-next-line jsx-a11y/click-events-have-key-events
              <div
                key={key}
                id={optionId(key)}
                role="option"
                tabIndex={-1}
                aria-selected={index === activeIndex}
                className={styles.option}
                onMouseDown={(event) => {
                  event.preventDefault();
                }}
                onMouseMove={() => {
                  if (activeKey !== key) setActiveKey(key);
                }}
                onClick={() => {
                  select(option);
                }}
              >
                {renderOption(option)}
              </div>
            );
          })}
        </div>
        {showEmpty && options.length === 0 && (
          <p className={styles.empty}>{emptyMessage}</p>
        )}
        {footer && <div className={styles.footer}>{footer}</div>}
      </div>
      <p role="status" className="visually-hidden">
        {focused ? status : ''}
      </p>
    </div>
  );
}
