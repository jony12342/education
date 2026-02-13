"""
Redis client configuration and utilities.
"""
import json
from typing import Optional, Any
import redis.asyncio as redis
from redis import Redis

from app.core.config import settings


class RedisClient:
    """Synchronous Redis client wrapper."""

    def __init__(self):
        self._client: Optional[Redis] = None

    def connect(self) -> Redis:
        """Create and return Redis connection."""
        if self._client is None:
            self._client = Redis.from_url(
                settings.REDIS_URL,
                max_connections=settings.REDIS_MAX_CONNECTIONS,
                decode_responses=True,
            )
        return self._client

    def get(self, key: str) -> Optional[str]:
        """Get value from Redis."""
        client = self.connect()
        return client.get(key)

    def set(self, key: str, value: str, ex: Optional[int] = None) -> bool:
        """Set value in Redis."""
        client = self.connect()
        return client.set(key, value, ex=ex)

    def delete(self, key: str) -> int:
        """Delete key from Redis."""
        client = self.connect()
        return client.delete(key)

    def exists(self, key: str) -> bool:
        """Check if key exists in Redis."""
        client = self.connect()
        return client.exists(key) > 0

    def expire(self, key: str, seconds: int) -> bool:
        """Set expiration time for key."""
        client = self.connect()
        return client.expire(key, seconds)

    def get_json(self, key: str) -> Optional[Any]:
        """Get JSON value from Redis."""
        value = self.get(key)
        if value:
            return json.loads(value)
        return None

    def set_json(self, key: str, value: Any, ex: Optional[int] = None) -> bool:
        """Set JSON value in Redis."""
        json_value = json.dumps(value)
        return self.set(key, json_value, ex=ex)

    def incr(self, key: str, amount: int = 1) -> int:
        """Increment value in Redis."""
        client = self.connect()
        return client.incr(key, amount)

    def sadd(self, key: str, *values) -> int:
        """Add members to set."""
        client = self.connect()
        return client.sadd(key, *values)

    def smembers(self, key: str) -> set:
        """Get all members of set."""
        client = self.connect()
        return client.smembers(key)

    def srem(self, key: str, *values) -> int:
        """Remove members from set."""
        client = self.connect()
        return client.srem(key, *values)

    def close(self):
        """Close Redis connection."""
        if self._client:
            self._client.close()
            self._client = None


class AsyncRedisClient:
    """Asynchronous Redis client wrapper."""

    def __init__(self):
        self._client: Optional[redis.Redis] = None

    async def connect(self) -> redis.Redis:
        """Create and return async Redis connection."""
        if self._client is None:
            self._client = await redis.from_url(
                settings.REDIS_URL,
                max_connections=settings.REDIS_MAX_CONNECTIONS,
                decode_responses=True,
            )
        return self._client

    async def get(self, key: str) -> Optional[str]:
        """Get value from Redis."""
        client = await self.connect()
        return await client.get(key)

    async def set(self, key: str, value: str, ex: Optional[int] = None) -> bool:
        """Set value in Redis."""
        client = await self.connect()
        return await client.set(key, value, ex=ex)

    async def delete(self, key: str) -> int:
        """Delete key from Redis."""
        client = await self.connect()
        return await client.delete(key)

    async def exists(self, key: str) -> bool:
        """Check if key exists in Redis."""
        client = await self.connect()
        return await client.exists(key) > 0

    async def expire(self, key: str, seconds: int) -> bool:
        """Set expiration time for key."""
        client = await self.connect()
        return await client.expire(key, seconds)

    async def get_json(self, key: str) -> Optional[Any]:
        """Get JSON value from Redis."""
        value = await self.get(key)
        if value:
            return json.loads(value)
        return None

    async def set_json(self, key: str, value: Any, ex: Optional[int] = None) -> bool:
        """Set JSON value in Redis."""
        json_value = json.dumps(value)
        return await self.set(key, json_value, ex=ex)

    async def incr(self, key: str, amount: int = 1) -> int:
        """Increment value in Redis."""
        client = await self.connect()
        return await client.incr(key, amount)

    async def close(self):
        """Close Redis connection."""
        if self._client:
            await self._client.close()
            self._client = None


# Global instances
redis_client = RedisClient()
async_redis_client = AsyncRedisClient()


def get_redis() -> Redis:
    """Dependency to get Redis client."""
    return redis_client.connect()


async def get_async_redis() -> redis.Redis:
    """Dependency to get async Redis client."""
    return await async_redis_client.connect()
