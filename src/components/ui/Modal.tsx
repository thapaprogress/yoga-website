import React from 'react';
import { X } from 'lucide-react';

interface ModalCloseButtonProps {
  onClick: () => void;
  id?: string;
  ariaLabel?: string;
  /** `dark` matches the API console / video player surfaces. */
  tone?: 'light' | 'dark';
}

export const ModalCloseButton: React.FC<ModalCloseButtonProps> = ({
  onClick,
  id,
  ariaLabel,
  tone = 'light',
}) => (
  <button
    id={id}
    onClick={onClick}
    aria-label={ariaLabel}
    className={
      tone === 'dark'
        ? 'p-2 rounded-full text-stone-400 hover:text-white hover:bg-white/10 transition-colors'
        : 'p-2 rounded-full text-stone-500 hover:text-stone-900 hover:bg-stone-100 transition-colors'
    }
  >
    <X className="w-5 h-5" />
  </button>
);

interface ModalShellProps {
  isOpen: boolean;
  onClose: () => void;
  /** Surface classes (max width, background, height) unique to each modal. */
  containerClassName: string;
  /** Backdrop padding and overlay opacity unique to each modal. */
  backdropClassName?: string;
  backdropId?: string;
  containerId?: string;
  children: React.ReactNode;
}

/**
 * Centered overlay shared by every modal: closes on backdrop click and keeps
 * clicks inside the panel from bubbling out to it.
 */
export const ModalShell: React.FC<ModalShellProps> = ({
  isOpen,
  onClose,
  containerClassName,
  backdropClassName = 'p-3 sm:p-6 bg-black/75 backdrop-blur-md',
  backdropId,
  containerId,
  children,
}) => {
  if (!isOpen) return null;

  return (
    <div
      id={backdropId}
      className={`fixed inset-0 z-50 flex items-center justify-center animate-fadeIn ${backdropClassName}`}
      onClick={onClose}
    >
      <div
        id={containerId}
        className={`relative w-full ${containerClassName}`}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
};

interface ModalIconHeaderProps {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  onClose: () => void;
}

/** Header with a rounded icon badge, title and subtitle. */
export const ModalIconHeader: React.FC<ModalIconHeaderProps> = ({
  icon,
  title,
  subtitle,
  onClose,
}) => (
  <div className="flex items-center justify-between px-6 sm:px-8 py-5 border-b border-stone-200 bg-white/80">
    <div className="flex items-center gap-3">
      <div className="p-2.5 rounded-2xl bg-[#2C392D]/10 text-[#2C392D]">{icon}</div>
      <div>
        <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#202920]">{title}</h2>
        <p className="text-xs text-stone-500 font-sans">{subtitle}</p>
      </div>
    </div>

    <ModalCloseButton onClick={onClose} />
  </div>
);

interface ModalEyebrowHeaderProps {
  eyebrow: string;
  title: string;
  /** Small pill rendered next to the eyebrow label. */
  pill?: string;
  onClose: () => void;
  closeButtonId?: string;
  closeAriaLabel?: string;
}

/** Header with an uppercase eyebrow label above a serif title. */
export const ModalEyebrowHeader: React.FC<ModalEyebrowHeaderProps> = ({
  eyebrow,
  title,
  pill,
  onClose,
  closeButtonId,
  closeAriaLabel,
}) => (
  <div className="flex items-center justify-between px-6 sm:px-8 py-5 border-b border-[#2C392D]/10 bg-white/70">
    <div>
      <div className="flex items-center gap-2">
        <span className="text-xs font-semibold tracking-widest uppercase text-[#39493A]">
          {eyebrow}
        </span>
        {pill && (
          <span className="px-2 py-0.5 rounded-full bg-[#2C392D]/10 text-[#2C392D] text-[10px] font-medium">
            {pill}
          </span>
        )}
      </div>
      <h2 className="font-serif text-2xl sm:text-3xl text-[#202920] font-normal mt-0.5">{title}</h2>
    </div>

    <ModalCloseButton onClick={onClose} id={closeButtonId} ariaLabel={closeAriaLabel} />
  </div>
);
