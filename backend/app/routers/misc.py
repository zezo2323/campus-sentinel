from fastapi import APIRouter, Depends, HTTPException, Request, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
import io, csv, datetime
from app.db import get_db
from app.models import *
from app.security import require_roles, ALL, hash_pw
from app.serializers import *
from app.schemas import UserCreate, UserPatch
from app.audit import write_audit, src
router=APIRouter(prefix="/api", tags=["misc"])
@router.get("/attendance")
def attendance(lab_id:int|None=None, date:str|None=None, db: Session=Depends(get_db), user=Depends(require_roles(*ALL))):
    q=db.query(AttendanceSession)
    if lab_id: q=q.filter(AttendanceSession.lab_id==lab_id)
    if date:
        try:
            d=datetime.date.fromisoformat(date); q=q.filter(AttendanceSession.logged_in_at>=datetime.datetime(d.year,d.month,d.day,tzinfo=datetime.timezone.utc), AttendanceSession.logged_in_at<datetime.datetime(d.year,d.month,d.day,tzinfo=datetime.timezone.utc)+datetime.timedelta(days=1))
        except Exception: pass
    return [att_out(a) for a in q.order_by(AttendanceSession.logged_in_at.desc()).limit(500)]
@router.get("/attendance/export")
def export_attendance(lab_id:int|None=None, db: Session=Depends(get_db), user=Depends(require_roles(*ALL))):
    q=db.query(AttendanceSession)
    if lab_id: q=q.filter(AttendanceSession.lab_id==lab_id)
    rows=q.all(); buf=io.StringIO(); wr=csv.writer(buf); wr.writerow(["id","device_id","user_name","logged_in_at","logged_out_at","lab_id"])
    for a in rows: wr.writerow([a.id,a.device_id,a.user_name,iso(a.logged_in_at),iso(a.logged_out_at),a.lab_id])
    buf.seek(0); return StreamingResponse(iter([buf.getvalue()]), media_type="text/csv", headers={"Content-Disposition":"attachment; filename=attendance.csv"})
@router.get("/audit")
def audit(actor:str|None=None, actor_id:int|None=None, target_type:str|None=None, target:str|None=None, from_dt:str|None=Query(None, alias='from'), to_dt:str|None=Query(None, alias='to'), limit:int=200, offset:int=0, db: Session=Depends(get_db), user=Depends(require_roles("admin","technician"))):
    q=db.query(AuditLog)
    if actor: q=q.filter(AuditLog.actor_email.ilike(f"%{actor}%"))
    if actor_id: q=q.filter(AuditLog.actor_id==actor_id)
    if target_type: q=q.filter(AuditLog.target_type==target_type)
    if target: q=q.filter(AuditLog.target_id==target)
    if from_dt:
        try: q=q.filter(AuditLog.created_at>=datetime.datetime.fromisoformat(from_dt))
        except Exception: pass
    if to_dt:
        try: q=q.filter(AuditLog.created_at<=datetime.datetime.fromisoformat(to_dt))
        except Exception: pass
    total=q.count(); return {"total":total,"items":[audit_out(a) for a in q.order_by(AuditLog.created_at.desc()).offset(offset).limit(limit)]}
@router.get("/users")
def list_users(db: Session=Depends(get_db), user=Depends(require_roles("admin"))): return [user_out(u) for u in db.query(User).all()]
@router.post("/users", status_code=201)
def create_user(data: UserCreate, request: Request, db: Session=Depends(get_db), user=Depends(require_roles("admin"))):
    if db.query(User).filter(User.email==data.email).first(): raise HTTPException(409,"Email exists")
    try: role=Role(data.role)
    except Exception: raise HTTPException(422,"Invalid role")
    u=User(email=data.email, full_name=data.full_name, hashed_password=hash_pw(data.password), role=role); db.add(u); db.flush(); write_audit(db,user,"user.create","user",u.id,src(request),data.email); db.commit(); db.refresh(u); return user_out(u)
@router.patch("/users/{user_id}")
def patch_user(user_id:int, data: UserPatch, request: Request, db: Session=Depends(get_db), user=Depends(require_roles("admin"))):
    u=db.get(User,user_id)
    if not u: raise HTTPException(404,"User not found")
    if data.full_name: u.full_name=data.full_name
    if data.role: u.role=Role(data.role)
    if data.is_active is not None: u.is_active=data.is_active
    if data.password: u.hashed_password=hash_pw(data.password)
    write_audit(db,user,"user.update","user",u.id,src(request),""); db.commit(); return user_out(u)
@router.get("/settings/users")
def settings_users(db: Session=Depends(get_db), user=Depends(require_roles("admin"))): return [user_out(u) for u in db.query(User).all()]
