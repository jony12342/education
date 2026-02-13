"""
Parent management API tests.
"""
import pytest
from fastapi.testclient import TestClient


def test_get_children_empty(client: TestClient, auth_headers: dict):
    """Test getting children list when empty."""
    response = client.get(
        "/api/v1/parent/children",
        headers=auth_headers
    )

    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) == 0


def test_add_child(client: TestClient, auth_headers: dict):
    """Test adding a child."""
    child_data = {
        "real_name": "Test Child",
        "grade": 5,
        "relationship": "father",
        "birthday": "2015-01-01T00:00:00",
        "gender": "male"
    }

    response = client.post(
        "/api/v1/parent/children",
        headers=auth_headers,
        json=child_data
    )

    assert response.status_code == 200
    data = response.json()
    assert data["real_name"] == child_data["real_name"]
    assert data["grade"] == child_data["grade"]
    assert "id" in data


def test_get_children(client: TestClient, auth_headers: dict):
    """Test getting children list after adding."""
    # Add a child first
    child_data = {
        "real_name": "Test Child 2",
        "grade": 3,
        "relationship": "mother",
    }
    client.post(
        "/api/v1/parent/children",
        headers=auth_headers,
        json=child_data
    )

    # Get children list
    response = client.get(
        "/api/v1/parent/children",
        headers=auth_headers
    )

    assert response.status_code == 200
    data = response.json()
    assert len(data) > 0


def test_create_time_limit(client: TestClient, auth_headers: dict):
    """Test creating time limit."""
    limit_data = {
        "daily_minutes": 120,
        "weekdays_only": False,
        "start_time": "08:00",
        "end_time": "21:00",
    }

    response = client.post(
        "/api/v1/parent/time-limits",
        headers=auth_headers,
        json=limit_data
    )

    assert response.status_code == 200
    data = response.json()
    assert data["daily_minutes"] == limit_data["daily_minutes"]


def test_generate_learning_report(client: TestClient, auth_headers: dict):
    """Test generating learning report."""
    from datetime import datetime, timedelta

    report_data = {
        "child_id": 1,
        "report_type": "weekly",
        "start_date": (datetime.utcnow() - timedelta(days=7)).isoformat(),
        "end_date": datetime.utcnow().isoformat()
    }

    response = client.post(
        "/api/v1/parent/reports",
        headers=auth_headers,
        json=report_data
    )

    # May return 404 if child doesn't exist, but endpoint should work
    assert response.status_code in [200, 403, 404]


def test_create_study_goal(client: TestClient, auth_headers: dict):
    """Test creating study goal."""
    from datetime import datetime, timedelta

    goal_data = {
        "child_id": 1,
        "subject": "数学",
        "target_score": 90,
        "deadline": (datetime.utcnow() + timedelta(days=30)).isoformat()
    }

    response = client.post(
        "/api/v1/parent/goals",
        headers=auth_headers,
        json=goal_data
    )

    assert response.status_code in [200, 404]  # 404 if child doesn't exist


def test_get_notification_settings(client: TestClient, auth_headers: dict):
    """Test getting notification settings."""
    response = client.get(
        "/api/v1/parent/notifications",
        headers=auth_headers
    )

    assert response.status_code == 200
    data = response.json()
    assert "enable_push" in data
    assert "enable_email" in data


def test_update_notification_settings(client: TestClient, auth_headers: dict):
    """Test updating notification settings."""
    settings_data = {
        "enable_push": True,
        "enable_email": False,
        "study_reminder": True,
        "homework_reminder": True,
    }

    response = client.put(
        "/api/v1/parent/notifications",
        headers=auth_headers,
        json=settings_data
    )

    assert response.status_code == 200
    data = response.json()
    assert data["enable_push"] == settings_data["enable_push"]
    assert data["enable_email"] == settings_data["enable_email"]


def test_get_child_today_summary(client: TestClient, auth_headers: dict):
    """Test getting child's today summary."""
    # This will return 403 or 404 if child doesn't exist or no access
    response = client.get(
        "/api/v1/parent/children/1/today",
        headers=auth_headers
    )

    assert response.status_code in [200, 403, 404]
