from pydantic import BaseModel
from typing import Optional, List, Any
# EmailStr requires email-validator; fallback if not installed handled by using str in Login
class LoginIn(BaseModel):
    email: str; password: str
class RefreshIn(BaseModel):
    refresh_token: str
class UserCreate(BaseModel):
    email: str; full_name: str; password: str; role: str="viewer"
class UserPatch(BaseModel):
    full_name: Optional[str]=None; role: Optional[str]=None; is_active: Optional[bool]=None; password: Optional[str]=None
class AlertPatch(BaseModel):
    status: Optional[str]=None; assignee_id: Optional[int]=None; severity: Optional[str]=None
class AlertRuleIn(BaseModel):
    name: str; condition: str; severity: str="warning"; muted: bool=False
class ActionIn(BaseModel):
    action_type: str; device_ids: List[int]; software_name: Optional[str]=None
class DeploymentIn(BaseModel):
    name: str; image_name: str; lab_id: Optional[int]=None
class LabIn(BaseModel):
    name: str; code: str; building: Optional[str]=None; capacity: int=0; switch_name: Optional[str]=None
