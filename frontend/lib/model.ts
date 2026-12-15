export const statuses = { TODO: 'Cần làm', IN_PROGRESS: 'Đang làm', REVIEW: 'Chờ duyệt', DONE: 'Hoàn thành' } as const;
export type Status = keyof typeof statuses;
export const priorities = { LOW: 'Thấp', MEDIUM: 'Trung bình', HIGH: 'Cao' } as const;
export type Priority = keyof typeof priorities;
export const statusKeys = Object.keys(statuses) as Status[];
export const colors: Record<Status, string> = { TODO: '#8b9aaa', IN_PROGRESS: '#3276ad', REVIEW: '#cc893a', DONE: '#27836c' };
export type Person = {id:string; fullName:string; email:string; role:'ADMIN'|'MEMBER'};
export type Project = {id:string; name:string; description:string; status:'ACTIVE'|'COMPLETED'|'ARCHIVED'; ownerId:string};
export type Task = {id:string; title:string; description:string; projectId:string; status:Status; priority:Priority; assigneeId:string|null; deadline:string|null};
export type Stats = {totalProjects:number; totalTasks:number; tasksByStatus:Record<Status,number>; upcomingTasks:Task[]};
export function dateLabel(date:string|null) {
  return date ? new Intl.DateTimeFormat('vi-VN',{day:'2-digit',month:'2-digit',year:'numeric'}).format(new Date(date)) : 'Chưa đặt hạn';
}
export function initials(name:string) {return name.trim().split(/\s+/).slice(-2).map(word=>word[0]).join('').toUpperCase();}
