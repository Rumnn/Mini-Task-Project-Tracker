'use client';
import {useWorkspace} from '@/components/workspace';
import {initials} from '@/lib/model';
export default function Users(){
 const {users}=useWorkspace();
 return <><h1>Nhân sự</h1><p className="subtitle">{users.length} người trong không gian làm việc.</p><div className="panel scroll"><table><caption className="sr-only">Danh sách nhân sự</caption><thead><tr><th>Họ tên</th><th>Email</th><th>Vai trò</th></tr></thead><tbody>{users.map(u=><tr key={u.id}><td><span className="person"><span className="avatar">{initials(u.fullName)}</span>{u.fullName}</span></td><td>{u.email}</td><td>{u.role==='ADMIN'?'Quản trị viên':'Thành viên'}</td></tr>)}</tbody></table></div></>;
}
