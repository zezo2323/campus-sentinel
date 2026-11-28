from app.models import AuditLog
def write_audit(db, actor, action, target_type="", target_id="", source="", details=""):
    e=AuditLog(actor_id=actor.id if actor else None, actor_email=actor.email if actor else "system", action=action, target_type=target_type, target_id=str(target_id), source=source, details=str(details))
    db.add(e); return e
def src(request): return f"{request.client.host if request.client else ''} {request.headers.get('user-agent','')}"[:250] if request else ""
