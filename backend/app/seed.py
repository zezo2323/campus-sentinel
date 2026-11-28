import random, datetime
from app.db import SessionLocal
from app.models import *
from app.security import hash_pw

STUDENTS=["youssef.adel","salma.hassan","karim.nasser","nour.el-din","mona.samy","ahmed.farouk","layla.ibrahim","omar.shريف".replace("شريف","sherif"),"huda.mahmoud","tarek.aziz","farah.khalil","ziad.mansour","rana.osman","hassan.ali","dina.walid","mostafa.gamal","sara.nabil","khaled.fathy","yasmin.raouf","adam.samir"]
OS_BUILDS=["Windows 11 23H2 22631.4167","Windows 11 24H2 26100.1742","Windows 11 22H2 22621.4037","Windows 10 22H2 19045.4780"]
def seed():
    db=SessionLocal()
    try:
        if db.query(User).count()>0: return
        rng=random.Random(42)
        users_data=[("admin@campus.local","Admin123!","admin","Sara Admin"),("tech@campus.local","Tech123!","technician","Omar Technician"),("instructor@campus.local","Teach123!","instructor","Lina Instructor"),("viewer@campus.local","View123!","viewer","Adam Viewer")]
        users=[]
        for email,pw,role,name in users_data:
            u=User(email=email,full_name=name,hashed_password=hash_pw(pw),role=Role(role)); db.add(u); users.append(u)
        db.flush()
        labs_data=[("Programming Lab A","CS-101","Building A",40,"SW-A-01","A"),("Programming Lab B","CS-102","Building A",40,"SW-A-02","B"),("Engineering Lab A","ENG-201","Building B",35,"SW-B-01","C"),("Engineering Lab B","ENG-202","Building B",25,"SW-B-02","D")]
        labs=[]; devices=[]
        now=datetime.datetime.now(datetime.timezone.utc)
        for li,(name,code,bld,cap,sw,prefix) in enumerate(labs_data, start=1):
            lab=Lab(name=name,code=code,building=bld,capacity=cap,switch_name=sw); db.add(lab); labs.append(lab); db.flush()
            for n in range(1,cap+1):
                r=rng.random()
                status=DeviceStatus.online if r<0.78 else DeviceStatus.warning if r<0.86 else DeviceStatus.offline if r<0.95 else DeviceStatus.isolated
                online=status in (DeviceStatus.online, DeviceStatus.warning)
                dev=Device(hostname=f"LAB-{prefix}-PC-{n:02d}", ip=f"10.10.{li}.{n+10}", mac=":".join(f"{rng.randint(0,255):02X}" for _ in range(6)), lab_id=lab.id, status=status, os_build=rng.choice(OS_BUILDS), cpu_percent=round(rng.uniform(5,85),1) if online else 0, ram_percent=round(rng.uniform(20,90),1) if online else 0, disk_percent=round(rng.uniform(30,92),1), logged_in_user=rng.choice(STUDENTS) if online and rng.random()<0.6 else None, last_seen=now-datetime.timedelta(minutes=rng.randint(0,30) if online else rng.randint(60,600)))
                db.add(dev); devices.append(dev)
        db.flush()
        alert_titles=[("High CPU usage","critical"),("Disk almost full","warning"),("Antivirus definition outdated","warning"),("Unauthorized USB device","critical"),("Device offline > 30 min","warning"),("Failed login attempts","critical"),("Windows update pending","info"),("RAM usage sustained >90%","warning"),("Suspicious process detected","critical"),("Network latency high","info")]
        for i in range(18):
            title,sev=alert_titles[i%len(alert_titles)]; dev=rng.choice(devices)
            a=Alert(title=title, description=f"{title} on {dev.hostname}", severity=Severity(sev), status=rng.choice([AlertStatus.open,AlertStatus.open,AlertStatus.acknowledged,AlertStatus.resolved,AlertStatus.muted]), device_id=dev.id, lab_id=dev.lab_id, assignee_id=rng.choice(users).id if rng.random()<0.4 else None, created_at=now-datetime.timedelta(hours=rng.randint(1,72)))
            db.add(a)
        rules=[("CPU > 90% for 5 min","cpu_percent > 90","critical"),("Disk > 85%","disk_percent > 85","warning"),("Device offline","status == offline for 10m","warning"),("Failed logins >=5","failed_logins >= 5","critical"),("Update pending >7d","update_pending_days > 7","info")]
        for name,cond,sev in rules: db.add(AlertRule(name=name,condition=cond,severity=Severity(sev),muted=False,created_by=users[0].id))
        for i in range(6):
            db.add(ActionJob(action_type=rng.choice(list(ActionType)), status=JobStatus.completed, device_ids=[d.id for d in rng.sample(devices,3)], created_by=users[1].id, progress=100, created_at=now-datetime.timedelta(hours=rng.randint(2,96)), completed_at=now-datetime.timedelta(hours=rng.randint(1,48))))
        deps=[("Fall 2026 Base Image","win11-edu-24h2-v3.wim",labs[0].id,100,DeploymentStatus.completed),("Engineering Tools Rollout","win11-eng-tools-v2.wim",labs[2].id,64,DeploymentStatus.rolling),("CS Lab Refresh Draft","win11-cs-24h2-v1.wim",labs[1].id,0,DeploymentStatus.draft)]
        for name,img,lab_id,prog,st in deps: db.add(Deployment(name=name,image_name=img,lab_id=lab_id,progress=prog,status=st,created_by=users[0].id))
        for i in range(25):
            dev=rng.choice([d for d in devices if d.logged_in_user] or devices)
            login=now.replace(hour=rng.randint(8,15), minute=rng.randint(0,59))
            db.add(AttendanceSession(device_id=dev.id, user_name=dev.logged_in_user or rng.choice(STUDENTS), logged_in_at=login, logged_out_at=login+datetime.timedelta(hours=2) if rng.random()<0.6 else None, lab_id=dev.lab_id))
        actions=["login","device.isolate","device.restart","alert.acknowledge","deployment.create","user.create","action.push_software","device.lock_screen","alert.create","settings.update"]
        for i in range(30):
            actor=rng.choice(users); dev=rng.choice(devices)
            db.add(AuditLog(actor_id=actor.id, actor_email=actor.email, action=rng.choice(actions), target_type="device", target_id=str(dev.id), source="10.10.0.5 seed", details=f"Seeded audit entry for {dev.hostname}", created_at=now-datetime.timedelta(hours=rng.randint(1,120))))
        db.commit()
    finally: db.close()
if __name__=="__main__": seed()
