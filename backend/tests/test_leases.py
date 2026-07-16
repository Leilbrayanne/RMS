def test_lease_workflow(client):
    # 1. Register Landlord & Tenant
    client.post(
        "/api/v1/auth/register",
        json={"email": "landlord3@rems.local", "password": "secretpass", "full_name": "L3", "role": "landlord"}
    )
    client.post(
        "/api/v1/auth/register",
        json={"email": "tenant4@rems.local", "password": "secretpass", "full_name": "T4", "role": "tenant"}
    )
    
    # 2. Login Landlord & Tenant
    l_login = client.post("/api/v1/auth/login", data={"username": "landlord3@rems.local", "password": "secretpass"})
    t_login = client.post("/api/v1/auth/login", data={"username": "tenant4@rems.local", "password": "secretpass"})
    
    l_token = l_login.json()["access_token"]
    t_token = t_login.json()["access_token"]
    t_id = client.get("/api/v1/users/me", headers={"Authorization": f"Bearer {t_token}"}).json()["id"]
    
    # 3. Create Property and Unit
    prop = client.post(
        "/api/v1/properties/",
        json={"name": "P3", "address": "Addr 3", "type": "residential"},
        headers={"Authorization": f"Bearer {l_token}"}
    ).json()
    
    unit = client.post(
        f"/api/v1/properties/{prop['id']}/units",
        json={"name": "Unit 3A", "rent_amount": 1000.0, "security_deposit": 1000.0},
        headers={"Authorization": f"Bearer {l_token}"}
    ).json()
    
    # 4. Tenant Applies for Unit
    app_resp = client.post(
        "/api/v1/leases/apply",
        json={"unit_id": unit["id"], "notes": "I would love to rent this unit"},
        headers={"Authorization": f"Bearer {t_token}"}
    )
    assert app_resp.status_code == 201
    app_data = app_resp.json()
    assert app_data["status"] == "pending"
    
    # 5. Landlord Approves Application
    review_resp = client.put(
        f"/api/v1/leases/applications/{app_data['id']}",
        json={"status": "approved", "notes": "Approved for tenancy!"},
        headers={"Authorization": f"Bearer {l_token}"}
    )
    assert review_resp.status_code == 200
    assert review_resp.json()["status"] == "approved"
    
    # 6. Create Lease
    lease_resp = client.post(
        "/api/v1/leases/",
        json={
            "unit_id": unit["id"],
            "tenant_id": t_id,
            "start_date": "2026-06-01",
            "end_date": "2027-05-31",
            "rent_amount": 1000.0,
            "status": "active"
        },
        headers={"Authorization": f"Bearer {l_token}"}
    )
    assert lease_resp.status_code == 201
    lease_data = lease_resp.json()
    assert lease_data["rent_amount"] == 1000.0
    assert lease_data["status"] == "active"
    
    # 7. Terminate Lease
    term_resp = client.post(
        f"/api/v1/leases/{lease_data['id']}/terminate",
        headers={"Authorization": f"Bearer {l_token}"}
    )
    assert term_resp.status_code == 200
    assert term_resp.json()["status"] == "terminated"
