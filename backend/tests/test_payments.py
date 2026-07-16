def test_payments_ledger(client):
    # 1. Register Landlord & Tenant & Admin
    client.post(
        "/api/v1/auth/register",
        json={"email": "landlord4@rems.local", "password": "secretpass", "full_name": "L4", "role": "landlord"}
    )
    client.post(
        "/api/v1/auth/register",
        json={"email": "tenant5@rems.local", "password": "secretpass", "full_name": "T5", "role": "tenant"}
    )
    client.post(
        "/api/v1/auth/register",
        json={"email": "admin1@rems.local", "password": "secretpass", "full_name": "Admin", "role": "admin"}
    )
    
    # 2. Login Landlord, Tenant, and Admin
    l_login = client.post("/api/v1/auth/login", data={"username": "landlord4@rems.local", "password": "secretpass"})
    t_login = client.post("/api/v1/auth/login", data={"username": "tenant5@rems.local", "password": "secretpass"})
    a_login = client.post("/api/v1/auth/login", data={"username": "admin1@rems.local", "password": "secretpass"})
    
    l_token = l_login.json()["access_token"]
    t_token = t_login.json()["access_token"]
    a_token = a_login.json()["access_token"]
    t_id = client.get("/api/v1/users/me", headers={"Authorization": f"Bearer {t_token}"}).json()["id"]
    
    # 3. Setup Property, Unit, and Lease
    prop = client.post(
        "/api/v1/properties/",
        json={"name": "P4", "address": "Addr 4", "type": "residential"},
        headers={"Authorization": f"Bearer {l_token}"}
    ).json()
    
    unit = client.post(
        f"/api/v1/properties/{prop['id']}/units",
        json={"name": "Unit 4A", "rent_amount": 1200.0, "security_deposit": 1200.0},
        headers={"Authorization": f"Bearer {l_token}"}
    ).json()
    
    lease = client.post(
        "/api/v1/leases/",
        json={
            "unit_id": unit["id"],
            "tenant_id": t_id,
            "start_date": "2026-06-01",
            "end_date": "2027-05-31",
            "rent_amount": 1200.0,
            "status": "active"
        },
        headers={"Authorization": f"Bearer {l_token}"}
    ).json()
    
    # 4. Submit Rent Payment (MOMO)
    pay_resp = client.post(
        "/api/v1/payments/process",
        json={
            "lease_id": lease["id"],
            "amount": 1200.0,
            "payment_method": "momo",
            "status": "completed"
        },
        headers={"Authorization": f"Bearer {t_token}"}
    )
    assert pay_resp.status_code == 201
    pay_data = pay_resp.json()
    assert pay_data["amount"] == 1200.0
    assert pay_data["payment_method"] == "momo"
    
    # 5. Fetch Summary Statistics
    summary_resp = client.get("/api/v1/payments/summary", headers={"Authorization": f"Bearer {t_token}"})
    assert summary_resp.status_code == 200
    summary = summary_resp.json()
    assert summary["total_amount"] == 1200.0
    assert summary["completed_amount"] == 1200.0
    assert summary["total_count"] == 1
    
    # 6. Generate Pending Invoices (Admin role)
    bill_resp = client.post("/api/v1/payments/invoices", headers={"Authorization": f"Bearer {a_token}"})
    assert bill_resp.status_code == 201
    assert "Successfully generated" in bill_resp.json()["message"]
    
    # 7. Check Outstanding Balances (Landlord role)
    arrears_resp = client.get("/api/v1/payments/outstanding", headers={"Authorization": f"Bearer {l_token}"})
    assert arrears_resp.status_code == 200
    arrears = arrears_resp.json()
    assert len(arrears) == 1
    assert arrears[0]["outstanding_amount"] == 1200.0
    assert arrears[0]["tenant_name"] == "T5"
