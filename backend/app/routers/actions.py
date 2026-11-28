from fastapi import APIRouter, Depends, BackgroundTasks, Request, HTTPException
from sqlalchemy.orm import Session
import asyncio, datetime
from app.db import get_db, SessionLocal
from app.models import *
from app.security import require_roles, ALL
from app.serializers import *
from app.schemas import ActionIn, DeploymentIn
from app.audit import write_audit, src
router=APIRouter(prefix="/api", tags=["actions"])
async def simulate_job(job_id, kind):
    for prog in (25,50,75,100):
        await asyncio.sleep(0.6)
        db=SessionLocal()
        try:
            obj=db.get(ActionJob, job_id) if kind=="action" else db.get(Deployment, job_id)
            if obj:
                obj.progress=prog; obj.status=JobStatus.running if prog<100 else JobStatus.completed
                if kind=="deployment": obj.status=DeploymentStatus.rolling if prog<100 else DeploymentStatus.completed
                if prog==100 and kind=="action": obj.completed_at=datetime.datetime.now(datetime.timezone.utc)
                # apply device effects on completion for actions
                if prog==100 and kind=="action":
                    for did in (obj.device_ids or []):
                        d=db.get(Device, did)
                        if d:
                            if obj.action_type==ActionType.isolate: d.status=DeviceStatus.isolated
                            elif obj.action_type==ActionType.release: d.status=DeviceStatus.online
                            elif obj.action_type==ActionType.power_off: d.status=DeviceStatus.offline
                            elif obj.action_type==ActionType.power_on: d.status=DeviceStatus.online
                db.commit()
        finally: db.close()
def schedule(bt, coro): bt.add_task(lambda: asyncio.run(coro))
@router.get("/actions")
def list_actions(db: Session=Depends(get_db), user=Depends(require_roles(*ALL))): return [job_out(j) for j in db.query(ActionJob).order_by(ActionJob.created_at.desc()).limit(100)]
@router.post("/actions", status_code=201)
def create_action(data: ActionIn, request: Request, background_tasks: BackgroundTasks, db: Session=Depends(get_db), user=Depends(require_roles("admin","technician"))):
    try: at=ActionType(data.action_type)
    except Exception: raise HTTPException(422,"Invalid action_type")
    j=ActionJob(action_type=at, status=JobStatus.queued, device_ids=data.device_ids, created_by=user.id, progress=0, software_name=data.software_name); db.add(j); db.flush(); write_audit(db,user,f"action.{data.action_type}","device",",".join(map(str,data.device_ids)),src(request),f"job {j.id} devices={data.device_ids} software={data.software_name}"); db.commit(); db.refresh(j)
    background_tasks.add_task(lambda jid=j.id: asyncio.run(simulate_job(jid,"action")))
    return job_out(j)
@router.get("/deployments")
def list_deps(db: Session=Depends(get_db), user=Depends(require_roles(*ALL))): return [dep_out(d) for d in db.query(Deployment).order_by(Deployment.created_at.desc())]
@router.post("/deployments", status_code=201)
def create_dep(data: DeploymentIn, request: Request, background_tasks: BackgroundTasks, db: Session=Depends(get_db), user=Depends(require_roles("admin","technician"))):
    d=Deployment(name=data.name, image_name=data.image_name, lab_id=data.lab_id, progress=0, status=DeploymentStatus.rolling, created_by=user.id); db.add(d); db.flush(); write_audit(db,user,"deployment.create","deployment",d.id,src(request),data.name); db.commit(); db.refresh(d)
    background_tasks.add_task(lambda did=d.id: asyncio.run(simulate_job(did,"deployment")))
    return dep_out(d)
