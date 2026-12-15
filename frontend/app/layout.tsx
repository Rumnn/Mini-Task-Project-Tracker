import './globals.css';
import {Providers} from '@/components/providers';
import type {ReactNode} from 'react';
export const metadata={title:'Bảng Việc · Quản lý dự án',description:'Theo dõi dự án và công việc của nhóm.'};
export default function Root({children}:{children:ReactNode}) {return <html lang="vi"><body><Providers>{children}</Providers></body></html>;}
