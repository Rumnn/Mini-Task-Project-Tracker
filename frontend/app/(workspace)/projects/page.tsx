'use client';
import Link from 'next/link';
import {useQuery} from '@tanstack/react-query';
import {Folder,ArrowUpRight} from 'lucide-react';
import {LoadState,useWorkspace} from '@/components/workspace';
import {get} from '@/lib/api';
import type {Project} from '@/lib/model';
export default function Projects(){
 const {users}=useWorkspace();
 const query=useQuery({queryKey:['projects'],queryFn:({signal})=>get<Project[]>('/projects',signal)});
 return <><h1>Dự án</h1><p className="subtitle">Chọn dự án để mở bảng công việc.</p>
 {!query.data?<LoadState error={query.isError} retry={()=>query.refetch()}/>:<div className="project-grid">{query.data.map(p=><Link href={'/projects/'+p.id} className="project-card" key={p.id}><div className="flex items-center justify-between"><Folder size={24}/><ArrowUpRight size={17}/></div><h2>{p.name}</h2><p>{p.description}</p><footer>{users.find(u=>u.id===p.ownerId)?.fullName} · {{ACTIVE:'Đang hoạt động',COMPLETED:'Hoàn thành',ARCHIVED:'Lưu trữ'}[p.status]}</footer></Link>)}{!query.data.length&&<p className="notice">Chưa có dự án.</p>}</div>}</>;
}
