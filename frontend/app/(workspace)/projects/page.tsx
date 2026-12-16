'use client';
import Link from 'next/link';
import {useState,type FormEvent} from 'react';
import {useRouter} from 'next/navigation';
import {Button} from '@/components/ui/button';
import {Modal} from '@/components/ui/dialog';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {Folder,ArrowUpRight} from 'lucide-react';
import {LoadState,useWorkspace} from '@/components/workspace';
import {api,failure,get} from '@/lib/api';
import type {Project} from '@/lib/model';
export default function Projects(){
 const {users,user}=useWorkspace();
 const router=useRouter(),client=useQueryClient();
 const [open,setOpen]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
 async function create(event:FormEvent<HTMLFormElement>){
  event.preventDefault();
  const form=new FormData(event.currentTarget);
  setBusy(true);
  setError('');
  try {
   const {data}=await api.post<Project>('/projects',{name:String(form.get('name')).trim(),description:String(form.get('description')).trim()});
   void client.invalidateQueries({queryKey:['projects']});
   void client.invalidateQueries({queryKey:['stats']});
   setOpen(false);
   router.push('/projects/'+data.id);
  } catch(err){setError(failure(err));}
  finally {setBusy(false);}
 }
 const query=useQuery({queryKey:['projects'],queryFn:({signal})=>get<Project[]>('/projects',signal)});
 return <><div className="section-head"><h1>Dự án</h1>{user.role==='ADMIN'&&<Button onClick={()=>{setError('');setOpen(true);}}>Tạo dự án</Button>}</div>
 {open&&<Modal title="Tạo dự án" busy={busy} onClose={()=>setOpen(false)}><form onSubmit={create} className="form-stack">
 <label>Tên dự án<input name="name" maxLength={200} required autoFocus/></label>
 <label>Mô tả<textarea name="description" maxLength={4000} required/></label>
 {error&&<p role="alert">{error}</p>}<Button disabled={busy}>Lưu dự án</Button></form></Modal>}<p className="subtitle">Chọn dự án để mở bảng công việc.</p>
 {!query.data?<LoadState error={query.isError} retry={()=>query.refetch()}/>:<div className="project-grid">{query.data.map(p=><Link href={'/projects/'+p.id} className="project-card" key={p.id}><div className="flex items-center justify-between"><Folder size={24}/><ArrowUpRight size={17}/></div><h2>{p.name}</h2><p>{p.description}</p><footer>{users.find(u=>u.id===p.ownerId)?.fullName} · {{ACTIVE:'Đang hoạt động',COMPLETED:'Hoàn thành',ARCHIVED:'Lưu trữ'}[p.status]}</footer></Link>)}{!query.data.length&&<p className="notice">Chưa có dự án.</p>}</div>}</>;
}
