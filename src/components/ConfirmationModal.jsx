import React, { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { XMarkIcon, ExclamationTriangleIcon, CheckCircleIcon } from '@heroicons/react/24/outline';

function ConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  title = 'CONFIRM ACTION',
  children,
  confirmText = 'CONFIRM',
  cancelText = 'CANCEL',
  confirmButtonClass = '',
  cancelButtonClass = '',
  iconType = 'warning',
}) {
  const IconComponent = iconType === 'warning' ? ExclamationTriangleIcon 
                     : iconType === 'success' ? CheckCircleIcon 
                     : null;

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50 font-mono text-xs uppercase" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="hapa-panel w-full max-w-md transform overflow-hidden transition-all text-left" data-variant="notch">
                <header className="hapa-panel-head flex justify-between items-center px-4 py-2 border-b border-[var(--hapa-line)]">
                  <Dialog.Title as="h4" className="font-mono text-xs font-bold uppercase tracking-widest text-[var(--hapa-neon-cyan)]">
                    {title.toUpperCase()}
                  </Dialog.Title>
                  <button
                    type="button"
                    className="text-neutral-500 hover:text-white transition-colors focus:outline-none"
                    onClick={onClose}
                  >
                    <span className="sr-only">Close</span>
                    <XMarkIcon className="h-4 w-4" aria-hidden="true" />
                  </button>
                </header>
                
                <div className="p-5 space-y-4">
                  <div className="flex items-start gap-4">
                    {IconComponent && (
                      <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg border bg-black/25 ${
                        iconType === 'warning' ? 'border-[var(--hapa-neon-red)] text-[var(--hapa-neon-red)]' : 'border-[var(--hapa-neon-green)] text-[var(--hapa-neon-green)]'
                      }`}>
                        <IconComponent className="h-5 w-5" aria-hidden="true" />
                      </div>
                    )}
                    <div className="flex-1 text-white">
                      {children}
                    </div>
                  </div>
                  
                  <div className="flex flex-row-reverse gap-3 pt-3 border-t border-[var(--hapa-line)]">
                    <button
                      type="button"
                      className={`hapa-btn text-xs font-bold uppercase tracking-wider px-4 ${confirmButtonClass}`}
                      data-intent={iconType === 'warning' ? 'danger' : 'success'}
                      style={{ minHeight: '34px' }}
                      onClick={onConfirm}
                    >
                      {confirmText}
                    </button>
                    <button
                      type="button"
                      className={`hapa-btn text-xs font-bold uppercase tracking-wider px-4 ${cancelButtonClass}`}
                      data-intent="ghost"
                      style={{ minHeight: '34px' }}
                      onClick={onClose}
                    >
                      {cancelText}
                    </button>
                  </div>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}

export default ConfirmationModal;
