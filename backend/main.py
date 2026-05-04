from datetime import datetime, timedelta
from typing import Literal

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field


app = FastAPI(title="Device Management Dashboard API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


DeviceStatus = Literal["Online", "Offline", "Error"]


class Device(BaseModel):
    id: int
    name: str
    type: str
    status: DeviceStatus
    location: str
    lastSeenAt: str


class Task(BaseModel):
    id: int
    deviceName: str
    description: str
    completed: bool
    createdAt: str


class CreateTaskRequest(BaseModel):
    deviceName: str = Field(..., min_length=1, max_length=100)
    description: str = Field(..., min_length=1, max_length=200)


now = datetime.utcnow()

devices = [
    Device(
        id=1,
        name="Temp Sensor A1",
        type="Sensor",
        status="Online",
        location="Factory Floor",
        lastSeenAt=(now - timedelta(minutes=2)).isoformat() + "Z",
    ),
    Device(
        id=2,
        name="Camera B2",
        type="Camera",
        status="Offline",
        location="Warehouse Gate",
        lastSeenAt=(now - timedelta(hours=3)).isoformat() + "Z",
    ),
    Device(
        id=3,
        name="Gateway C3",
        type="Gateway",
        status="Error",
        location="Control Room",
        lastSeenAt=(now - timedelta(minutes=20)).isoformat() + "Z",
    ),
    Device(
        id=4,
        name="Meter D4",
        type="Meter",
        status="Online",
        location="Building 2",
        lastSeenAt=(now - timedelta(minutes=6)).isoformat() + "Z",
    ),
    Device(
        id=5,
        name="Tracker E5",
        type="Tracker",
        status="Online",
        location="Delivery Van",
        lastSeenAt=(now - timedelta(minutes=1)).isoformat() + "Z",
    ),
]

tasks = [
    Task(
        id=1,
        deviceName="Gateway C3",
        description="Check connection logs",
        completed=False,
        createdAt=(now - timedelta(hours=1)).isoformat() + "Z",
    ),
    Task(
        id=2,
        deviceName="Camera B2",
        description="Restart the device remotely",
        completed=True,
        createdAt=(now - timedelta(hours=4)).isoformat() + "Z",
    ),
]

next_task_id = 3


@app.get("/api/health")
def get_health():
    return {"status": "ok", "message": "FastAPI server is running"}


@app.get("/api/devices")
def get_devices():
    return devices


@app.get("/api/tasks")
def get_tasks():
    return tasks


@app.post("/api/tasks", status_code=201)
def create_task(payload: CreateTaskRequest):
    global next_task_id

    new_task = Task(
        id=next_task_id,
        deviceName=payload.deviceName.strip(),
        description=payload.description.strip(),
        completed=False,
        createdAt=datetime.utcnow().isoformat() + "Z",
    )
    tasks.append(new_task)
    next_task_id += 1
    return new_task


@app.put("/api/tasks/{task_id}/complete")
def complete_task(task_id: int):
    for task in tasks:
        if task.id == task_id:
            task.completed = True
            return task
    raise HTTPException(status_code=404, detail="Task not found")


@app.delete("/api/tasks/{task_id}")
def delete_task(task_id: int):
    for index, task in enumerate(tasks):
        if task.id == task_id:
            deleted_task = tasks.pop(index)
            return {"message": "Task deleted", "task": deleted_task}
    raise HTTPException(status_code=404, detail="Task not found")
