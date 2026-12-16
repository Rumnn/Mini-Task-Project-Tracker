'use client';
import {useState} from 'react';
import Link from 'next/link';
import {useParams} from 'next/navigation';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {ArrowLeft,CalendarDays,Pencil,Plus,Search} from 'lucide-react';
import {LoadState,useWorkspace} from '@/components/workspace';
import {Button} from '@/components/ui/button';
import {TaskEditor} from '@/components/task-editor';
import {api,get,failure} from '@/lib/api';
import {colors,dateLabel,priorities,statuses,statusKeys,type Status,type Task,type Project} from '@/lib/model';

export default function ProjectBoard(){
 const {id}=useParams<{id:string}>();
 return <Board key={id} id={id}/>;
}
function Board({id}:{id:string}){
 const {user,users}=useWorkspace(),client=useQueryClient(),admin=user.role==='ADMIN';
 const [person,setPerson]=useState(''),[priority,setPriority]=useState(''),[search,setSearch]=useState('');
 const [editing,setEditing]=useState<Task|null|undefined>(undefined),[pending,setPending]=useState(false);
 const [message,setMessage]=useState(''),[error,setError]=useState('');
 const [dragged,setDragged]=useState<Task|null>(null);
 const canMove=(task:Task)=>admin||task.assigneeId===user.id;
 const key=['tasks',id];
 const project=useQuery({queryKey:['project',id],queryFn:({signal})=>get<Project>('/projects/'+id,signal)});
 const tasks=useQuery({queryKey:key,queryFn:({signal})=>get<Task[]>('/projects/'+id+'/tasks',signal),refetchOnWindowFocus:false});
 function put(result:Task){
  client.setQueryData<Task[]>(key,rows=>rows?.some(t=>t.id===result.id)?rows.map(t=>t.id===result.id?result:t):[result,...(rows??[])]);
 }
 async function move(task:Task,status:Status){
  setPending(true);setError('');setMessage('');
  try {
   await client.cancelQueries({queryKey:key});
   put({...task,status});
   const response=await api.patch<Task>('/tasks/'+task.id,{status});put(response.data);
   setMessage('Đã chuyển “'+task.title+'” sang '+statuses[status]+'.');
  }catch(err){put(task);setError(failure(err));}
  finally {setPending(false);void client.invalidateQueries({queryKey:key});void client.invalidateQueries({queryKey:['stats']});}
 }
 if(!project.data||!tasks.data)return <LoadState error={project.isError||tasks.isError} retry={()=>{project.refetch();tasks.refetch();}}/>;
 const visible=tasks.data.filter(t=>(!person||t.assigneeId===person)&&(!priority||t.priority===priority)&&t.title.toLocaleLowerCase('vi').includes(search.trim().toLocaleLowerCase('vi')));
 return <><Link className="back" href="/projects"><ArrowLeft size={14}/>Dự án</Link><div className="section-head heading"><div><h1>{project.data.name}</h1><p className="subtitle">{project.data.description}</p></div>{admin&&<Button disabled={pending} onClick={()=>setEditing(null)}><Plus size={17}/>Tạo công việc</Button>}</div>
 <div className="filters"><label className="search"><Search size={17}/><input aria-label="Tìm theo tiêu đề" placeholder="Tìm công việc…" value={search} onChange={e=>setSearch(e.target.value)}/></label>
 <select aria-label="Lọc theo người phụ trách" value={person} onChange={e=>setPerson(e.target.value)}><option value="">Tất cả nhân sự</option>{users.map(u=><option key={u.id} value={u.id}>{u.fullName}</option>)}</select>
 <select aria-label="Lọc theo mức ưu tiên" value={priority} onChange={e=>setPriority(e.target.value)}><option value="">Mọi mức ưu tiên</option>{Object.entries(priorities).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></div>
 {error&&<p role="alert">{error}</p>}<p className="sr-only" role="status">{message}</p>
 <div className="board">{statusKeys.map(status=>{
 const column=visible.filter(t=>t.status===status);
 return <section className="lane" key={status} aria-label={statuses[status]}
 onDragOver={e=>{if(dragged&&!pending)e.preventDefault();}}
 onDrop={e=>{e.preventDefault();if(dragged&&!pending&&dragged.status!==status)void move(dragged,status);setDragged(null);}}><div className="lane-head"><i style={{background:colors[status]}}/><h2>{statuses[status]}</h2><span>{column.length}</span></div>
 {column.map(task=><article className="task" key={task.id} draggable={canMove(task)&&!pending}
 onDragStart={e=>{e.dataTransfer.setData("text/plain",task.id);setDragged(task);}} onDragEnd={()=>setDragged(null)}><div className="section-head"><span className={'pill '+task.priority}>{priorities[task.priority]}</span>{admin&&<button className="icon-button" disabled={pending} aria-label={'Chỉnh sửa '+task.title} onClick={()=>setEditing(task)}><Pencil size={15}/></button>}</div>
 <h3>{task.title}</h3><p>{task.description}</p><div className="task-meta"><span><CalendarDays size={14}/>{dateLabel(task.deadline)}</span><span>{users.find(u=>u.id===task.assigneeId)?.fullName??'Chưa giao'}</span></div>
 {canMove(task)&&<select aria-label={'Chuyển trạng thái '+task.title} value={task.status} disabled={pending} onChange={e=>void move(task,e.target.value as Status)}>{statusKeys.map(s=><option key={s} value={s}>{statuses[s]}</option>)}</select>}</article>)}
 {!column.length&&<p className="empty-lane">Chưa có công việc</p>}</section>;})}</div>
 {editing!==undefined&&<TaskEditor task={editing} projectId={id} users={users} onClose={()=>setEditing(undefined)} onSave={result=>{put(result);setEditing(undefined);setError('');setMessage('Đã lưu công việc.');void client.invalidateQueries({queryKey:key});void client.invalidateQueries({queryKey:['stats']});}}/>}</>;
}
