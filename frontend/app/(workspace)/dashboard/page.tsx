'use client';
import Link from 'next/link';
import {useQuery} from '@tanstack/react-query';
import {Cell,Pie,PieChart,ResponsiveContainer,Tooltip} from 'recharts';
import {Folders,Timer,ScanEye,CircleCheck,ArrowUpRight,CalendarDays} from 'lucide-react';
import {LoadState,useWorkspace} from '@/components/workspace';
import {get} from '@/lib/api';
import {colors,dateLabel,priorities,statuses,statusKeys,type Project,type Stats} from '@/lib/model';
export default function Dashboard(){
 const {users}=useWorkspace();
 const stats=useQuery({queryKey:['stats'],queryFn:({signal})=>get<Stats>('/dashboard/stats',signal)});
 const projects=useQuery({queryKey:['projects'],queryFn:({signal})=>get<Project[]>('/projects',signal)});
 if(!stats.data||!projects.data)return <LoadState error={stats.isError||projects.isError} retry={()=>{stats.refetch();projects.refetch();}}/>;
 const data=stats.data, list=projects.data;
 const slices=statusKeys.map(key=>({key,name:statuses[key],value:data.tasksByStatus[key]}));
 const metrics=[{label:'Tổng dự án',value:data.totalProjects,icon:Folders,tone:'pine'},{label:'Đang thực hiện',value:data.tasksByStatus.IN_PROGRESS,icon:Timer,tone:'blue'},{label:'Chờ duyệt',value:data.tasksByStatus.REVIEW,icon:ScanEye,tone:'amber'},{label:'Hoàn thành',value:data.tasksByStatus.DONE,icon:CircleCheck,tone:'mint'}];
 return <><h1>Tổng quan</h1><p className="subtitle">Tiến độ dự án và công việc của nhóm.</p>
 <section className="metrics" aria-label="Chỉ số tổng quan">{metrics.map(({label,value,icon:Icon,tone})=><div key={label} className={'metric '+tone}><span className="metric-icon"><Icon size={20}/></span><span>{label}</span><strong>{value}</strong></div>)}</section>
 <div className="dashboard-grid"><section className="panel section"><h2>Trạng thái công việc</h2><div className="chart-row"><div className="chart" aria-hidden="true">
 {data.totalTasks>0&&<ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={slices} dataKey="value" innerRadius="73%" outerRadius="97%" paddingAngle={2} stroke="none" isAnimationActive={false}>{slices.map(s=><Cell key={s.key} fill={colors[s.key]}/>)}</Pie><Tooltip/></PieChart></ResponsiveContainer>}
 <div className="chart-total"><strong>{data.totalTasks}</strong><span>Công việc</span></div></div>
 <ul className="legend">{slices.map(s=><li key={s.key}><i style={{background:colors[s.key]}}/>{s.name}<b>{data.totalTasks?Math.round(s.value*100/data.totalTasks):0}%</b></li>)}</ul></div></section>
 <section className="panel section"><div className="section-head"><h2>Dự án</h2><Link className="text-link" href="/projects">Xem tất cả</Link></div>{list.slice(0,3).map(p=><Link className="project-row" key={p.id} href={'/projects/'+p.id}><Folders size={18}/><span>{p.name}</span><ArrowUpRight size={16}/></Link>)}{!list.length&&<p className="notice">Chưa có dự án.</p>}</section></div>
 <section className="panel"><div className="section-head section"><h2>Công việc sắp đến hạn</h2><span className="period"><CalendarDays size={15}/>3 ngày tới</span></div><div className="scroll"><table><caption className="sr-only">Các công việc đến hạn trong ba ngày tới</caption><thead><tr><th>Công việc</th><th>Người phụ trách</th><th>Ưu tiên</th><th>Hạn chót</th></tr></thead><tbody>{data.upcomingTasks.map(t=><tr key={t.id}><td><Link href={'/projects/'+t.projectId}>{t.title}</Link><small>{list.find(p=>p.id===t.projectId)?.name}</small></td><td>{users.find(u=>u.id===t.assigneeId)?.fullName??'Chưa giao'}</td><td><span className={'pill '+t.priority}>{priorities[t.priority]}</span></td><td>{dateLabel(t.deadline)}</td></tr>)}</tbody></table>{!data.upcomingTasks.length&&<p className="notice">Không có công việc sắp đến hạn.</p>}</div></section></>;
}
