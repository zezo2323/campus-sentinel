from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.db import get_db
from app.models import *
from app.security import require_roles, ALL
from app.serializers import *
router=APIRouter(prefix="/api", tags=["core"])
@router.get("/stats/overview")
def overview(db: Session=Depends(get_db), user=Depends(require_roles(*ALL))):
    total=db.query(Device).count(); online=db.query(Device).filter(Device.status==DeviceStatus.online).count()
    active=db.query(Alert).filter(Alert.status.in_([AlertStatus.open, AlertStatus.acknowledged])).count()
    labs=db.query(Lab).all(); per=[]
    for lab in labs:
        occ=db.query(Device).filter(Device.lab_id==lab.id, Device.logged_in_user.isnot(None), Device.status==DeviceStatus.online).count()
        cnt=db.query(Device).filter(Device.lab_id==lab.id).count()
        per.append({**lab_out(lab), "device_count":cnt, "online":db.query(Device).filter(Device.lab_id==lab.id, Device.status==DeviceStatus.online).count(), "occupancy":occ, "occupancy_percent": round(occ/lab.capacity*100,1) if lab.capacity else 0})
    recent=[job_out(j) for j in db.query(ActionJob).order_by(ActionJob.created_at.desc()).limit(10)]
    recent_alerts=[alert_out(a) for a in db.query(Alert).order_by(Alert.created_at.desc()).limit(10)]
    return {"total_devices":total,"online_devices":online,"offline_devices":db.query(Device).filter(Device.status==DeviceStatus.offline).count(),"warning_devices":db.query(Device).filter(Device.status==DeviceStatus.warning).count(),"isolated_devices":db.query(Device).filter(Device.status==DeviceStatus.isolated).count(),"total_labs":db.query(Lab).count(),"active_alerts":active,"total_users":db.query(User).count(),"labs":per,"per_lab":per,"recent_actions":recent,"recent_alerts":recent_alerts}
@router.get("/labs")
def list_labs(db: Session=Depends(get_db), user=Depends(require_roles(*ALL))):
    out=[]
    for lab in db.query(Lab).all():
        occ=db.query(Device).filter(Device.lab_id==lab.id, Device.logged_in_user.isnot(None)).count()
        out.append({**lab_out(lab, occ), "device_count":db.query(Device).filter(Device.lab_id==lab.id).count(), "online_count":db.query(Device).filter(Device.lab_id==lab.id, Device.status==DeviceStatus.online).count()})
    return out
@router.get("/labs/{lab_id}")
def get_lab(lab_id:int, db: Session=Depends(get_db), user=Depends(require_roles(*ALL))):
    from fastapi import HTTPException
    lab=db.get(Lab,lab_id)
    if not lab: raise HTTPException(404,"Lab not found")
    devices=[device_out(d) for d in db.query(Device).filter(Device.lab_id==lab_id).all()]
    return {**lab_out(lab, len([d for d in devices if d['logged_in_user']])), "devices":devices}
@router.get("/devices")
def list_devices(lab_id:int|None=None, status:str|None=None, q:str|None=None, limit:int=Query(100,le=500), offset:int=0, db: Session=Depends(get_db), user=Depends(require_roles(*ALL))):
    query=db.query(Device)
    if lab_id: query=query.filter(Device.lab_id==lab_id)
    if status: query=query.filter(Device.status==status)
    if q: query=query.filter((Device.hostname.ilike(f"%{q}%"))|(Device.ip.ilike(f"%{q}%"))|(Device.logged_in_user.ilike(f"%{q}%")))
    total=query.count(); items=query.order_by(Device.id).offset(offset).limit(limit).all()
    return {"total":total,"items":[device_out(d) for d in items]}
@router.get("/devices/{device_id}")
def get_device(device_id:int, db: Session=Depends(get_db), user=Depends(require_roles(*ALL))):
    from fastapi import HTTPException
    d=db.get(Device,device_id)
    if not d: raise HTTPException(404,"Device not found")
    alerts=[alert_out(a) for a in db.query(Alert).filter(Alert.device_id==device_id).order_by(Alert.created_at.desc()).limit(20)]
    audits=[audit_out(a) for a in db.query(AuditLog).filter(AuditLog.target_type=="device", AuditLog.target_id==str(device_id)).order_by(AuditLog.created_at.desc()).limit(20)]
    timeline=sorted(alerts+audits, key=lambda x: x.get("created_at") or "", reverse=True)
    return {**device_out(d), "alerts":alerts, "timeline":timeline}
