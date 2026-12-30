'use client';

import useDialogFocus from '@/lib/hooks/useDialogFocus';
import useEscapeKey from '@/lib/hooks/useEscapeKey';
import useLockBodyScroll from '@/lib/hooks/useLockBodyScroll';
import { useRef, type ReactNode } from 'react';
import Icon from './Icon';
import './Modal.css';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

export default function Modal({ isOpen, onClose, title, children, size = 'md' }: ModalProps) {
  useLockBodyScroll(isOpen);
  useEscapeKey(onClose, isOpen);
  const box = useRef<HTMLDivElement>(null);
  useDialogFocus(box, isOpen);
  if (!isOpen) return null;

  return (
    <div ref={box} className="modal" role="dialog" aria-modal="true" aria-label={title}>
      <div className="modal__scrim" onClick={onClose} />
      <div className={`modal__panel modal__panel--${size}`}>
        <button className="modal__close" onClick={onClose} aria-label="Close">
          <Icon name="close" />
        </button>
        {title && <h2 className="modal__title">{title}</h2>}
        {children}
      </div>
    </div>
  );
}