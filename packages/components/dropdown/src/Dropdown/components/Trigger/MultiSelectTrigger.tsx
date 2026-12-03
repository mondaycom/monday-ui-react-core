import React, { useCallback, useLayoutEffect, useRef } from "react";
import { Flex } from "@vibe/layout";
import MultiSelectedValues from "../MultiSelectedValues/MultiSelectedValues";
import DropdownInput from "./DropdownInput";
import { useDropdownContext } from "../../context/DropdownContext";
import { type BaseItemData } from "@vibe/base-list";
import TriggerActions from "./TriggerActions";
import styles from "./Trigger.module.scss";
import { getStyle } from "@vibe/shared";
import cx from "classnames";
import DropdownChip from "./DropdownChip";
import { getChipCloseButtons, getNearestTarget, isFocusLost } from "../../utils/chipFocusUtils";

const MultiSelectTrigger = () => {
  const {
    selectedItems = [],
    contextOnOptionRemove,
    getSelectedItemProps,
    multiline,
    disabled,
    readOnly,
    error,
    size,
    searchable,
    getToggleButtonProps,
    label,
    getLabelProps,
    "aria-label": ariaLabel,
    minVisibleCount,
    interactiveChips,
    helperTextId
  } = useDropdownContext<BaseItemData>();

  const showChips = selectedItems.length > 0;
  const overflowBadgeRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const removedFocusedElementRef = useRef<HTMLElement | null>(null);

  // Selecting an item re-parents the input (multiline renders it inside the last chip), which drops focus
  // to <body>. Move it back to the combobox.
  const rememberFocusedElement = useCallback((element: HTMLElement) => {
    removedFocusedElementRef.current = element;
  }, []);

  // Removing a chip with its × button unmounts the focused close button, and removing the last chip
  // swaps the whole trigger content, so focus drops to <body>. Once the removal has rendered, move focus
  // to the × of the chip now in the removed chip's place (the previous chip if the last one was removed),
  // or to the combobox when no removable chip is left. Deferred to the next frame because the removal
  // re-renders after the click handler. Focus is only moved when the removal itself lost it.
  const removeOption = (item: BaseItemData) => {
    const removedIndex = selectedItems.findIndex(selectedItem => selectedItem.value === item.value);
    const hadFocus = !isFocusLost();
    contextOnOptionRemove?.(item);
    if (!hadFocus) return;
    requestAnimationFrame(() => {
      if (!isFocusLost()) return;
      const root = triggerRef.current;
      const target =
        getNearestTarget(getChipCloseButtons(root), removedIndex) ??
        root?.querySelector<HTMLElement>('[role="combobox"]');
      target?.focus();
    });
  };

  useLayoutEffect(() => {
    const removedElement = removedFocusedElementRef.current;
    if (!removedElement) return;
    const activeElement = document.activeElement;
    // Removal can span more than one commit; wait while the element is still mounted and focused.
    if (removedElement.isConnected && activeElement === removedElement) return;
    removedFocusedElementRef.current = null;
    if (removedElement.isConnected || (activeElement && activeElement !== document.body)) return;
    triggerRef.current?.querySelector<HTMLElement>('[role="combobox"]')?.focus();
  });

  const renderInput = (inputProps?: React.ComponentProps<typeof DropdownInput>) => (
    <DropdownInput {...inputProps} onFocusedUnmount={rememberFocusedElement} />
  );

  const renderTriggerContent = () => {
    if (interactiveChips && searchable && !readOnly) {
      if (selectedItems.length === 0) {
        return renderInput();
      }
      return (
        <div
          className={styles.multiWrapper}
          onKeyDown={e => {
            if (
              e.key === "ArrowLeft" &&
              e.target instanceof HTMLInputElement &&
              !e.target.value &&
              overflowBadgeRef.current
            ) {
              overflowBadgeRef.current.focus();
            }
          }}
        >
          <MultiSelectedValues
            disabled={disabled}
            readOnly={readOnly}
            selectedItems={selectedItems}
            onRemove={removeOption}
            renderInput={() => renderInput({ inputSize: "small", fullWidth: true })}
            getChipContainerProps={(item, index) => getSelectedItemProps?.({ selectedItem: item, index }) ?? {}}
            badgeRef={overflowBadgeRef}
            minVisibleCount={minVisibleCount}
          />
        </div>
      );
    }

    // Default chips mode: original behavior.
    if (showChips) {
      return (
        <div className={styles.multiWrapper}>
          {!multiline ? (
            <MultiSelectedValues
              disabled={disabled}
              readOnly={readOnly}
              selectedItems={selectedItems}
              onRemove={removeOption}
              renderInput={searchable ? () => renderInput({ inputSize: "small", fullWidth: true }) : undefined}
              minVisibleCount={minVisibleCount}
            />
          ) : (
            <Flex gap="xs" wrap>
              {selectedItems.map((item, index) => (
                <Flex key={String(item.id ?? item.value ?? index)} className={styles.multilineItem}>
                  <div className={styles.multilineChip}>
                    <DropdownChip
                      item={item}
                      onDelete={() => removeOption(item)}
                      readOnly={readOnly}
                      disabled={disabled}
                      className={styles.multilineChipRoot}
                    />
                  </div>
                  {index === selectedItems.length - 1 && renderInput({ inputSize: "small" })}
                </Flex>
              ))}
            </Flex>
          )}
        </div>
      );
    }

    return renderInput();
  };

  return (
    <Flex ref={triggerRef} justify="space-between" align="center">
      <div
        className={cx(styles.triggerWrapper, getStyle(styles, size))}
        {...(!searchable
          ? getToggleButtonProps({
              "aria-haspopup": "dialog",
              "aria-labelledby": label ? getLabelProps().id : undefined,
              "aria-label": label ? undefined : ariaLabel,
              "aria-describedby": helperTextId,
              "aria-disabled": disabled ? "true" : undefined,
              "aria-invalid": error ? "true" : undefined,
              "aria-readonly": readOnly ? "true" : undefined
            })
          : {})}
      >
        {renderTriggerContent()}
      </div>
      <TriggerActions />
    </Flex>
  );
};

export default MultiSelectTrigger;
