'use client';
import {createContext,useContext,useEffect,useState,type ReactNode} from 'react';
import {useQuery} from '@tanstack/react-query';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {LayoutDashboard,Folders,Users,LogOut,PanelLeft} from 'lucide-react';
import {Brand} from './brand';
import {get,logout,subject,token} from '@/lib/api';
import {initials,type Person} from '@/lib/model';
const Context=createContext<{user:Person;users:Person[]}|null>(null);
export function useWorkspace(){const context=useContext(Context);if(!context)throw new Error('Workspace required');return context;}
export function LoadState({error,retry}:{error?:boolean;retry?:()=>void}){
 return <div className="notice" role={error?'alert':'status'}>{error?'Không thể tải dữ liệu.':'Đang tải dữ liệu…'} {error&&retry&&<button className="text-link" onClick={retry}>Thử lại</button>}</div>;
}
const nav=[{href:'/dashboard',label:'Dashboard',icon:LayoutDashboard},{href:'/projects',label:'Dự án',icon:Folders},{href:'/users',label:'Nhân sự',icon:Users}];
export function Workspace({children}:{children:ReactNode}){
 const path=usePathname(),[ready,setReady]=useState(false);
 useEffect(()=>{if(!token()||!subject()) logout();else setReady(true);},[]);
 const people=useQuery({queryKey:['users'],queryFn:({signal})=>get<Person[]>('/users',signal),enabled:ready});
 const user=ready?people.data?.find(p=>p.id===subject()):undefined;
 useEffect(()=>{if(ready&&people.isSuccess&&!user)logout();},[ready,people.isSuccess,user]);
 if(!user||!people.data)return <LoadState error={people.isError} retry={()=>people.refetch()}/>;
 const section=nav.find(item=>path.startsWith(item.href))?.label;
 return <Context.Provider value={{user,users:people.data}}><a className="skip" href="#content">Đến nội dung</a>
 <div className="workspace"><aside><Brand/><nav aria-label="Điều hướng chính">{nav.map(({href,label,icon:Icon})=><Link key={href} href={href} aria-current={path.startsWith(href)?'page':undefined}><Icon size={18}/>{label}</Link>)}</nav></aside>
 <div className="workspace-body"><header className="topbar"><span className="breadcrumb"><PanelLeft size={16}/>Không gian làm việc <span>/</span> <strong>{section}</strong></span>
 <div className="identity"><span className="avatar">{initials(user.fullName)}</span><span>{user.fullName}</span><button className="icon-button" onClick={logout} aria-label="Đăng xuất" title="Đăng xuất"><LogOut size={17}/></button></div></header>
 <main id="content" className="content">{children}</main></div></div></Context.Provider>;
}
