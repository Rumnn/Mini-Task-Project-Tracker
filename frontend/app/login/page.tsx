'use client';
import {useState,type FormEvent} from 'react';
import {useRouter} from 'next/navigation';
import {ArrowRight} from 'lucide-react';
import {Brand} from '@/components/brand';
import {Button} from '@/components/ui/button';
import {api,failure,saveToken} from '@/lib/api';
export default function Login(){
 const router=useRouter(), [busy,setBusy]=useState(false), [error,setError]=useState('');
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault(); const form=new FormData(event.currentTarget); setBusy(true);setError('');
  try { const {data}=await api.post<{access_token:string}>('/auth/login',{email:form.get('email'),password:form.get('password')});
   saveToken(data.access_token);router.replace('/dashboard');
  } catch(err){setError(failure(err));setBusy(false);}
 }
 return <main className="login"><div className="login-card"><Brand/><h1>Đăng nhập</h1><p className="subtitle">Truy cập không gian làm việc của nhóm.</p><form onSubmit={submit} className="form-stack"><label>Email<input name="email" type="email" autoComplete="username" required autoFocus/></label><label>Mật khẩu<input name="password" type="password" autoComplete="current-password" required/></label>{error&&<p role="alert">{error}</p>}<Button disabled={busy}>{busy?'Đang đăng nhập…':'Đăng nhập'}<ArrowRight size={16}/></Button></form></div></main>;
}
