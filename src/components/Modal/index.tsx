import React, { createContext, FC, PropsWithChildren, RefObject, useId, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import cx from 'classnames';
import { useStore } from '@/store';
import { useI18n } from '@/i18n';
import { CloseIcon } from '@/components/Icons/CloseIcon';

import './index.scss';

export type ModalProps = {
  isVisible: boolean;
  title?: string | JSX.Element;
  label?: string;
  returnFocusRef?: RefObject<HTMLElement>;
  onClose: () => void;
  className?: string;
  withoutPadding?: boolean;
  canClose?: boolean;
};

export const ModalContext = createContext<RefObject<HTMLDialogElement> | null>(null);

export const Modal: FC<PropsWithChildren<ModalProps>> = ({
  isVisible,
  title,
  label,
  returnFocusRef,
  onClose,
  className,
  withoutPadding,
  canClose = true,
  children,
}) => {
  const { state } = useStore();
  const { t } = useI18n();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const controlledClosures = useRef(0);
  const titleId = useId();
  const portalTarget = typeof document === 'undefined' ? null : state.layoutRef?.current || document.body;

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (isVisible && !dialog.open) {
      dialog.showModal();
    } else if (!isVisible && dialog.open) {
      controlledClosures.current += 1;
      dialog.close();
      returnFocusRef?.current?.focus();
    }
  }, [isVisible, portalTarget, returnFocusRef]);

  const handleCancel = (event: React.SyntheticEvent<HTMLDialogElement>) => {
    event.preventDefault();
    if (canClose) {
      onClose();
    }
  };

  const handleClose = () => {
    if (controlledClosures.current > 0) {
      controlledClosures.current -= 1;
    } else if (isVisible) {
      onClose();
    }
  };

  const handleBackdropClick = (event: React.MouseEvent<HTMLDialogElement>) => {
    const dialog = event.currentTarget;
    if (!canClose || 'closedBy' in HTMLDialogElement.prototype || event.target !== dialog) {
      return;
    }

    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) {
      onClose();
    }
  };

  if (!portalTarget) {
    return null;
  }

  return createPortal(
    <dialog
      ref={dialogRef}
      className={cx('modal', className)}
      aria-labelledby={title ? titleId : undefined}
      aria-label={title ? undefined : label || t('modal.dialog')}
      onCancel={handleCancel}
      onClose={handleClose}
      onClick={handleBackdropClick}
      {...({ closedby: canClose ? 'any' : 'none' } as React.HTMLAttributes<HTMLDialogElement>)}
    >
      <ModalContext.Provider value={dialogRef}>
        {isVisible && <div className="modal__body">
          {canClose && <button type="button" className="modal__close" onClick={onClose} aria-label={t('common.close')}><CloseIcon /></button>}
          <div className={cx('modal__body-inner', { 'modal__body-inner--without-padding': withoutPadding })}>
            {title && <h2 id={titleId} className="modal__title">{title}</h2>}
            {children}
          </div>
        </div>}
      </ModalContext.Provider>
    </dialog>,
    portalTarget,
  );
};
