from sqlalchemy import Column, Integer, String, Boolean, Float, DateTime, ForeignKey, Enum, JSON, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from app.db import Base

class Role(str, enum.Enum):
    admin="admin"; technician="technician"; instructor="instructor"; viewer="viewer"
class DeviceStatus(str, enum.Enum):
    online="online"; offline="offline"; warning="warning"; isolated="isolated"
class Severity(str, enum.Enum):
    info="info"; warning="warning"; critical="critical"
class AlertStatus(str, enum.Enum):
    open="open"; acknowledged="acknowledged"; resolved="resolved"; muted="muted"
class ActionType(str, enum.Enum):
    isolate="isolate"; release="release"; push_software="push_software"; restart="restart"; lock_screen="lock_screen"; reimage="reimage"; power_on="power_on"; power_off="power_off"
class JobStatus(str, enum.Enum):
    queued="queued"; running="running"; completed="completed"; failed="failed"
class DeploymentStatus(str, enum.Enum):
    draft="draft"; rolling="rolling"; completed="completed"; failed="failed"

class User(Base):
    __tablename__="users"
    id=Column(Integer, primary_key=True); email=Column(String, unique=True, index=True, nullable=False)
    full_name=Column(String, nullable=False); hashed_password=Column(String, nullable=False)
    role=Column(Enum(Role), nullable=False, default=Role.viewer); is_active=Column(Boolean, default=True)
    created_at=Column(DateTime(timezone=True), server_default=func.now())
class Lab(Base):
    __tablename__="labs"
    id=Column(Integer, primary_key=True); name=Column(String, nullable=False); code=Column(String, unique=True, nullable=False)
    building=Column(String); capacity=Column(Integer, default=0); switch_name=Column(String)
    devices=relationship("Device", back_populates="lab")
class Device(Base):
    __tablename__="devices"
    id=Column(Integer, primary_key=True); hostname=Column(String, unique=True, index=True, nullable=False)
    ip=Column(String); mac=Column(String); lab_id=Column(Integer, ForeignKey("labs.id"))
    status=Column(Enum(DeviceStatus), default=DeviceStatus.online); os_build=Column(String)
    cpu_percent=Column(Float, default=10); ram_percent=Column(Float, default=30); disk_percent=Column(Float, default=40)
    logged_in_user=Column(String, nullable=True); last_seen=Column(DateTime(timezone=True), server_default=func.now())
    lab=relationship("Lab", back_populates="devices")
class Alert(Base):
    __tablename__="alerts"
    id=Column(Integer, primary_key=True); title=Column(String, nullable=False)
    severity=Column(Enum(Severity), default=Severity.info); status=Column(Enum(AlertStatus), default=AlertStatus.open)
    device_id=Column(Integer, ForeignKey("devices.id"), nullable=True); lab_id=Column(Integer, ForeignKey("labs.id"), nullable=True)
    assignee_id=Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at=Column(DateTime(timezone=True), server_default=func.now()); acknowledged_at=Column(DateTime(timezone=True), nullable=True)
    description=Column(Text, nullable=True)
class AlertRule(Base):
    __tablename__="alert_rules"
    id=Column(Integer, primary_key=True); name=Column(String, nullable=False); condition=Column(String, nullable=False)
    severity=Column(Enum(Severity), default=Severity.warning); muted=Column(Boolean, default=False)
    created_by=Column(Integer, ForeignKey("users.id"), nullable=True); created_at=Column(DateTime(timezone=True), server_default=func.now())
class ActionJob(Base):
    __tablename__="action_jobs"
    id=Column(Integer, primary_key=True); action_type=Column(Enum(ActionType), nullable=False)
    status=Column(Enum(JobStatus), default=JobStatus.queued); device_ids=Column(JSON, default=list)
    created_by=Column(Integer, ForeignKey("users.id"), nullable=True); progress=Column(Integer, default=0)
    created_at=Column(DateTime(timezone=True), server_default=func.now()); completed_at=Column(DateTime(timezone=True), nullable=True)
    software_name=Column(String, nullable=True)
class Deployment(Base):
    __tablename__="deployments"
    id=Column(Integer, primary_key=True); name=Column(String, nullable=False); image_name=Column(String, nullable=False)
    lab_id=Column(Integer, ForeignKey("labs.id"), nullable=True); progress=Column(Integer, default=0)
    status=Column(Enum(DeploymentStatus), default=DeploymentStatus.draft)
    created_by=Column(Integer, ForeignKey("users.id"), nullable=True); created_at=Column(DateTime(timezone=True), server_default=func.now())
class AttendanceSession(Base):
    __tablename__="attendance_sessions"
    id=Column(Integer, primary_key=True); device_id=Column(Integer, ForeignKey("devices.id"))
    user_name=Column(String, nullable=False); logged_in_at=Column(DateTime(timezone=True), server_default=func.now())
    logged_out_at=Column(DateTime(timezone=True), nullable=True); lab_id=Column(Integer, ForeignKey("labs.id"), nullable=True)
class AuditLog(Base):
    __tablename__="audit_logs"
    id=Column(Integer, primary_key=True); actor_id=Column(Integer, ForeignKey("users.id"), nullable=True)
    actor_email=Column(String, default="system"); action=Column(String, nullable=False)
    target_type=Column(String, default=""); target_id=Column(String, default="")
    source=Column(String, default=""); details=Column(Text, default="")
    created_at=Column(DateTime(timezone=True), server_default=func.now())
