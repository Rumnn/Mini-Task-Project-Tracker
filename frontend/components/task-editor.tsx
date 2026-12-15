'use client';
import {useState,type FormEvent} from 'react';
import {Modal} from './ui/dialog';
import {Button} from './ui/button';
import {api,failure} from '@/lib/api';
import {priorities,statuses,statusKeys,type Person,type Priority,type Status,type Task} from '@/lib/model';
function localDate(value:string|null|undefined){
 if(!value)return '';
 const date=new Date(value);
 return new Date(date.getTime()-date.getTimezoneOffset()*60000).toISOString().slice(0,16);
}
export function TaskEditor({task,projectId,users,onClose,onSave}:{task:Task|null;projectId:string;users:Person[];onClose:()=>void;onSave:(result:Task)=>void}){
 const [busy,setBusy]=useState(false),[error,setError]=useState('');
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();const form=new FormData(e.currentTarget);
  const read=(key:string)=>String(form.get(key)??'').trim();
  const when=read('deadline');
  const data={title:read('title'),description:read('description'),priority:read('priority') as Priority,status:read('status') as Status,assigneeId:read('assigneeId')||null,deadline:when===localDate(task?.deadline)?task?.deadline??null:when?new Date(when).toISOString():null};
  if(!data.title||!data.description){setError('Hãy nhập tiêu đề và mô tả.');return;}
  setBusy(true);setError('');
  try {const response=task?await api.patch<Task>('/tasks/'+task.id,data):await api.post<Task>('/tasks',{...data,projectId});
   onSave(response.data);
  }catch(err){setError(failure(err));setBusy(false);}
 }
 return <Modal title={task?'Chỉnh sửa công việc':'Tạo công việc'} onClose={onClose} busy={busy}><form className="form-stack" onSubmit={submit}><fieldset disabled={busy} className="form-stack">
 <label>Tiêu đề<input name="title" defaultValue={task?.title} maxLength={200} required autoFocus/></label>
 <label>Mô tả<textarea rows={3} name="description" defaultValue={task?.description} maxLength={4000} required/></label>
 <div className="form-pair"><label>Trạng thái<select name="status" defaultValue={task?.status??'TODO'}>{statusKeys.map(s=><option key={s} value={s}>{statuses[s]}</option>)}</select></label>
 <label>Mức ưu tiên<select name="priority" defaultValue={task?.priority??'MEDIUM'}>{Object.entries(priorities).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label></div>
 <label>Người phụ trách<select name="assigneeId" defaultValue={task?.assigneeId??''}><option value="">Chưa giao</option>{users.map(u=><option key={u.id} value={u.id}>{u.fullName}</option>)}</select></label>
 <label>Hạn chót<input type="datetime-local" name="deadline" defaultValue={localDate(task?.deadline)}/></label></fieldset>
 {error&&<p role="alert">{error}</p>}<div className="flex justify-end gap-2"><Button type="button" variant="outline" disabled={busy} onClick={onClose}>Hủy</Button><Button disabled={busy}>{busy?'Đang lưu…':'Lưu công việc'}</Button></div></form></Modal>;
}
