def test_register_user(client):
    response = client.post(
        "/api/v1/auth/register",
        json={
            "email": "tenant1@rems.local",
            "password": "secretpassword",
            "full_name": "John Doe Tenant",
            "phone_number": "+123456789",
            "role": "tenant"
        }
    )
    assert response.status_code == 201
    data = response.json()
    assert data["email"] == "tenant1@rems.local"
    assert data["full_name"] == "John Doe Tenant"
    assert data["role"] == "tenant"
    assert "id" in data
    assert "hashed_password" not in data

def test_login_user(client):
    # 1. Register a user
    client.post(
        "/api/v1/auth/register",
        json={
            "email": "landlord1@rems.local",
            "password": "landlordsecret",
            "full_name": "Jane Owner",
            "role": "landlord"
        }
    )
    
    # 2. Login
    response = client.post(
        "/api/v1/auth/login",
        data={
            "username": "landlord1@rems.local",
            "password": "landlordsecret"
        }
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert "refresh_token" in data
    assert data["token_type"] == "bearer"
    assert data["role"] == "landlord"

def test_login_invalid_credentials(client):
    response = client.post(
        "/api/v1/auth/login",
        data={
            "username": "wrongemail@rems.local",
            "password": "wrongpassword"
        }
    )
    assert response.status_code == 400
    assert response.json()["detail"] == "Incorrect email or password"

def test_get_profile_me(client):
    # 1. Register & Login
    client.post(
        "/api/v1/auth/register",
        json={
            "email": "tenant2@rems.local",
            "password": "tenantsecret",
            "full_name": "Jack Tenant",
            "role": "tenant"
        }
    )
    login_resp = client.post(
        "/api/v1/auth/login",
        data={
            "username": "tenant2@rems.local",
            "password": "tenantsecret"
        }
    )
    token = login_resp.json()["access_token"]
    
    # 2. View Profile
    profile_resp = client.get(
        "/api/v1/users/me",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert profile_resp.status_code == 200
    data = profile_resp.json()
    assert data["email"] == "tenant2@rems.local"
    assert data["full_name"] == "Jack Tenant"
    assert data["role"] == "tenant"
