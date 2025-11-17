"""Group model definition."""

from sqlalchemy import String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .base import Base, TimestampMixin, UUIDMixin


class Group(Base, UUIDMixin, TimestampMixin):
    """Group model for organizing users."""

    __tablename__ = "groups"

    name: Mapped[str] = mapped_column(String(100), unique=True, nullable=False, index=True)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)

    # Relationship
    users: Mapped[list["User"]] = relationship(  # noqa: F821
        "User", secondary="user_groups", back_populates="groups"
    )

    def __repr__(self):
        return f"<Group {self.name}>"

