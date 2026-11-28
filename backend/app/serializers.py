def val(x): return x.value if hasattr(x,'value') else x
def iso(x): return x.isoformat() if x else None
def user_out(u): return {"id":u.id,"email":u.email,"full_name":u.full_name,"role":val(u.role),"is_active":u.is_active,"created_at":iso(u.created_at)}
def lab_out(l, occ=None): 
    d={"id":l.id,"name":l.name,"code":l.code,"building":l.building,"capacity":l.capacity,"switch_name":l.switch_name}
    if occ is not None: d["occupancy"]=occ
    return d
def device_out(d):
    return {"id":d.id,"hostname":d.hostname,"ip":d.ip,"mac":d.mac,"lab_id":d.lab_id,"status":val(d.status),"os_build":d.os_build,"cpu_percent":d.cpu_percent,"ram_percent":d.ram_percent,"disk_percent":d.disk_percent,"logged_in_user":d.logged_in_user,"last_seen":iso(d.last_seen),"lab_code": d.lab.code if d.lab else None}
def alert_out(a): return {"id":a.id,"title":a.title,"description":a.description,"severity":val(a.severity),"status":val(a.status),"device_id":a.device_id,"lab_id":a.lab_id,"assignee_id":a.assignee_id,"created_at":iso(a.created_at),"acknowledged_at":iso(a.acknowledged_at)}
def rule_out(r): return {"id":r.id,"name":r.name,"condition":r.condition,"severity":val(r.severity),"muted":r.muted,"created_by":r.created_by,"created_at":iso(r.created_at)}
def job_out(j): return {"id":j.id,"action_type":val(j.action_type),"status":val(j.status),"device_ids":j.device_ids or [],"created_by":j.created_by,"progress":j.progress,"created_at":iso(j.created_at),"completed_at":iso(j.completed_at),"software_name":j.software_name}
def dep_out(d): return {"id":d.id,"name":d.name,"image_name":d.image_name,"lab_id":d.lab_id,"progress":d.progress,"status":val(d.status),"created_by":d.created_by,"created_at":iso(d.created_at)}
def att_out(a): return {"id":a.id,"device_id":a.device_id,"user_name":a.user_name,"logged_in_at":iso(a.logged_in_at),"logged_out_at":iso(a.logged_out_at),"lab_id":a.lab_id}
def audit_out(a): return {"id":a.id,"actor_id":a.actor_id,"actor_email":a.actor_email,"action":a.action,"target_type":a.target_type,"target_id":str(a.target_id),"source":a.source,"details":a.details,"created_at":iso(a.created_at)}
