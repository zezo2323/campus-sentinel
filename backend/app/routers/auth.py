from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
import jwt as pyjwt
from app.db import get_db
from app.models import User
from app.schemas import LoginIn, RefreshIn
from app.security import verify_pw, create_access, create_refresh, decode_token, get_current_user
from app.serializers import user_out
from app.audit import write_audit, src
router=APIRouter(prefix="/api/auth", tags=["auth"])
@router.post("/login")
def login(data: LoginIn, request: Request, db: Session=Depends(get_db)):
    u=db.query(User).filter(User.email==data.email).first()
    if not u or not verify_pw(data.password, u.hashed_password) or not u.is_active: raise HTTPException(401,"Invalid credentials")
    write_audit(db,u,"login","user",u.id,src(request),"login success"); db.commit()
    return {"access_token":create_access(u),"refresh_token":create_refresh(u),"token_type":"bearer","user":user_out(u)}
@router.post("/refresh")
def refresh(data: RefreshIn, db: Session=Depends(get_db)):
    try:
        p=decode_token(data.refresh_token)
        if p.get("type")!="refresh": raise Exception()
        u=db.get(User,int(p["sub"]))
    except Exception: raise HTTPException(401,"Invalid refresh token")
    if not u or not u.is_active: raise HTTPException(401,"Invalid user")
    return {"access_token":create_access(u),"refresh_token":create_refresh(u),"token_type":"bearer","user":user_out(u)}
@router.get("/me")
def me(user: User=Depends(get_current_user)): return user_out(user)
