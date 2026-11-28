import os, datetime
import jwt
from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from app.db import get_db
from app.models import User

SECRET=os.getenv("JWT_SECRET","dev-only-change-me-campus-sentinel-secret")
ALGO="HS256"
ACCESS_MIN=int(os.getenv("ACCESS_TOKEN_MINUTES","30"))
REFRESH_DAYS=int(os.getenv("REFRESH_TOKEN_DAYS","7"))
ph=PasswordHasher()
bearer=HTTPBearer(auto_error=False)
def hash_pw(p): return ph.hash(p)
def verify_pw(p,h):
    try: ph.verify(h,p); return True
    except Exception: return False
def create_token(sub, role, typ, minutes=None, days=None):
    now=datetime.datetime.now(datetime.timezone.utc)
    exp=now+(datetime.timedelta(days=days) if days else datetime.timedelta(minutes=minutes or ACCESS_MIN))
    return jwt.encode({"sub":str(sub),"role":role,"type":typ,"iat":now,"exp":exp}, SECRET, algorithm=ALGO)
def create_access(u): return create_token(u.id, u.role.value if hasattr(u.role,'value') else str(u.role), "access")
def create_refresh(u): return create_token(u.id, u.role.value if hasattr(u.role,'value') else str(u.role), "refresh", days=REFRESH_DAYS)
def decode_token(t):
    return jwt.decode(t, SECRET, algorithms=[ALGO])
def get_current_user(creds: HTTPAuthorizationCredentials = Depends(bearer), db: Session = Depends(get_db)):
    if not creds: raise HTTPException(401,"Not authenticated")
    try:
        payload=decode_token(creds.credentials)
        if payload.get("type")!="access": raise HTTPException(401,"Invalid token type")
        user=db.get(User, int(payload["sub"]))
    except HTTPException: raise
    except Exception: raise HTTPException(401,"Invalid token")
    if not user or not user.is_active: raise HTTPException(401,"Inactive or missing user")
    return user
def require_roles(*roles):
    def dep(user: User = Depends(get_current_user)):
        r=user.role.value if hasattr(user.role,'value') else str(user.role)
        if r not in roles: raise HTTPException(403,"Forbidden: insufficient role")
        return user
    return dep
ALL=("admin","technician","instructor","viewer")
