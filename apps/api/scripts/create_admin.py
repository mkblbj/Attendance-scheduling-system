"""Create initial admin user script."""
import asyncio
import sys
from pathlib import Path

# Add project root to path
sys.path.insert(0, str(Path(__file__).parents[1]))

from sqlalchemy.ext.asyncio import AsyncSession
from src.config.database import AsyncSessionLocal
from src.repositories.user_repository import UserRepository
from src.utils.password import hash_password
from src.models.user import UserRole


async def create_admin():
    """Create initial admin user."""
    async with AsyncSessionLocal() as session:
        try:
            user_repo = UserRepository(session)
            
            # Check if admin already exists
            admin = await user_repo.get_by_username("admin")
            if admin:
                print("❌ Admin user already exists!")
                return
            
            # Create admin user
            username = input("管理员用户名 (默认: admin): ").strip() or "admin"
            email = input("管理员邮箱 (默认: admin@example.com): ").strip() or "admin@example.com"
            password = input("管理员密码 (默认: admin123456): ").strip() or "admin123456"
            full_name = input("管理员姓名 (默认: 系统管理员): ").strip() or "系统管理员"
            
            # Check if username exists
            existing = await user_repo.get_by_username(username)
            if existing:
                print(f"❌ 用户名 '{username}' 已存在！")
                return
            
            # Check if email exists
            existing_email = await user_repo.get_by_email(email)
            if existing_email:
                print(f"❌ 邮箱 '{email}' 已被使用！")
                return
            
            password_hash = hash_password(password)
            
            admin = await user_repo.create_user(
                username=username,
                email=email,
                password_hash=password_hash,
                full_name=full_name,
                role=UserRole.ADMIN
            )
            
            await session.commit()
            
            print("\n✅ 管理员账号创建成功！")
            print(f"   用户名: {admin.username}")
            print(f"   邮箱: {admin.email}")
            print(f"   角色: {admin.role.value}")
            print(f"   ID: {admin.id}")
            
        except Exception as e:
            await session.rollback()
            print(f"\n❌ 创建失败: {str(e)}")
            raise


if __name__ == "__main__":
    print("=" * 50)
    print("创建初始管理员账号")
    print("=" * 50)
    asyncio.run(create_admin())

