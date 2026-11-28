from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
import datetime
from app.db import get_db
from app.models import *
from app.security import require_roles, ALL
from app.serializers import *
from app.schemas import AlertPatch, AlertRuleIn
from app.audit import write_audit, src
router=APIRouter(prefix="/api", tags=["alerts"])
@router.get("/alerts")
def list_alerts(severity:str|None=None, status:str|None=None, lab_id:int|None=None, limit:int=100, offset:int=0, db: Session=Depends(get_db), user=Depends(require_roles(*ALL))):
    q=db.query(Alert)
    if severity: q=q.filter(Alert.severity==severity)
    if status: q=q.filter(Alert.status==status)
    if lab_id: q=q.filter(Alert.lab_id==lab_id)
    total=q.count(); return {"total":total,"items":[alert_out(a) for a in q.order_by(Alert.created_at.desc()).offset(offset).limit(limit)]}
@router.patch("/alerts/{alert_id}")
def patch_alert(alert_id:int, data: AlertPatch, request: Request, db: Session=Depends(get_db), user=Depends(require_roles("admin","technician","instructor"))):
    a=db.get(Alert,alert_id)
    if not a: raise HTTPException(404,"Alert not found")
    if data.status:
        a.status=AlertStatus(data.status)
        if a.status==AlertStatus.acknowledged: a.acknowledged_at=datetime.datetime.now(datetime.timezone.utc)
    if data.assignee_id is not None: a.assignee_id=data.assignee_id
    if data.severity: a.severity=Severity(data.severity)
    write_audit(db,user,"alert.update","alert",a.id,src(request),f"status={val(a.status)}"); db.commit(); db.refresh(a); return alert_out(a)
@router.get("/alert-rules")
def list_rules(db: Session=Depends(get_db), user=Depends(require_roles(*ALL))): return [rule_out(r) for r in db.query(AlertRule).all()]
@router.post("/alert-rules", status_code=201)
def create_rule(data: AlertRuleIn, request: Request, db: Session=Depends(get_db), user=Depends(require_roles("admin","technician"))):
    r=AlertRule(name=data.name, condition=data.condition, severity=Severity(data.severity), muted=data.muted, created_by=user.id); db.add(r); db.flush(); write_audit(db,user,"alert_rule.create","alert_rule",r.id,src(request),data.name); db.commit(); db.refresh(r); return rule_out(r)
@router.patch("/alert-rules/{rule_id}")
def patch_rule(rule_id:int, data: AlertRuleIn, request: Request, db: Session=Depends(get_db), user=Depends(require_roles("admin","technician"))):
    r=db.get(AlertRule,rule_id)
    if not r: raise HTTPException(404,"Rule not found")
    r.name=data.name; r.condition=data.condition; r.severity=Severity(data.severity); r.muted=data.muted
    write_audit(db,user,"alert_rule.update","alert_rule",r.id,src(request),data.name); db.commit(); return rule_out(r)
