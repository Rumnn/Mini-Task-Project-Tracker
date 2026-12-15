'use client';
import * as Dialog from '@radix-ui/react-dialog';
import {X} from 'lucide-react';
import type {ReactNode} from 'react';
export function Modal({title,children,onClose,busy=false}:{title:string;children:ReactNode;onClose:()=>void;busy?:boolean}) {
 return <Dialog.Root open onOpenChange={open=>{if(!open&&!busy)onClose();}}><Dialog.Portal>
 <Dialog.Overlay className="fixed inset-0 z-40 bg-slate-950/45"/>
 <Dialog.Content aria-describedby={undefined} className="fixed left-1/2 top-1/2 z-50 max-h-[90dvh] w-[min(94vw,540px)] -translate-x-1/2 -translate-y-1/2 overflow-auto rounded-2xl bg-white p-6 shadow-xl">
 <div className="mb-5 flex items-center justify-between"><Dialog.Title className="text-xl font-bold">{title}</Dialog.Title><Dialog.Close disabled={busy} aria-label="Đóng" className="icon-button"><X size={18}/></Dialog.Close></div>{children}</Dialog.Content>
 </Dialog.Portal></Dialog.Root>;
}
