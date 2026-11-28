import asyncio, random, datetime, json
from fastapi import WebSocket
from app.db import SessionLocal
from app.models import Device, DeviceStatus, Alert, Severity, AlertStatus
class Manager:
    def __init__(self): self.active=set()
    async def connect(self, ws): await ws.accept(); self.active.add(ws)
    def disconnect(self, ws): self.active.discard(ws)
    async def broadcast(self, data):
        dead=[]
        for ws in list(self.active):
            try: await ws.send_json(data)
            except Exception: dead.append(ws)
        for ws in dead: self.disconnect(ws)
manager=Manager()
async def simulator():
    rng=random.Random()
    while True:
        await asyncio.sleep(5)
        try:
            db=SessionLocal(); changed=[]
            try:
                devices=db.query(Device).filter(Device.status.in_([DeviceStatus.online, DeviceStatus.warning])).all()
                sample=rng.sample(devices, min(12, len(devices))) if devices else []
                for d in sample:
                    d.cpu_percent=round(max(1,min(99,d.cpu_percent+rng.uniform(-15,15))),1)
                    d.ram_percent=round(max(5,min(99,d.ram_percent+rng.uniform(-10,10))),1)
                    d.disk_percent=round(max(5,min(99,d.disk_percent+rng.uniform(-1,1))),1)
                    d.last_seen=datetime.datetime.now(datetime.timezone.utc)
                    if rng.random()<0.03: d.status=DeviceStatus.warning if d.status==DeviceStatus.online else DeviceStatus.online
                    changed.append({"id":d.id,"hostname":d.hostname,"status":d.status.value,"cpu_percent":d.cpu_percent,"ram_percent":d.ram_percent,"disk_percent":d.disk_percent,"last_seen":d.last_seen.isoformat(),"logged_in_user":d.logged_in_user,"lab_id":d.lab_id})
                db.commit()
                if changed: await manager.broadcast({"type":"device_update","devices":changed})
                if rng.random()<0.15 and devices:
                    dev=rng.choice(devices)
                    a=Alert(title="High resource usage detected", description=f"Simulator alert on {dev.hostname}", severity=Severity.warning, status=AlertStatus.open, device_id=dev.id, lab_id=dev.lab_id)
                    db.add(a); db.commit()
                    await manager.broadcast({"type":"alert","alert":{"id":a.id,"title":a.title,"severity":"warning","status":"open","device_id":dev.id,"lab_id":dev.lab_id,"created_at":a.created_at.isoformat() if a.created_at else None}})
            finally: db.close()
        except asyncio.CancelledError: raise
        except Exception: pass
