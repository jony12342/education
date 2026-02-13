"""
Authentication API tests.
"""
import pytest
from fastapi.testclient import TestClient


def test_register_user(client: TestClient, test_user_data: dict):
    """Test user registration."""
    response = client.post(
        "/api/v1/auth/register",
        json=test_user_data
    )

    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert "refresh_token" in data
    assert data["token_type"] == "bearer"


def test_register_duplicate_user(client: TestClient, test_user_data: dict):
    """Test duplicate user registration."""
    # First registration
    client.post("/api/v1/auth/register", json=test_user_data)

    # Duplicate registration
    response = client.post(
        "/api/v1/auth/register",
        json=test_user_data
    )

    assert response.status_code == 400


def test_login_success(client: TestClient, test_user_data: dict):
    """Test successful login."""
    # Register user first
    client.post("/api/v1/auth/register", json=test_user_data)

    # Login
    response = client.post(
        "/api/v1/auth/login",
        json={
            "username": test_user_data["username"],
            "password": test_user_data["password"]
        }
    )

    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert "refresh_token" in data


def test_login_invalid_credentials(client: TestClient):
    """Test login with invalid credentials."""
    response = client.post(
        "/api/v1/auth/login",
        json={
            "username": "nonexistent",
            "password": "wrongpass"
        }
    )

    assert response.status_code == 401


def test_get_current_user(client: TestClient, auth_headers: dict):
    """Test getting current user info."""
    response = client.get(
        "/api/v1/auth/me",
        headers=auth_headers
    )

    assert response.status_code == 200
    data = response.json()
    assert "username" in data
    assert "email" in data


def test_get_current_user_unauthorized(client: TestClient):
    """Test getting current user without auth."""
    response = client.get("/api/v1/auth/me")

    assert response.status_code == 401


def test_refresh_token(client: TestClient, test_user_data: dict):
    """Test token refresh."""
    # Register and login
    client.post("/api/v1/auth/register", json=test_user_data)
    login_response = client.post(
        "/api/v1/auth/login",
        json={
            "username": test_user_data["username"],
            "password": test_user_data["password"]
        }
    )
    refresh_token = login_response.json()["refresh_token"]

    # Refresh token
    response = client.post(
        "/api/v1/auth/refresh",
        json={"refresh_token": refresh_token}
    )

    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data


def test_logout(client: TestClient, auth_headers: dict, test_user_data: dict):
    """Test logout."""
    response = client.post(
        "/api/v1/auth/logout",
        headers=auth_headers,
        json={"refresh_token": "dummy_token"}
    )

    assert response.status_code == 200
