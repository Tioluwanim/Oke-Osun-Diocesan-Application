"""
Create (or promote) the Bishop's administrator account.
Run once from backend/:  ADMIN_EMAIL=... ADMIN_PASSWORD=... python -m scripts.create_admin
"""
import asyncio
import os

from database import db
from utils.helpers import utcnow, validate_password_strength
from utils.security import hash_password


async def main():
    email = os.environ["ADMIN_EMAIL"].strip().lower()
    password = os.environ["ADMIN_PASSWORD"]
    validate_password_strength(password)
    if await db.users.find_one({"email": email}):
        await db.users.update_one({"email": email}, {"$set": {"role": "admin", "status": "active", "updatedAt": utcnow()}})
        print(f"{email} is now an administrator (password unchanged).")
        return
    await db.users.insert_one({
        "fullName": os.getenv("ADMIN_NAME", "Diocesan Administrator"), "email": email,
        "password": hash_password(password), "role": "admin", "status": "active",
        "createdAt": utcnow(), "updatedAt": utcnow(), "refreshTokens": [],
    })
    print(f"Administrator {email} created.")


if __name__ == "__main__":
    asyncio.run(main())
