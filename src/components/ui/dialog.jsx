import React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

export function ShadcnDialog({ open, onOpenChange, title, children, className }) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <DialogPrimitive.Portal forceMount>
            <DialogPrimitive.Overlay asChild forceMount>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="modal-backdrop"
              >
                <DialogPrimitive.Content asChild forceMount>
                  <motion.div
                    initial={{ opacity: 0, scale: 0.93, y: 18 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.94, y: 12 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    className={cn('modal-card', className)}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <DialogPrimitive.Title className="font-serif font-semibold text-xl">
                        {title}
                      </DialogPrimitive.Title>
                      <DialogPrimitive.Close asChild>
                        <button
                          type="button"
                          className="btn btn-soft btn-sm"
                          aria-label="Close modal"
                        >
                          <X size={16} />
                        </button>
                      </DialogPrimitive.Close>
                    </div>
                    {children}
                  </motion.div>
                </DialogPrimitive.Content>
              </motion.div>
            </DialogPrimitive.Overlay>
          </DialogPrimitive.Portal>
        )}
      </AnimatePresence>
    </DialogPrimitive.Root>
  );
}
